<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;

class GitHubService
{
    /**
     * GitHub API URL
     */
    protected string $apiUrl;

    /**
     * GitHub API version   
     */
    protected string $version;

    /**
     * GitHub username (can be personal account or organization)
     */
    protected string $username;

    /**
     * GitHub API token
     */
    protected string $token;

    /**
     * Whether this is a personal account (true) or organization (false)
     */
    protected bool $isPersonalAccount = true;

    /**
     * Constructor
     */
    public function __construct()
    {
        $this->username = config('services.github.organization', 'adkey-landing');
        $this->token = config('services.github.token');
        $this->apiUrl = config('services.github.url');
        $this->version = config('services.github.version');

        if (empty($this->token)) {
            throw new \Exception('GitHub API token not configured. Please set GITHUB_API_TOKEN in your environment.');
        }

        // Auto-detect if this is a personal account or organization
        $this->detectAccountType();
    }

    /**
     * Detect if the configured username is a personal account or organization
     */
    protected function detectAccountType(): void
    {
        try {
            // Try to access as organization first
            $response = Http::withToken($this->token)
                ->withHeaders(['Accept' => 'application/vnd.github+json'])
                ->get("{$this->apiUrl}/orgs/{$this->username}");

            $data = $response->json();

            if (isset($data['type']) && $data['type'] === 'Organization') {
                $this->isPersonalAccount = false;
                Log::info("Detected GitHub organization: {$this->username}");
            } else {
                $this->isPersonalAccount = true;
                Log::info("Using GitHub personal account: {$this->username}");
            }
        } catch (\Exception $e) {
            // Default to personal account if detection fails
            $this->isPersonalAccount = true;
            Log::info("Defaulting to personal account for: {$this->username}");
        }
    }

    /**
     * Get authenticated HTTP client for GitHub API
     *
     * @return \Illuminate\Http\Client\PendingRequest
     */
    protected function httpClient()
    {
        return Http::withToken($this->token)
            ->withHeaders([
                'Accept' => 'application/vnd.github+json',
                'X-GitHub-Api-Version' => $this->version,
            ]);
    }

    /**
     * Create a new GitHub repository
     *
     * @param string $name Repository name
     * @param string $description Repository description
     * @param bool $private Whether the repository should be private
     * @return string Repository URL
     */
    public function createRepository(string $name, string $description = '', bool $private = false): string
    {
        // Sanitize repo name to comply with GitHub naming rules
        $name = preg_replace('/[^a-zA-Z0-9._-]/', '-', $name);

        $payload = [
            'name' => $name,
            'description' => $description,
            'private' => $private,
            'auto_init' => true,
            'has_issues' => false,
            'has_projects' => false,
            'has_wiki' => false,
        ];

        // Use different endpoints for personal accounts vs organizations
        if ($this->isPersonalAccount) {
            $endpoint = "{$this->apiUrl}/user/repos";
        } else {
            $endpoint = "{$this->apiUrl}/orgs/{$this->username}/repos";
        }

        $response = $this->httpClient()->post($endpoint, $payload);
        $data = $response->json();

        if (isset($data['html_url'])) {
            Log::info("Repository created successfully", [
                'name' => $name,
                'url' => $data['html_url'],
                'account_type' => $this->isPersonalAccount ? 'personal' : 'organization'
            ]);
            return $data['html_url'];
        } else {
            // Check if repository already exists
            if (isset($data['errors']) && str_contains(json_encode($data['errors']), 'already exists')) {
                $existingUrl = "https://github.com/{$this->username}/{$name}";
                Log::info("Repository already exists", ['url' => $existingUrl]);
                return $existingUrl;
            }

            Log::error('GitHub API error: Create repository', [
                'name' => $name,
                'response' => $data
            ]);

            $errorMessage = isset($data['message']) ? $data['message'] : 'Unknown error';
            throw new \Exception('Failed to create GitHub repository: ' . $errorMessage);
        }
    }

    /**
     * Push files to a GitHub repository
     *
     * @param string $repositoryUrl Repository URL
     * @param string $sourcePath Path to the directory containing files to push
     * @param string $commitMessage Commit message
     * @return bool Success status
     */
    public function pushToRepository(string $repositoryUrl, string $sourcePath, string $commitMessage): bool
    {
        $parts = explode('/', $repositoryUrl);
        $repoName = end($parts);
        
        // Create a temporary directory to clone the repo
        $tempDir = sys_get_temp_dir() . '/github_' . uniqid();
        if (!mkdir($tempDir, 0755, true)) {
            Log::error("Failed to create temporary directory for Git operations", [
                'tempDir' => $tempDir
            ]);
            return false;
        }
        
        try {
            // Make sure Git is installed
            exec('which git', $output, $returnCode);
            if ($returnCode !== 0) {
                throw new \Exception("Git command not found. Please install Git.");
            }
            
            // Clone the repository
            $cloneUrl = "https://{$this->token}@github.com/{$this->username}/{$repoName}.git";
            $cloneCommand = "git clone {$cloneUrl} {$tempDir} 2>&1";
            
            Log::info("Cloning repository", [
                'repository' => $repositoryUrl,
                'tempDir' => $tempDir
            ]);
            
            exec($cloneCommand, $output, $returnCode);
            if ($returnCode !== 0) {
                throw new \Exception("Failed to clone repository: " . implode("\n", $output));
            }
            
            // Copy all files from source to the cloned repository
            $this->copyDirectory($sourcePath, $tempDir);
            
            // Set git user config
            $setUserCommand = "cd {$tempDir} && git config user.email 'automated@example.com' && git config user.name 'Automated Deployment'";
            exec($setUserCommand, $output, $returnCode);
            
            // Add all files to git
            $addCommand = "cd {$tempDir} && git add --all 2>&1";
            exec($addCommand, $output, $returnCode);
            if ($returnCode !== 0) {
                throw new \Exception("Failed to add files to git: " . implode("\n", $output));
            }
            
            // Commit the changes
            $commitCommand = "cd {$tempDir} && git commit -m " . escapeshellarg($commitMessage) . " 2>&1";
            exec($commitCommand, $output, $returnCode);
            
            // It's OK if nothing to commit (code 1)
            if ($returnCode !== 0 && !str_contains(implode("\n", $output), "nothing to commit")) {
                throw new \Exception("Failed to commit changes: " . implode("\n", $output));
            }
            
            // Push to GitHub
            $pushCommand = "cd {$tempDir} && git push origin main 2>&1";
            exec($pushCommand, $output, $returnCode);
            if ($returnCode !== 0) {
                // Try default branch name 'master' if 'main' fails
                $pushCommand = "cd {$tempDir} && git push origin master 2>&1";
                exec($pushCommand, $output, $returnCode);
                
                if ($returnCode !== 0) {
                    throw new \Exception("Failed to push changes: " . implode("\n", $output));
                }
            }
            
            Log::info("Successfully pushed all files to repository using Git", [
                'repository' => $repositoryUrl,
                'sourcePath' => $sourcePath
            ]);
            
            return true;
        } catch (\Exception $e) {
            Log::error("Git operation failed", [
                'repository' => $repositoryUrl,
                'error' => $e->getMessage()
            ]);
            
            return false;
        } finally {
            // Clean up - remove the temporary directory
            $this->removeDirectory($tempDir);
        }
    }
    
    /**
     * Copy directory recursively
     *
     * @param string $source Source directory
     * @param string $destination Destination directory
     * @return void
     */
    protected function copyDirectory(string $source, string $destination): void
    {
        $files = new \RecursiveIteratorIterator(
            new \RecursiveDirectoryIterator(
                $source,
                \FilesystemIterator::SKIP_DOTS
            )
        );
        
        foreach ($files as $file) {
            $sourceFilePath = $file->getRealPath();
            $relativePath = ltrim(
                str_replace($source, '', $sourceFilePath),
                DIRECTORY_SEPARATOR
            );
            
            if (strpos($relativePath, '.git/') === 0) {
                continue;
            }
            
            $destFilePath = $destination . DIRECTORY_SEPARATOR . $relativePath;
            $destDir = dirname($destFilePath);
            
            if (!is_dir($destDir)) {
                mkdir($destDir, 0755, true);
            }
            
            copy($sourceFilePath, $destFilePath);
        }
    }
    
    /**
     * Remove directory recursively
     *
     * @param string $directory Directory to remove
     * @return void
     */
    protected function removeDirectory(string $directory): void
    {
        if (!is_dir($directory)) {
            return;
        }
        
        $files = new \RecursiveIteratorIterator(
            new \RecursiveDirectoryIterator(
                $directory,
                \RecursiveDirectoryIterator::SKIP_DOTS
            ),
            \RecursiveIteratorIterator::CHILD_FIRST
        );
        
        foreach ($files as $file) {
            if ($file->isDir()) {
                rmdir($file->getRealPath());
            } else {
                unlink($file->getRealPath());
            }
        }
        
        rmdir($directory);
    }

    /**
     * Create or update a file in a GitHub repository
     *
     * @param string $repoName Repository name
     * @param string $path File path within the repository
     * @param string $encodedContent Base64 encoded file content
     * @param string $commitMessage Commit message
     * @return bool Success status
     */
    protected function createOrUpdateFile(
        string $repoName,
        string $path,
        string $encodedContent,
        string $commitMessage
    ): bool {
        $fileExists = false;
        $currentSha = null;

        try {
            $getResponse = $this->httpClient()
                ->get("{$this->apiUrl}/repos/{$this->username}/{$repoName}/contents/{$path}");

            $fileData = $getResponse->json();

            if (isset($fileData['sha'])) {
                $fileExists = true;
                $currentSha = $fileData['sha'];

                if (isset($fileData['content']) && str_replace(["\n", "\r"], '', $fileData['content']) === str_replace(["\n", "\r"], '', $encodedContent)) {
                    return false;
                }
            }
        } catch (\Exception $e) {
            $fileExists = false;
        }

        $payload = [
            'message' => $commitMessage,
            'content' => $encodedContent,
        ];

        if ($fileExists && $currentSha) {
            $payload['sha'] = $currentSha;
        }

        $response = $this->httpClient()
            ->put("{$this->apiUrl}/repos/{$this->username}/{$repoName}/contents/{$path}", $payload);

        $data = $response->json();

        if (isset($data['content'])) {
            return true;
        } else {
            Log::error('GitHub API error: Create/update file', [
                'repo' => $repoName,
                'path' => $path,
                'response' => $data
            ]);

            $errorMessage = isset($data['message']) ? $data['message'] : 'Unknown error';
            throw new \Exception('Failed to create/update file in GitHub: ' . $errorMessage);
        }
    }

    /**
     * Get repository information
     *
     * @param string $repositoryUrl Repository URL
     * @return array Repository data
     */
    public function getRepositoryInfo(string $repositoryUrl): array
    {
        $parts = explode('/', $repositoryUrl);
        $repoName = end($parts);

        $response = $this->httpClient()
            ->get("{$this->apiUrl}/repos/{$this->username}/{$repoName}");

        $data = $response->json();

        if (isset($data['id'])) {
            return $data;
        } else {
            throw new \Exception('Repository not found or inaccessible');
        }
    }
}
