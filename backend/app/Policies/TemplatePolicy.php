<?php

namespace App\Policies;

use App\Constants\Roles;
use App\Models\Template;
use App\Models\User;
use Illuminate\Support\Facades\Log;

class TemplatePolicy
{
    /**
     * Determine whether the user can view any templates.
     */
    public function viewAny(User $user): bool
    {
        return $user->hasRole(Roles::USER);
    }

    /**
     * Determine whether the user can view the template.
     */
    public function view(User $user, Template $template): bool
    {
        return $user->hasRole(Roles::USER);
    }

    /**
     * Determine whether the user can create templates.
     */
    public function store(User $user): bool
    {
        return $user->hasRole(Roles::USER);
    }

    /**
     * Determine whether the user can update the template.
     */
    public function update(User $user, Template $template): bool
    {
        return $user->hasRole(Roles::USER);
    }

    /**
     * Determine whether the user can delete the template.
     */
    public function delete(User $user, Template $template): bool
    {
        return $user->hasRole(Roles::USER);
    }

    /**
     * Determine whether the user can restore the template.
     */
    public function restore(User $user, Template $template): bool
    {
        return $user->hasRole(Roles::USER);
    }
}
