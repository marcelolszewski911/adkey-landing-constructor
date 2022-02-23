<?php

namespace App\Policies;

use App\Constants\Roles;
use App\Models\User;
use Illuminate\Support\Facades\Log;

class UserPolicy
{
    /**
     * Determine whether the user can view any models.
     */
    public function viewAny(User $user): bool
    {
        info($user->hasRole(Roles::ADMIN));

        return $user->hasRole(Roles::ADMIN);
    }

    /**
     * Determine whether the user can view the model.
     */
    public function view(User $user, User $model): bool
    {
        return $user->hasRole(Roles::ADMIN) || $user->id === $model->id;
    }

    /**
     * Determine whether the user can create models.
     */
    public function store(User $user): bool
    {
        return $user->hasRole(Roles::ADMIN);
    }

    /**
     * Determine whether the user can update the model.
     */
    public function update(User $user, User $model): bool
    {
        return $user->hasRole(Roles::ADMIN) || $user->id === $model->id;
    }

    /**
     * Determine whether the user can change the password of the model.
     */
    public function changePassword(User $user)
    {
        return $user->hasRole(Roles::ADMIN);
    }

    /**
     * Determine whether the user can delete the model.
     */
    public function delete(User $user, User $model): bool
    {
        return $user->hasRole(Roles::ADMIN) && $user->id != $model->id;
    }
}
