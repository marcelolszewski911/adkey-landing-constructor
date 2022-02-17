<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Spatie\Permission\Models\Role;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Pagination\LengthAwarePaginator;

class UserController extends Controller
{
    /**
     * Display a listing of the resource.
     *
     * @response AnonymousResourceCollection<LengthAwarePaginator<UserResource>>
     */
    public function index(Request $request)
    {
        if (!$request->user()->can('viewAny', User::class)) {
            return response()->json(['message' => 'You do not have permission to view this resource'], 403);
        }

        $validated = $request->validate([
            'page' => 'nullable|integer|min:1',
            'per_page' => 'nullable|integer|min:1|max:100',
            'sort_field' => 'nullable|string|in:id,name,email,created_at,updated_at',
            'sort_direction' => 'nullable|in:asc,desc',
            'query' => 'nullable|string',
            'search_field' => 'nullable|string|in:id,name,email',
            'role' => 'nullable|string',
        ]);

        $sqlQuery = User::query();

        $query = $validated['query'] ?? null;
        $searchField = $validated['search_field'] ?? 'id';
        $sortField = $validated['sort_field'] ?? 'id';
        $sortDirection = $validated['sort_direction'] ?? 'desc';
        $perPage = $validated['per_page'] ?? 15;
        $role = $validated['role'] ?? null;

        if ($query) {
            if ($searchField === 'id') {
                $sqlQuery->where('id', (int) $query);
            } else {
                $sqlQuery->where($searchField, 'like', '%' . $query . '%');
            }
        }

        if ($role) {
            $sqlQuery->whereHas('roles', function ($query) use ($role) {
                $query->where('name', strtolower($role));
            });
        }

        $sqlQuery->orderBy($sortField, $sortDirection);

        $users = $sqlQuery->paginate($perPage);

        return UserResource::collection($users);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        if (!$request->user()->can('store', User::class)) {
            return response()->json(['message' => 'You do not have permission to store this resource'], 403);
        }

        $validated = $request->validate([
            'name' => 'required',
            'email' => 'required|email|unique:users,email',
            'password' => 'required|min:6',
            /**
             * @var array<string>
             * @example ["admin", "user"]
             */
            'roles' => [
                'required',
                'array',
                Rule::in(Role::pluck('name')->toArray()),
                'distinct',
            ],
        ]);

        $roles = Role::whereIn('name', $validated['roles'])->get();

        if ($roles->count() !== count($validated['roles'])) {
            return response()->json(['message' => 'One or more provided roles are invalid'], 400);
        }

        $user = User::create($validated);
        $user->assignRole($roles);

        return UserResource::make($user)->response()->setStatusCode(200);
    }

    /**
     * Changes user password without affecting any other data
     */
    public function changePassword(Request $request, string $id)
    {
        if (!$request->user()->can('changePassword', User::class)) {
            return response()->json(['message' => 'You do not have permission to changePassword of this resource'], 403);
        }

        $validated = $request->validate([
            'new_password' => 'required|min:6'
        ]);

        $user = User::find($id);

        $user->password = Hash::make($validated['new_password']);

        $user->save();

        return UserResource::make($user);
    }

    /**
     * Display the specified resource.
     */
    public function show(Request $request, string $id)
    {
        $user = User::find($id);

        if (!$request->user()->can('view', $user)) {
            return response()->json(['message' => 'You do not have permission to view this resource'], 403);
        }

        return UserResource::make($user);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        $user = User::find($id);

        if (!$request->user()->can('update', $user)) {
            return response()->json(['message' => 'You do not have permission to update this resource'], 403);
        }

        $validated = $request->validate([
            'name' => 'required',
            'email' => 'required|email',
            /**
             * @var array<string>
             * @example ["admin", "user"]
             */
            'roles' => [
                'required',
                'array',
                Rule::in(Role::pluck('name')->toArray()),
                'distinct',
            ],
        ]);

        $roles = Role::whereIn('name', $validated['roles'])->get();

        if ($roles->count() !== count($validated['roles'])) {
            return response()->json(['message' => 'One or more provided roles are invalid'], 400);
        }

        $user->name = $validated['name'];
        $user->email = $validated['email'];
        $user->syncRoles([$validated['roles']]);

        $user->save();

        return new UserResource($user);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Request $request, string $id)
    {
        $user = User::find($id);

        if (!$request->user()->can('delete', $user)) {
            return response()->json(['message' => 'You do not have permission to delete this resource'], 403);
        }

        $user->delete();

        return UserResource::make($user);
    }
}
