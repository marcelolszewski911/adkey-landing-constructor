<?php

namespace App\Policies;

use App\Constants\Roles;
use App\Models\Site;
use App\Models\User;

class SitePolicy
{
    /**
     * Determine whether the user can view any sites.
     */
    public function viewAny(User $user): bool
    {
        return $user->hasRole(Roles::USER);
    }

    /**
     * Determine whether the user can view the site.
     */
    public function view(User $user, Site $site): bool
    {
        return $user->hasRole(Roles::USER);
    }

    /**
     * Determine whether the user can create sites.
     */
    public function store(User $user): bool
    {
        return $user->hasRole(Roles::USER);
    }

    /**
     * Determine whether the user can update the site.
     */
    public function update(User $user, Site $site): bool
    {
        return $user->hasRole(Roles::USER);
    }

    /**
     * Determine whether the user can delete the site.
     */
    public function delete(User $user, Site $site): bool
    {
        return $user->hasRole(Roles::USER);
    }

    /**
     * Determine whether the user can generate a ZIP of the site.
     */
    public function generateZip(User $user, Site $site): bool
    {
        return $user->hasRole(Roles::USER);
    }

    /**
     * Determine whether the user can duplicate the site.
     */
    public function duplicate(User $user, Site $site): bool
    {
        return $user->hasRole(Roles::USER);
    }

    /**
     * Determine whether the user can deploy the site.
     */
    public function deploy(User $user, Site $site): bool
    {
        return $user->hasRole(Roles::USER);
    }
}
