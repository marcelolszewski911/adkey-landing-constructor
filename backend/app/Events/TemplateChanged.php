<?php

namespace App\Events;

use App\Models\Site;
use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PresenceChannel;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class TemplateChanged
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public int $templateId;
    /**
     * @var Site[]
     */
    public array $validTemplateSites;

    /**
     * Create a new event instance.
     */
    public function __construct(int $templateId)
    {
        $this->templateId = $templateId;
        $this->validTemplateSites = Site::query()
            ->where('template_id', $templateId)
            ->valid()                      // is_valid = true
            ->whereNotNull('repo_url')     // repo_url IS NOT NULL
            ->where('repo_url', '!=', '')  // repo_url ≠ ''
            ->whereNotNull('seo_id')       // seo_id IS NOT NULL
            ->get()                        // Collection<Site>
            ->all();
    }

    /**
     * Get the channels the event should broadcast on.
     *
     * @return array<int, \Illuminate\Broadcasting\Channel>
     */
    public function broadcastOn(): array
    {
        return [
            new PrivateChannel('channel-name'),
        ];
    }
}
