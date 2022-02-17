<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Http\Resources\SiteResource;
use App\Models\Site;
use App\Models\Template;
use App\Models\User;
use App\Services\GitHubService;
use App\Services\SeoService;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use ZipArchive;
use App\Services\TemplateBuilder;
use App\Validators\TemplateValidator;
use Illuminate\Support\MessageBag;
use Illuminate\Support\Facades\File;
use Carbon\Carbon;

class SiteController extends Controller
{
    /**
     * Display a listing of the sites.
     *
     * @response AnonymousResourceCollection<LengthAwarePaginator<SiteResource>>
     */
    public function index(Request $request)
    {
        if (!$request->user()->can('viewAny', Site::class)) {
            return response()->json(['message' => 'You do not have permission to view this resource'], 403);
        }

        $validated = $request->validate([
            'page' => 'nullable|integer|min:1',
            'per_page' => 'nullable|integer|min:1|max:100',
            'sort_field' => 'nullable|string|in:id,name,description,template_id,created_at,seo_id',
            'sort_direction' => 'nullable|in:asc,desc',
            'query' => 'nullable|string',
            'template_ids' => 'nullable|array',
            'template_ids.*' => 'integer|exists:templates,id',
            'validity' => 'nullable|string|in:all,valid,invalid',
            'tags' => 'nullable|array',
            'tags.*' => 'integer|exists:tags,id',
            'search_field' => 'nullable|string|in:id,name,description,seo_id',
            'start_date' => 'nullable|date',
            'end_date' => 'nullable|date',
        ]);

        $sqlQuery = Site::query();

        $sqlQuery->with(['template' => function ($query) {
            $query->withTrashed();
        }, 'tags']);

        $query = $validated['query'] ?? null;
        $searchField = $validated['search_field'] ?? 'id';

        if ($query) {
            if ($searchField === 'id') {
                $sqlQuery->where('id', (int) $query);
            } else {
                $sqlQuery->where($searchField, 'like', '%' . $query . '%');
            }
        }

        $startDate = $validated['start_date'] ?? null;
        $endDate = $validated['end_date'] ?? null;

        if ($startDate) {
            $startDate = Carbon::parse($startDate)->startOfDay();
            $sqlQuery->where('created_at', '>=', $startDate);

            if ($endDate) {
                $endDate = Carbon::parse($endDate)->endOfDay();
                $sqlQuery->where('created_at', '<=', $endDate);
            } else {
                $endDate = Carbon::parse($startDate)->endOfDay();
                $sqlQuery->where('created_at', '<=', $endDate);
            }
        } elseif ($endDate) {
            $endDate = Carbon::parse($endDate)->endOfDay();
            $sqlQuery->where('created_at', '<=', $endDate);
        }

        if (isset($validated['template_ids']) && is_array($validated['template_ids'])) {
            $sqlQuery->whereIn('template_id', $validated['template_ids']);
        }

        if (isset($validated['tags']) && is_array($validated['tags'])) {
            $sqlQuery->whereHas('tags', function ($query) use ($validated) {
                $query->whereIn('tags.id', $validated['tags']);
            });
        }

        $sortField = $validated['sort_field'] ?? 'created_at';
        $sortDirection = $validated['sort_direction'] ?? 'desc';
        $sqlQuery->orderBy($sortField, $sortDirection);
        $validity = $validated['validity'] ?? 'all';

        if ($validity === 'valid') {
            $sqlQuery->where('is_valid', true);
        }

        if ($validity === 'invalid') {
            $sqlQuery->where('is_valid', false);
        }

        $perPage = $validated['per_page'] ?? 15;
        $sites = $sqlQuery->paginate($perPage);

        $rawSql = $sqlQuery->toSql();
        $bindings = $sqlQuery->getBindings();

        Log::info('Raw SQL:', ['sql' => $rawSql, 'bindings' => $bindings]);

        return SiteResource::collection($sites);
    }

    /**
     * Store a newly created site in storage.
     */
    public function store(Request $request)
    {
        if (!$request->user()->can('store', Site::class)) {
            return response()->json(['message' => 'You do not have permission to store this resource'], 403);
        }

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'template_id' => 'required|integer|exists:templates,id',
            'data_json' => 'nullable|array',
            'tags' => 'nullable|array',
            'tags.*' => 'integer|exists:tags,id',
        ]);

        $template = Template::withTrashed()->find($validated['template_id']);

        if (!$template) {
            return response()->json(['message' => 'Template not found'], 404);
        }

        if ($template->trashed()) {
            return response()->json(['message' => 'Cannot create site with a deleted template'], 400);
        }

        $site = Site::create([
            'name' => $validated['name'],
            'description' => $validated['description'] ?? '',
            'template_id' => $validated['template_id'],
            'data_json' => $validated['data_json'] ?? null,
            'repo_url' => null,
            'seo_id' => null,
        ]);

        if (isset($validated['tags']) && !empty($validated['tags'])) {
            $site->tags()->attach($validated['tags']);
        }

        $site->load(['template' => function ($query) {
            $query->withTrashed();
        }, 'tags']);

        return SiteResource::make($site)->response()->setStatusCode(200);
    }

    /**
     * Display the specified site.
     */
    public function show(Request $request, string $id)
    {
        $site = Site::with(['template' => function ($query) {
            $query->withTrashed();
        }, 'tags'])->find($id);

        if (!$site) {
            return response()->json(['message' => 'Site not found'], 404);
        }

        if (!$request->user()->can('view', $site)) {
            return response()->json(['message' => 'You do not have permission to store this resource'], 403);
        }

        return new SiteResource($site);
    }

    /**
     * Update the specified site in storage.
     */
    public function update(Request $request, string $id)
    {
        $site = Site::find($id);

        if (!$site) {
            return response()->json(['message' => 'Site not found'], 404);
        }

        if (!$request->user()->can('update', $site)) {
            return response()->json(['message' => 'You do not have permission to update this resource'], 403);
        }

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'template_id' => 'nullable|integer|exists:templates,id',
            'data_json' => 'nullable|string',
            'tags' => 'nullable|array',
            'tags.*' => 'integer|exists:tags,id',
        ]);

        $site->name = $validated['name'];
        $site->description = $validated['description'] ?? $site->description;

        if (isset($validated['template_id'])) {
            $site->template_id = $validated['template_id'];
        }

        if (isset($validated['data_json'])) {
            $site->data_json = $validated['data_json'];
            $site->validateTemplateData();
        }

        $site->save();

        if (isset($validated['tags'])) {
            $site->tags()->sync($validated['tags']);
        }

        $site->load(['template' => function ($query) {
            $query->withTrashed();
        }, 'tags']);

        return new SiteResource($site);
    }

    /**
     * Remove the specified site from storage.
     */
    public function destroy(Request $request, string $id)
    {
        $site = Site::find($id);

        if (!$site) {
            return response()->json(['message' => 'Site not found'], 404);
        }

        if (!$request->user()->can('delete', $site)) {
            return response()->json(['message' => 'You do not have permission to delete this resource'], 403);
        }

        $site->tags()->detach();

        $site->delete();

        return response()->json(['message' => 'Site deleted successfully']);
    }

    /**
     * Generate and download a ZIP archive of the site.
     */
    public function generateZip(Request $request, string $id)
    {
        $site = Site::with(['template' => function ($query) {
            $query->withTrashed();
        }])->find($id);

        if (!$site) {
            return response()->json(['message' => 'Site not found'], 404);
        }

        if (!$request->user()->can('generateZip', $site)) {
            return response()->json(['message' => 'You do not have permission to download this resource'], 403);
        }

        $buildResult = $this->build($id);

        if ($buildResult['errors']->isNotEmpty()) {
            return response()->json([
                'message' => 'Error while building template',
                'errors' => $buildResult['errors']
            ], 422);
        }

        $tmpZip = tempnam(sys_get_temp_dir(), 'zip');
        $zip = new ZipArchive();
        $zip->open($tmpZip, ZipArchive::CREATE | ZipArchive::OVERWRITE);

        $files = new \RecursiveIteratorIterator(
            new \RecursiveDirectoryIterator(
                $buildResult['temp_dir'],
                \FilesystemIterator::SKIP_DOTS
            )
        );

        foreach ($files as $file) {
            $filePath = $file->getRealPath();
            $localPath = ltrim(
                str_replace($buildResult['temp_dir'], '', $filePath),
                DIRECTORY_SEPARATOR
            );
            $zip->addFile($filePath, $localPath);
        }

        $zip->close();

        return response()->streamDownload(function () use ($tmpZip) {
            readfile($tmpZip);
            @unlink($tmpZip);
        }, "{$site->name}.zip", [
            'Content-Type' => 'application/zip',
        ]);
    }

    /**
     * Duplicate an existing site.
     */
    public function duplicate(Request $request, string $id)
    {
        $originalSite = Site::with(['template' => function ($query) {
            $query->withTrashed();
        }, 'tags'])->find($id);

        if (!$originalSite) {
            return response()->json(['message' => 'Site not found'], 404);
        }

        if (!$request->user()->can('store', $originalSite)) {
            return response()->json(['message' => 'You do not have permission to download this resource'], 403);
        }

        $newSite = $originalSite->replicate();
        $newSite->name = $originalSite->name . ' (Copy)';
        $newSite->repo_url = null;
        $newSite->seo_id = null;
        $newSite->save();

        $tagIds = $originalSite->tags->pluck('id')->toArray();
        $newSite->tags()->attach($tagIds);

        $newSite->load(['template' => function ($query) {
            $query->withTrashed();
        }, 'tags']);

        return SiteResource::make($newSite)->response()->setStatusCode(200);
    }

    /**
     * Deploy site to GitHub and integrate with SEO panel.
     *
     * @param string $id Site ID
     * @param Request $request
     * @param GitHubService $githubService
     * @param SeoService $seoService
     * @return \Illuminate\Http\JsonResponse
     */
    public function deploy(string $id, Request $request, GitHubService $githubService, SeoService $seoService)
    {
        $site = Site::with(['template', 'tags'])->find($id);

        if (!$site) {
            return response()->json(['message' => 'Site not found'], 404);
        }

        if (!$request->user()->can('deploy', $site)) {
            return response()->json(['message' => 'You do not have permission to deploy this resource'], 403);
        }

        $validated = $request->validate([
            'github_repo_name' => 'nullable|string|max:100',
            'register_seo' => 'required|boolean',
            'languages' => 'nullable|array',
            'languages.*' => 'string|min:2|max:5',
            'site_type' => 'nullable|string|in:Gambling,Betting',
        ]);

        $githubRepoName = $validated['github_repo_name'] ?? $this->generateRepoName($site);

        $registerSeo = $validated['register_seo'] ?? true;
        $siteType = $validated['site_type'] ?? 'Gambling';
        $languages = $validated['languages'] ?? ['en'];

        try {
            $repoUrl = $site->repo_url ? $site->repo_url : $githubService->createRepository($githubRepoName, "Site: {$site->name}");

            if ($registerSeo && empty($site->seo_id)) {
                $seoId = $seoService->registerSite([
                    'site_name' => $site->name,
                    'repository_url' => $repoUrl,
                    'languages' => $languages,
                ], $siteType);

                $site->seo_id = $seoId;

                $site->save();
            }

            $result = $this->build($site->id);

            if ($result['errors']->isNotEmpty()) {
                return response()->json([
                    'message' => 'Error while building template',
                    'errors' => $result['errors']
                ], 422);
            }

            $tempDir = $result['temp_dir'];

            $githubService->pushToRepository($repoUrl, $tempDir, "deployment of site: {$site->name}");

            $site->repo_url = $repoUrl;

            Storage::deleteDirectory($tempDir);

            $site->save();

            return new SiteResource($site);
        } catch (\Exception $e) {
            Log::error('Site deployment failed', [
                'site_id' => $site->id,
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);

            return response()->json([
                'message' => 'Deployment failed',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Generate a GitHub repository name from a site
     *
     * @param Site $site
     * @return string
     */
    private function generateRepoName(Site $site): string
    {
        $slug = str_replace(' ', '-', strtolower($site->name));

        $slug = preg_replace('/[^a-z0-9\-]/', '', $slug);

        return $slug . '-' . time();
    }

    /**
     * Export site files to a temporary directory and return the path
     *
     * @param Site $site
     * @return string Directory path
     */
    private function exportSiteFiles(Site $site): string
    {
        $tempDir = 'temp/sites/' . $site->id . '_' . time();
        Storage::makeDirectory($tempDir);

        $templatePath = storage_path('app/private/' . $site->template->path);
        $files = new \RecursiveIteratorIterator(
            new \RecursiveDirectoryIterator(
                $templatePath,
                \FilesystemIterator::SKIP_DOTS
            )
        );

        foreach ($files as $file) {
            $relativePath = str_replace($templatePath, '', $file->getRealPath());
            $targetPath = $tempDir . $relativePath;

            Storage::makeDirectory(dirname($targetPath));

            Storage::put(
                $targetPath,
                file_get_contents($file->getRealPath())
            );
        }

        Storage::put(
            $tempDir . '/config.json',
            json_encode($site->data_json, JSON_PRETTY_PRINT)
        );
        $readme = "# {$site->name}\n\n";
        $readme .= "{$site->description}\n\n";
        $readme .= "Generated on: " . now()->toDateTimeString() . "\n";

        Storage::put($tempDir . '/README.md', $readme);

        return $tempDir;
    }

    /**
     * Build a site from its template and data.
     *
     * @param string $id Site ID
     * @return array{temp_dir: string, errors: MessageBag}
     */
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

        if (!$site->seo_id) {
            return [
                'temp_dir' => '',
                'errors' => new MessageBag(['error' => 'Site has no SEO ID'])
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
