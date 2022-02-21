<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class SiteResource extends JsonResource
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
            'template' => new TemplateResource($this->whenLoaded('template')),
            /*
            * @var string
            */
            'data_json' => $this->data_json,
            'repo_url' => $this->repo_url,
            'seo_id' => $this->seo_id,
            'created_at' => $this->created_at,
            'tags' => TagResource::collection($this->whenLoaded('tags')),
            /**
             * @var bool
             */
            'is_valid' => $this->is_valid,
        ];
    }
}
