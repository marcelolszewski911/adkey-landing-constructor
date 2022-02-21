<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class TemplateResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'description' => $this->description,
            'path' => $this->path,
            /**
             * @var bool
             */
            'is_deleted' => $this->trashed(),
            'created_at' => $this->created_at,
            'config' => $this->config_json,
            /**
             * @var int
             */
            'sites_count' => $this->sites_count,
        ];
    }
}
