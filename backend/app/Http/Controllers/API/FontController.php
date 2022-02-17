<?php

namespace App\Http\Controllers\API;

use App\Constants\Disks;
use App\Constants\StoragePaths;
use App\Http\Controllers\Controller;
use App\Http\Resources\FontResource;
use App\Models\Font;
use App\Models\User;
use App\Services\FileService;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Pagination\LengthAwarePaginator;

class FontController extends Controller
{
    /**
     * Display a listing of the fonts.
     *
     * @response AnonymousResourceCollection<LengthAwarePaginator<FontResource>>
     */
    public function index(Request $request)
    {
        if (!$request->user()->can('viewAny', Font::class)) {
            return response()->json(['message' => 'You do not have permission to view this resource'], 403);
        }

        $validated = $request->validate([
            'page' => 'nullable|integer|min:1',
            'per_page' => 'nullable|integer|min:1|max:1000',
            'sort_field' => 'nullable|string|in:id,name',
            'sort_direction' => 'nullable|in:asc,desc',
            'query' => 'nullable|string',
            'search_field' => 'nullable|string|in:id,name',
        ]);

        $sqlQuery = Font::query();

        $query = $validated['query'] ?? null;
        $searchField = $validated['search_field'] ?? 'id';

        if ($query) {
            if ($searchField === 'id') {
                $sqlQuery->where('id', (int) $query);
            } else {
                $sqlQuery->where($searchField, 'like', '%' . $query . '%');
            }
        }

        $sortField = $validated['sort_field'] ?? 'id';
        $sortDirection = $validated['sort_direction'] ?? 'desc';
        $sqlQuery->orderBy($sortField, $sortDirection);

        $perPage = $validated['per_page'] ?? 15;
        $fonts = $sqlQuery->paginate($perPage);
        return FontResource::collection($fonts);
    }

    /**
     * Store a newly created font in storage.
     */
    public function store(Request $request, FileService $fileService)
    {
        if (!$request->user()->can('store', Font::class)) {
            return response()->json(['message' => 'You do not have permission to store this resource'], 403);
        }

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'font_file' => 'required|file|max:2048',
        ]);

        if (!$request->hasFile('font_file')) {
            return response()->json(['message' => 'Font file is required'], 400);
        }

        $uploadedFont = $request->file('font_file');

        $extension = strtolower(pathinfo($uploadedFont->getClientOriginalName(), PATHINFO_EXTENSION));

        if (!in_array($extension, ['ttf', 'otf', 'woff', 'woff2'])) {
            return response()->json([
                'message' => 'The font file must be a file of type: ttf, otf, woff, woff2.',
                'errors' => [
                    'font_file' => ['The font file must be a file of type: ttf, otf, woff, woff2.']
                ]
            ], 422);
        }

        $destination = $fileService->generateStoragePath(StoragePaths::FONTS->value, $uploadedFont->getClientOriginalName());
        $path = $fileService->store($uploadedFont, $destination, Disks::PUBLIC->value);

        if ($path === false) {
            return response()->json(['message' => 'Font file storage failed'], 500);
        }

        $font = Font::create([
            'name' => $validated['name'],
            'path' => $path,
        ]);

        return FontResource::make($font)->response()->setStatusCode(200);
    }

    /**
     * Display the specified font.
     */
    public function show(Request $request, string $id)
    {
        $font = Font::find($id);

        if (!$font) {
            return response()->json(['message' => 'Font not found'], 404);
        }

        if (!$request->user()->can('view', $font)) {
            return response()->json(['message' => 'You do not have permission to view this resource'], 403);
        }

        return new FontResource($font);
    }

    /**
     * Update the specified font in storage.
     */
    public function update(Request $request, string $id, FileService $fileService)
    {
        $font = Font::find($id);

        if (!$font) {
            return response()->json(['message' => 'Font not found'], 404);
        }

        if (!$request->user()->can('update', $font)) {
            return response()->json(['message' => 'You do not have permission to update this resource'], 403);
        }

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'font_file' => 'nullable|file|max:2048',
        ]);

        $font->name = $validated['name'];

        if ($request->hasFile('font_file')) {
            $uploadedFont = $request->file('font_file');

            $extension = strtolower(pathinfo($uploadedFont->getClientOriginalName(), PATHINFO_EXTENSION));

            if (!in_array($extension, ['ttf', 'otf', 'woff', 'woff2'])) {
                return response()->json([
                    'message' => 'The font file must be a file of type: ttf, otf, woff, woff2.',
                    'errors' => [
                        'font_file' => ['The font file must be a file of type: ttf, otf, woff, woff2.']
                    ]
                ], 422);
            }


            $deleteSuccess = $fileService->delete($font->path, Disks::PUBLIC->value);

            if (!$deleteSuccess) {
                return response()->json(['message' => 'Font file deletion failed'], 500);
            }

            $uploadedFont = $request->file('font_file');

            $destination = $fileService->generateStoragePath(StoragePaths::FONTS->value, $uploadedFont->getClientOriginalName());
            $path = $fileService->store($uploadedFont, $destination, Disks::PUBLIC->value);

            if ($path === false) {
                return response()->json(['message' => 'Font file storage failed'], 500);
            }

            $font->path = $path;
        }

        $font->save();

        return new FontResource($font);
    }

    /**
     * Remove the specified font from storage.
     */
    public function destroy(Request $request, string $id, FileService $fileService)
    {
        $font = Font::find($id);

        if (!$font) {
            return response()->json(['message' => 'Font not found'], 404);
        }

        if (!$request->user()->can('delete', $font)) {
            return response()->json(['message' => 'You do not have permission to delete this resource'], 403);
        }

        $deleteSuccess = $fileService->delete($font->path, Disks::PUBLIC->value);

        if (!$deleteSuccess) {
            return response()->json(['message' => 'Font file deletion failed'], 500);
        }

        $font->delete();

        return response()->json(['message' => 'Font deleted successfully']);
    }

    /**
     * Download a font file
     *
     * @param Request $request
     * @param string $id
     * @return \Symfony\Component\HttpFoundation\Response
     */
    public function downloadFont(string $id, FileService $fileService)
    {
        $font = Font::find($id);

        if (!$font) {
            return response()->json(['message' => 'Font not found'], 404);
        }

        $exists = $fileService->exists($font->path, Disks::PUBLIC->value);

        if (!$exists) {
            return response()->json(['message' => 'Font file does not exist'], 404);
        }

        $fileName = $fileService->getFilename($font->path, Disks::PUBLIC->value);
        $mimeType = $fileService->getMimeType($font->path, Disks::PUBLIC->value);
        $filePath = $fileService->getFullPath($font->path, Disks::PUBLIC->value);

        return response()->download(
            $filePath,
            $fileName,
            ['Content-Type' => $mimeType]
        );
    }
}
