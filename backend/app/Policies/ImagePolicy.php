<?php


namespace App\Policies;

use App\Constants\Roles;
use App\Models\User;

class ImagePolicy
{
    /**
     * Determine whether the user can view any assets.
     */
    public function viewAny(User $user): bool
    {
        return $user->hasRole(Roles::USER);
    }

    /**
     * Determine whether the user can view the asset.
     */
    public function view(User $user): bool
    {
        return $user->hasRole(Roles::USER);
    }

    /**
     * Determine whether the user can create assets.
     */
    public function store(User $user): bool
    {
        return $user->hasRole(Roles::USER);
    }

    /**
     * Determine whether the user can update the asset.
     */
    public function update(User $user): bool
    {
        return $user->hasRole(Roles::USER);
    }

    /**
     * Determine whether the user can delete the asset.
     */
    public function delete(User $user): bool
    {
        return $user->hasRole(Roles::USER);
    }
}
