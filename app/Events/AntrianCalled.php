<?php

namespace App\Events;

use App\Models\Antrian;
use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PresenceChannel;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class AntrianCalled implements ShouldBroadcast
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public $antrian;
    public $counter;
    public $petugas;

    /**
     * Create a new event instance.
     */
    public function __construct(Antrian $antrian, $counter = null, $petugas = null)
    {
        $this->antrian = $antrian;
        $this->counter = $counter;
        $this->petugas = $petugas;
    }

    /**
     * Get the channels the event should broadcast on.
     *
     * @return array<int, \Illuminate\Broadcasting\Channel>
     */
    public function broadcastOn(): array
    {
        return [
            new Channel('antrian-updates'),
        ];
    }

    /**
     * The event's broadcast name.
     */
    public function broadcastAs(): string
    {
        return 'antrian.called';
    }

    /**
     * Get the data to broadcast.
     */
    public function broadcastWith(): array
    {
        return [
            'antrian' => $this->antrian->load('jenisPemeriksaan'),
            'counter' => $this->counter,
            'petugas' => $this->petugas,
            'type' => 'antrian_called',
            'timestamp' => now()->toISOString(),
        ];
    }
}
