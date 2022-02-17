<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Http\Resources\TemplateResource;
use App\Models\Template;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Pagination\LengthAwarePaginator;
use ZipArchive;
use App\Validators\TemplateValidator;
use Illuminate\Support\Facades\Log;
use Carbon\Carbon;
use App\Services\FileService;
use App\Constants\Disks;
use App\Constants\StoragePaths;
use App\Events\TemplateChanged;

class TemplateController extends Controller
{
    /**
     * Display a listing of the templates.
     *
     * @response AnonymousResourceCollection<LengthAwarePaginator<TemplateResource>>
     */
    public function index(Request $request)
    {
        if (!$request->user()->can('viewAny', Template::class)) {
            return response()->json(['message' => 'You do not have permission to view this resource'], 403);
        }

        $validated = $request->validate([
            'page' => 'nullable|integer|min:1',
            'per_page' => 'nullable|integer|min:1|max:1000',
            'sort_field' => 'nullable|string|in:id,name,description,created_at,deleted_at',
            'sort_direction' => 'nullable|in:asc,desc',
            'query' => 'nullable|string',
            'status' => 'nullable|string|in:all,deleted,active',
            'search_field' => 'nullable|string|in:id,name,description',
            'start_date' => 'nullable|date',
            'end_date' => 'nullable|date',
        ]);

        $sqlQuery = Template::query();

        $sqlQuery->withCount('sites');

        $query = $validated['query'] ?? null;
        $searchField = $validated['search_field'] ?? 'id';
        $status = $validated['status'] ?? 'all';
        $startDate = $validated['start_date'] ?? null;
        $endDate = $validated['end_date'] ?? null;

        if ($query) {
            if ($searchField === 'id') {
                $sqlQuery->where('id', (int) $query);
            } else {
                $sqlQuery->where($searchField, 'like', '%' . $query . '%');
            }
        }

        if ($status == 'all') {
            $sqlQuery->withTrashed();
        }

        if ($validated['status'] == 'deleted') {
            $sqlQuery->onlyTrashed();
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

        $sortField = $validated['sort_field'] ?? 'id';
        $sortDirection = $validated['sort_direction'] ?? 'desc';
        $sqlQuery->orderBy($sortField, $sortDirection);

        $perPage = $validated['per_page'] ?? 15;
        $templates = $sqlQuery->paginate($perPage);

        return TemplateResource::collection($templates);
    }

    /**
     * Store a newly created template in storage.
     */
    public function store(Request $request)
    {
        if (!$request->user()->can('store', Template::class)) {
            return response()->json(['message' => 'You do not have permission to store this resource'], 403);
        }

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'template_file' => 'required|file|mimes:zip|max:10240', // 10MB max
        ]);

        $validation_result = $this->validateAndStoreTemplateZip($request);

        if (!$validation_result['valid']) {
            return response()->json($validation_result, 422);
        }

        $template = Template::create([
            'name' => $validated['name'],
            'description' => $validated['description'] ?? '',
            'path' => $validation_result['template_dir'],
            'config_json' => $validation_result['template_data']
                ? json_encode($validation_result['template_data'])
                : null
        ]);

        return TemplateResource::make($template)->response()->setStatusCode(200);
    }

    /**
     * Display the specified template.
     */
    public function show(Request $request, string $id)
    {
        $template = Template::find($id)->withCount('sites');

        if (!$template) {
            return response()->json(['message' => 'Template not found'], 404);
        }

        if (!$request->user()->can('view', $template)) {
            return response()->json(['message' => 'You do not have permission to view this resource'], 403);
        }

        return new TemplateResource($template);
    }

    /**
     * Update the specified template in storage.
     */
    public function update(Request $request, string $id)
    {
        $template = Template::find($id);

        if (!$request->user()->can('update', $template)) {
            return response()->json(['message' => 'You do not have permission to update this resource'], 403);
        }

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'template_file' => 'nullable|file|mimes:zip|max:10240', // 10MB max
        ]);

        $template->name = $validated['name'];
        $template->description = $validated['description'] ?? $template->description;

        $originalTemplateConfigJson = $template->config_json;
        $shouldRebuildSites = false;

        if (isset($validated['template_file'])) {
            $validation_result = $this->validateAndStoreTemplateZip($request);

            if (!$validation_result['valid']) {
                return response()->json($validation_result, 422);
            }

            $template->path = $validation_result['template_dir'];
            $template->config_json = $validation_result['template_data']
                ? json_encode($validation_result['template_data'])
                : null;

            $shouldRebuildSites = $originalTemplateConfigJson === $template->config_json;
        }

        $template->save();

        if ($shouldRebuildSites) {
            event(new TemplateChanged($id));
        }

        return new TemplateResource($template);
    }

    /**
     * Soft delete the specified template.
     */
    public function destroy(Request $request, string $id)
    {
        $template = Template::find($id);

        if (!$template) {
            return response()->json(['message' => 'Template not found'], 404);
        }

        if (!$request->user()->can('delete', $template)) {
            return response()->json(['message' => 'You do not have permission to delete this resource'], 403);
        }

        $template->delete();

        return response()->json(['message' => 'Template deleted successfully']);
    }

    /**
     * Restore a soft-deleted template.
     */
    public function restore(Request $request, string $id)
    {
        $template = Template::withTrashed()->find($id);

        if (!$template) {
            return response()->json(['message' => 'Template not found'], 404);
        }

        if (!$template->trashed()) {
            return response()->json(['message' => 'Template is not deleted'], 400);
        }

        if (!$request->user()->can('restore', $template)) {
            return response()->json(['message' => 'You do not have permission to restore this resource'], 403);
        }

        $template->restore();

        return new TemplateResource($template);
    }

    /**
     * Download the template ZIP file.
     *
     * @return \Illuminate\Http\Response The HTTP response containing the file data.
     *
     */
    public function download(Request $request, string $id, FileService $fileService)
    {
        $template = Template::withTrashed()->find($id);

        if (!$template) {
            return response()->json(['message' => 'Template not found'], 404);
        }

        if (!$request->user()->can('view', $template)) {
            return response()->json(['message' => 'You do not have permission to view this resource'], 403);
        }

        if (!$fileService->exists($template->path, Disks::PRIVATE->value)) {
            return response()->json(['message' => 'Template is not available'], 404);
        }

        $baseDir = $fileService->getDirectoryPath($template->path, Disks::PRIVATE->value);
        $tmpZip = $fileService->createTempFile('template_zip', '.zip');

        $zip = new ZipArchive();
        $zip->open($tmpZip, ZipArchive::CREATE | ZipArchive::OVERWRITE);

        $files = new \RecursiveIteratorIterator(
            new \RecursiveDirectoryIterator(
                $baseDir,
                \FilesystemIterator::SKIP_DOTS
            )
        );

        foreach ($files as $file) {
            $filePath = $file->getRealPath();
            $localPath = ltrim(
                str_replace($baseDir, '', $filePath),
                DIRECTORY_SEPARATOR
            );
            $zip->addFile($filePath, $localPath);
        }

        $zip->close();

        return response()->streamDownload(function () use ($tmpZip, $fileService) {
            readfile($tmpZip);
            $fileService->deleteTempFile($tmpZip);
        }, "{$template->name}.zip", [
            'Content-Type' => 'application/zip',
        ]);
    }

    private function validateAndStoreTemplateZip(Request $request)
    {
        $zipFile = $request->file('template_file');

        $validator = new TemplateValidator;
        $result = $validator->validateTemplateZip($zipFile);

        if (!$result['valid']) {
            return $result;
        }

        $fileService = new FileService;

        $zipStoragePath = $fileService->generateStoragePath(
            StoragePaths::TEMPLATES_ARCHIVES->value,
            $zipFile->getClientOriginalName()
        );

        $storedZipPath = $fileService->store($zipFile, $zipStoragePath, Disks::TEMP->value);

        if (!$storedZipPath) {
            return [
                'valid' => false,
                'errors' => ['Failed to store template ZIP file']
            ];
        }

        $templateDir = $fileService->generateStoragePath(StoragePaths::TEMPLATES->value, pathinfo($zipFile->getClientOriginalPath(), PATHINFO_FILENAME));

        if (!$fileService->makeDirectory($templateDir, Disks::PRIVATE->value)) {
            $fileService->deleteTempFile($storedZipPath);

            return [
                'valid' => false,
                'errors' => ['Failed to create template directory']
            ];
        }

        $extractPath = $fileService->getFullPath($templateDir, Disks::PRIVATE->value);

        $zip = new ZipArchive;
        if ($zip->open($storedZipPath) === TRUE) {
            $zip->extractTo($extractPath);
            $zip->close();

            $fileService->deleteTempFile($storedZipPath);
        } else {
            $fileService->deleteTempFile($storedZipPath);

            $fileService->deleteDirectory($templateDir, Disks::PRIVATE->value);

            return [
                'valid' => false,
                'errors' => ['Failed to extract template ZIP file']
            ];
        }

        $templateData = $result['template_data'] ?? null;

        return [
            'valid' => true,
            'errors' => [],
            'template_dir' => $templateDir,
            'template_data' => $templateData,
        ];
    }
}
