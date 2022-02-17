<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Http\Resources\ImageResource;
use App\Models\Image;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\Storage;
use Intervention\Image\ImageManager;
use Intervention\Image\Drivers\Gd\Driver;
use App\Constants\Disks;
use App\Constants\StoragePaths;
use App\Services\FileService;
use Illuminate\Http\UploadedFile;

class ImageController extends Controller
{
    /**
     * Display a listing of the images.
     *
     * @response AnonymousResourceCollection<LengthAwarePaginator<ImageResource>>
     */
    public function index(Request $request)
    {
        if (!$request->user()->can('viewAny', Image::class)) {
            return response()->json(['message' => 'You do not have permission to view this resource'], 403);
        }

        $validated = $request->validate([
            'page' => 'nullable|integer|min:1',
            'per_page' => 'nullable|integer|min:1|max:100',
            'sort_field' => 'nullable|string|in:id,name',
            'sort_direction' => 'nullable|in:asc,desc',
            'query' => 'nullable|string',
            'search_field' => 'nullable|string|in:id,name',
        ]);

        $sqlQuery = Image::query();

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
        $images = $sqlQuery->paginate($perPage);

        return ImageResource::collection($images);
    }

    /**
     * Store a newly created image in storage.
     */
    public function store(Request $request, FileService $fileService)
    {
        if (!$request->user()->can('store', Image::class)) {
            return response()->json(['message' => 'You do not have permission to store this resource'], 403);
        }

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'image' => [
                'required',
                'file',
                'max:5120',
                'mimes:jpeg,png,jpg,svg,webp,ico'
            ],
            'compression' => 'nullable|numeric|min:0.01|max:1.00',
        ]);

        $uploadedImage = $request->file('image');
        $mimeType = $uploadedImage->getMimeType();
        $originalFilename = pathinfo($uploadedImage->getClientOriginalName(), PATHINFO_FILENAME);

        $path = $this->storeImage($uploadedImage, $mimeType, $originalFilename, $fileService);

        if ($path === false) {
            return response()->json(['message' => 'Image file storage failed'], 500);
        }

        $image = Image::create([
            'name' => $validated['name'],
            'path' => $path,
        ]);

        return ImageResource::make($image)->response()->setStatusCode(200);
    }

    /**
     * Display the specified image.
     */
    public function show(Request $request, string $id)
    {
        $image = Image::find($id);

        if (!$image) {
            return response()->json(['message' => 'Image not found'], 404);
        }

        if (!$request->user()->can('view', $image)) {
            return response()->json(['message' => 'You do not have permission to view this resource'], 403);
        }

        return new ImageResource($image);
    }

    /**
     * Update the specified image in storage.
     */
    public function update(Request $request, string $id, FileService $fileService)
    {
        $image = Image::find($id);

        if (!$image) {
            return response()->json(['message' => 'Image not found'], 404);
        }

        if (!$request->user()->can('update', $image)) {
            return response()->json(['message' => 'You do not have permission to update this resource'], 403);
        }

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'image' => 'nullable|image|max:5120',
            'compression' => 'nullable|numeric|min:0.01|max:1.00',
        ]);

        $image->name = $validated['name'];

        if ($request->hasFile('image')) {
            $deleteSuccess = $fileService->delete($image->path, Disks::PUBLIC->value);

            if (!$deleteSuccess) {
                return response()->json(['message' => 'Image file deletion failed'], 500);
            }

            $uploadedImage = $request->file('image');
            $mimeType = $uploadedImage->getMimeType();
            $originalFilename = pathinfo($uploadedImage->getClientOriginalName(), PATHINFO_FILENAME);

            $path = $this->storeImage($uploadedImage, $mimeType, $originalFilename, $fileService);

            if ($path === false) {
                return response()->json(['message' => 'Image file storage failed'], 500);
            }

            $image->path = $path;
        }

        $image->save();

        return ImageResource::make($image)->response()->setStatusCode(200);
    }
    /**
     * Remove the specified image from storage.
     */
    public function destroy(Request $request, string $id, FileService $fileService)
    {
        $image = Image::find($id);

        if (!$image) {
            return response()->json(['message' => 'Image not found'], 404);
        }

        if (!$request->user()->can('delete', $image)) {
            return response()->json(['message' => 'You do not have permission to delete this resource'], 403);
        }

        $deleteSuccess = $fileService->delete($image->path, Disks::PUBLIC->value);

        if (!$deleteSuccess) {
            return response()->json(['message' => 'Image file deletion failed'], 500);
        }

        $image->delete();

        return response()->json(['message' => 'Image deleted successfully']);
    }

    /**
     * Download an image
     *
     * @param Request $request
     * @param string $id
     * @return \Symfony\Component\HttpFoundation\Response
     */
    public function downloadImage(string $id, FileService $fileService)
    {
        $image = Image::find($id);

        if (!$image) {
            return response()->json(['message' => 'Image not found'], 404);
        }

        $exists = $fileService->exists($image->path, Disks::PUBLIC->value);

        if (!$exists) {
            return response()->json(['message' => 'Image file does not exist'], 404);
        }

        $fileName = $fileService->getFilename($image->path, Disks::PUBLIC->value);
        $mimeType = $fileService->getMimeType($image->path, Disks::PUBLIC->value);
        $filePath = $fileService->getFullPath($image->path, Disks::PUBLIC->value);

        return response()->download(
            $filePath,
            $fileName,
            ['Content-Type' => $mimeType]
        );
    }

    private function storeImage(UploadedFile $uploadedImage, string $mimeType, string $originalFilename, FileService $fileService)
    {
        if ($mimeType === 'image/svg+xml' || $mimeType === 'image/vnd.microsoft.icon') {
            $destination = $fileService->generateStoragePath(StoragePaths::IMAGES->value, $originalFilename . '.svg');

            return $fileService->store($uploadedImage, $destination, Disks::PUBLIC->value);
        }

        $compression = $validated['compression'] ?? 1.00;

        $quality = (int)($compression * 100);

        $webpFilename = $originalFilename . '.webp';

        $manager = new ImageManager(new Driver());

        $img = $manager->read($uploadedImage->getPathname());

        $destination = $fileService->generateStoragePath(StoragePaths::IMAGES->value, $webpFilename);

        $imgContent = $img->toWebp($quality)->toString();

        return $fileService->store($imgContent, $destination, Disks::PUBLIC->value);
    }
}
