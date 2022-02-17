<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Http\Resources\TagResource;
use App\Models\Tag;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Pagination\LengthAwarePaginator;

class TagController extends Controller
{
    /**
     * Display a listing of the tags.
     *
     * @response AnonymousResourceCollection<LengthAwarePaginator<TagResource>>
     */
    public function index(Request $request)
    {
        if (!$request->user()->can('viewAny', Tag::class)) {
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

        $sqlQuery = Tag::query();

        $query = $validated['query'] ?? null;

        $searchField = $validated['search_field'] ?? 'id';
        $perPage = $validated['per_page'] ?? 15;
        $tags = $sqlQuery->paginate($perPage);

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


        return TagResource::collection($tags);
    }

    /**
     * Store a newly created tag in storage.
     */
    public function store(Request $request)
    {
        if (!$request->user()->can('store', Tag::class)) {
            return response()->json(['message' => 'You do not have permission to store this resource'], 403);
        }

        $validated = $request->validate([
            'name' => 'required|string|max:255|unique:tags,name'
        ]);

        $tag = Tag::create($validated);

        return TagResource::make($tag)->response()->setStatusCode(200);
    }

    /**
     * Display the specified tag.
     */
    public function show(Request $request , string $id)
    {

        $tag = Tag::find($id);

        if (!$tag) {
            return response()->json(['message' => 'Tag not found'], 404);
        }

        if (!$request->user()->can('view', $tag)) {
            return response()->json(['message' => 'You do not have permission to view this resource'], 403);
        }

        return new TagResource($tag);
    }

    /**
     * Update the specified tag in storage.
     */
    public function update(Request $request, string $id)
    {
        $tag = Tag::find($id);

        if (!$tag) {
            return response()->json(['message' => 'Tag not found'], 404);
        }

        if (!$request->user()->can('update', $tag)) {
            return response()->json(['message' => 'You do not have permission to update this resource'], 403);
        }

        $validated = $request->validate([
            'name' => 'required|string|max:255|unique:tags,name'
        ]);

        $tag->update($validated);

        return new TagResource($tag);
    }

    /**
     * Remove the specified tag from storage.
     */
    public function destroy(Request $request , string $id)
    {
        $tag = Tag::find($id);

        if (!$tag) {
            return response()->json(['message' => 'Tag not found'], 404);
        }

        if (!$request->user()->can('delete', $tag)) {
            return response()->json(['message' => 'You do not have permission to delete this resource'], 403);
        }

        $tag->delete();

        return response()->json(['message' => 'Tag deleted successfully']);
    }
}
