<?php

namespace App\Listeners;

use App\Events\TemplateChanged;
use App\Models\Site;
use App\Services\GitHubService;
use App\Services\TemplateBuilder;
use Illuminate\Support\Facades\File;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Log\Logger;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\MessageBag;

class TemplateChangedListener implements ShouldQueue
{
    /**
     * Create the event listener.
     */
    public function __construct()
    {
        //
    }

    /**
     * Handle the event.
     */
    public function handle(TemplateChanged $event): void
    {
        foreach ($event->validTemplateSites as $site) {
            Log::info("Building site: {$site->name}");

            $githubService = new GitHubService();

            $repoUrl = $site->repo_url;

            $result = $this->build($site->id);

            if ($result['errors']->isNotEmpty()) {
                continue;
            }

            $tempDir = $result['temp_dir'];

            $githubService->pushToRepository($repoUrl, $tempDir, "deployment of site: {$site->name}");

            $site->repo_url = $repoUrl;

            Storage::deleteDirectory($tempDir);
        }
    }


    private function build(string $id): array
    {
        $site = Site::with(['template' => function ($query) {
            $query->withTrashed();
        }])->find($id);

        if (!$site) {
            return [
                'temp_dir' => '',
                'errors' => new MessageBag(['error' => 'Site not found'])
            ];
        }

        if (!$site->data_json) {
            return [
                'temp_dir' => '',
                'errors' => new MessageBag(['error' => 'Site has no data to build'])
            ];
        }

        $baseDir = storage_path('app/private/' . $site->template->path);

        if (!is_dir($baseDir)) {
            return [
                'temp_dir' => '',
                'errors' => new MessageBag(['error' => 'Template directory not found'])
            ];
        }

        $templateBuilder = new TemplateBuilder();

        // Ensure site data is properly decoded
        $siteData = is_string($site->data_json)
            ? json_decode($site->data_json, true)
            : $site->data_json;

        // Build for all languages
        $buildResult = $templateBuilder->buildMultiLanguage($baseDir, $siteData, $site);

        if ($buildResult['errors']->isNotEmpty()) {
            return [
                'temp_dir' => '',
                'errors' => $buildResult['errors']
            ];
        }

        // Create temporary directory for the build
        $tempDir = storage_path('app/private/temp/sites/' . $site->id . '_' . time());
        if (!File::exists($tempDir)) {
            File::makeDirectory($tempDir, 0755, true);
        }

        $buildFiles = [];

        // Process built files for each language
        $languages = array_keys($siteData);
        foreach ($languages as $index => $lang) {
            if ($lang === 'langs') {
                continue;
            }

            $langOutput = $buildResult['output'][$lang];

            $templateHtmlFile = null;
            foreach ($langOutput as $filename => $content) {
                if (in_array(pathinfo($filename, PATHINFO_EXTENSION), ['html', 'mustache'])) {
                    $templateHtmlFile = $filename;
                    break;
                }
            }

            if (!$templateHtmlFile) {
                return [
                    'temp_dir' => '',
                    'errors' => new MessageBag(['error' => "No HTML template found for language: {$lang}"])
                ];
            }

            // For the first language, use index.html, for others use lang.html
            $targetHtmlFile = $index === 0 ? 'index.html' : "{$lang}.html";
            File::put($tempDir . '/' . $targetHtmlFile, $langOutput['index.html']);

            // Copy other built files
            foreach ($langOutput as $filename => $content) {
                $buildFiles[] = $filename;

                if ($filename === 'index.html') {
                    continue;
                }

                File::put($tempDir . '/' . $filename, $content);
            }
        }

        // Copy all other files from template directory
        $files = new \RecursiveIteratorIterator(
            new \RecursiveDirectoryIterator(
                $baseDir,
                \FilesystemIterator::SKIP_DOTS
            )
        );

        foreach ($files as $file) {
            $filePath = $file->getRealPath();
            $relativePath = str_replace($baseDir, '', $filePath);
            $targetPath = $tempDir . $relativePath;
            $extension = $file->getExtension();
            $filename = $file->getFilename();

            // Skip built files
            if (in_array($filename, $buildFiles)) {
                continue;
            }

            // Skip HTML/mustache files as they've been processed
            if (in_array($extension, ['html', 'mustache'])) {
                continue;
            }

            if (!File::exists(dirname($targetPath))) {
                File::makeDirectory(dirname($targetPath), 0755, true);
            }

            File::put($targetPath, file_get_contents($filePath));
        }

        // Copy _assets directory if it exists
        $assetsDir = $baseDir . '/_assets';
        if (File::exists($assetsDir)) {
            $targetAssetsDir = $tempDir . '/_assets';
            if (!File::exists($targetAssetsDir)) {
                File::makeDirectory($targetAssetsDir, 0755, true);
            }

            $assetsFiles = new \RecursiveIteratorIterator(
                new \RecursiveDirectoryIterator(
                    $assetsDir,
                    \FilesystemIterator::SKIP_DOTS
                )
            );

            foreach ($assetsFiles as $file) {
                $filePath = $file->getRealPath();
                $relativePath = str_replace($assetsDir, '', $filePath);
                $targetPath = $targetAssetsDir . $relativePath;

                if (!File::exists(dirname($targetPath))) {
                    File::makeDirectory(dirname($targetPath), 0755, true);
                }

                File::put($targetPath, file_get_contents($filePath));
            }
        }

        // Add config.json with site data
        File::put(
            $tempDir . '/config.json',
            json_encode($siteData, JSON_PRETTY_PRINT)
        );

        // Add README.md
        $readme = "# {$site->name}\n\n";
        $readme .= "{$site->description}\n\n";
        $readme .= "Built on: " . now()->toDateTimeString() . "\n";
        $readme .= "\nAvailable languages:\n";
        foreach ($languages as $lang) {
            $readme .= "- {$lang}\n";
        }
        File::put($tempDir . '/README.md', $readme);

        return [
            'temp_dir' => $tempDir,
            'errors' => new MessageBag()
        ];
    }
}
