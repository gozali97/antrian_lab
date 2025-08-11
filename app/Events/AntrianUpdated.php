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

class AntrianUpdated implements ShouldBroadcast
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public $antrian;
    public $action;
    public $timestamp;

    /**
     * Create a new event instance.
     */
    public function __construct(Antrian $antrian, string $action = 'updated')
    {
        $this->antrian = $antrian->load(['jenisPemeriksaan', 'user']);
        $this->action = $action;
        $this->timestamp = now()->toISOString();
    }

    /**
     * Get the channels the event should broadcast on.
     *
     * @return array<int, \Illuminate\Broadcasting\Channel>
     */
    public function broadcastOn(): array
    {
        return [
            // Public channel for queue display
            new Channel('antrian-updates'),
            
            // Private channel for specific jenis pemeriksaan
            new Channel('antrian-jenis-' . $this->antrian->jenis_pemeriksaan_id),
            
            // Private channel for user's own antrian
            new PrivateChannel('user-antrian-' . $this->antrian->user_id),
            
            // Channel for petugas/admin dashboard
            new PrivateChannel('admin-dashboard'),
        ];
    }

    /**
     * Get the data to broadcast.
     *
     * @return array<string, mixed>
     */
    public function broadcastWith(): array
    {
        return [
            'antrian' => [
                'id' => $this->antrian->id,
                'nomor_antrian' => $this->antrian->nomor_antrian,
                'nama' => $this->antrian->nama,
                'status' => $this->antrian->status,
                'prioritas' => $this->antrian->prioritas,
                'waktu_daftar' => $this->antrian->waktu_daftar,
                'waktu_dipanggil' => $this->antrian->waktu_dipanggil,
                'waktu_mulai' => $this->antrian->waktu_mulai,
                'waktu_selesai' => $this->antrian->waktu_selesai,
                'jenis_pemeriksaan' => [
                    'id' => $this->antrian->jenisPemeriksaan->id,
                    'nama' => $this->antrian->jenisPemeriksaan->nama,
                    'kode' => $this->antrian->jenisPemeriksaan->kode,
                ],
                'user' => [
                    'id' => $this->antrian->user->id,
                    'name' => $this->antrian->user->name,
                    'role' => $this->antrian->user->role,
                ]
            ],
            'action' => $this->action,
            'timestamp' => $this->timestamp,
            'message' => $this->getActionMessage()
        ];
    }

    /**
     * The event's broadcast name.
     */
    public function broadcastAs(): string
    {
        return 'antrian.updated';
    }

    /**
     * Get action message for notification
     */
    private function getActionMessage(): string
    {
        return match($this->action) {
            'created' => "Antrian baru {$this->antrian->nomor_antrian} telah dibuat",
            'called' => "Antrian {$this->antrian->nomor_antrian} sedang dipanggil",
            'started' => "Pemeriksaan antrian {$this->antrian->nomor_antrian} dimulai",
            'completed' => "Antrian {$this->antrian->nomor_antrian} telah selesai",
            'cancelled' => "Antrian {$this->antrian->nomor_antrian} dibatalkan",
            'updated' => "Antrian {$this->antrian->nomor_antrian} diperbarui",
            default => "Status antrian {$this->antrian->nomor_antrian} berubah"
        };
    }

    /**
     * Determine if this event should broadcast.
     */
    public function shouldBroadcast(): bool
    {
        // Only broadcast if the antrian exists and has a valid status
        return $this->antrian && 
               in_array($this->antrian->status, ['menunggu', 'dipanggil', 'sedang_diperiksa', 'selesai', 'batal']);
    }
}