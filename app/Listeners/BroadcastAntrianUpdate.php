<?php

namespace App\Listeners;

use App\Events\AntrianUpdated;
use App\Services\AntrianService;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Cache;

class BroadcastAntrianUpdate implements ShouldQueue
{
    use InteractsWithQueue;

    protected $antrianService;

    /**
     * Create the event listener.
     */
    public function __construct(AntrianService $antrianService)
    {
        $this->antrianService = $antrianService;
    }

    /**
     * Handle the event.
     */
    public function handle(AntrianUpdated $event): void
    {
        try {
            // Log the event for debugging
            Log::info('AntrianUpdated event handled', [
                'antrian_id' => $event->antrian->id,
                'nomor_antrian' => $event->antrian->nomor_antrian,
                'action' => $event->action,
                'status' => $event->antrian->status,
                'timestamp' => $event->timestamp
            ]);

            // Update cache for real-time statistics
            $this->updateStatisticsCache($event);

            // Update queue position cache
            $this->updateQueuePositionCache($event);

            // Send notifications based on action
            $this->handleNotifications($event);

            // Update estimated waiting times
            $this->updateEstimatedTimes($event);

        } catch (\Exception $e) {
            Log::error('Error handling AntrianUpdated event', [
                'antrian_id' => $event->antrian->id,
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);

            // Re-throw the exception to trigger retry mechanism
            throw $e;
        }
    }

    /**
     * Update statistics cache for real-time dashboard
     */
    private function updateStatisticsCache(AntrianUpdated $event): void
    {
        $cacheKey = 'antrian_statistics_' . now()->format('Y-m-d');
        
        // Get fresh statistics
        $statistics = $this->antrianService->getTodayStatistics();
        
        // Cache for 5 minutes
        Cache::put($cacheKey, $statistics, 300);
        
        // Also cache queue by jenis pemeriksaan
        $queueData = $this->antrianService->getQueueByJenisPemeriksaan(
            $event->antrian->jenis_pemeriksaan_id
        );
        
        $queueCacheKey = 'queue_jenis_' . $event->antrian->jenis_pemeriksaan_id;
        Cache::put($queueCacheKey, $queueData, 300);
    }

    /**
     * Update queue position cache for waiting patients
     */
    private function updateQueuePositionCache(AntrianUpdated $event): void
    {
        // Only update positions for relevant status changes
        if (in_array($event->action, ['created', 'called', 'started', 'completed', 'cancelled'])) {
            $jenisPemeriksaanId = $event->antrian->jenis_pemeriksaan_id;
            
            // Get all waiting antrian for this jenis pemeriksaan
            $waitingAntrian = \App\Models\Antrian::where('jenis_pemeriksaan_id', $jenisPemeriksaanId)
                ->where('status', 'menunggu')
                ->orderBy('prioritas', 'desc')
                ->orderBy('waktu_daftar', 'asc')
                ->get();
            
            // Update position cache for each waiting antrian
            foreach ($waitingAntrian as $index => $antrian) {
                $position = $index + 1;
                $estimatedTime = $this->antrianService->calculateEstimatedTime($jenisPemeriksaanId);
                
                Cache::put(
                    'antrian_position_' . $antrian->id,
                    [
                        'position' => $position,
                        'estimated_time' => $estimatedTime
                    ],
                    600 // 10 minutes
                );
            }
        }
    }

    /**
     * Handle notifications based on action type
     */
    private function handleNotifications(AntrianUpdated $event): void
    {
        switch ($event->action) {
            case 'created':
                $this->handleNewAntrianNotification($event);
                break;
                
            case 'called':
                $this->handleCalledNotification($event);
                break;
                
            case 'started':
                $this->handleStartedNotification($event);
                break;
                
            case 'completed':
                $this->handleCompletedNotification($event);
                break;
                
            case 'cancelled':
                $this->handleCancelledNotification($event);
                break;
        }
    }

    /**
     * Handle new antrian notification
     */
    private function handleNewAntrianNotification(AntrianUpdated $event): void
    {
        // Log new registration
        Log::info('New antrian registered', [
            'nomor_antrian' => $event->antrian->nomor_antrian,
            'nama' => $event->antrian->nama,
            'jenis_pemeriksaan' => $event->antrian->jenisPemeriksaan->nama
        ]);
        
        // Here you could add email/SMS notifications if needed
        // $this->sendWelcomeNotification($event->antrian);
    }

    /**
     * Handle called notification
     */
    private function handleCalledNotification(AntrianUpdated $event): void
    {
        // Log patient call
        Log::info('Patient called', [
            'nomor_antrian' => $event->antrian->nomor_antrian,
            'nama' => $event->antrian->nama
        ]);
        
        // Here you could integrate with voice calling system
        // $this->triggerVoiceCall($event->antrian);
    }

    /**
     * Handle examination started notification
     */
    private function handleStartedNotification(AntrianUpdated $event): void
    {
        Log::info('Examination started', [
            'nomor_antrian' => $event->antrian->nomor_antrian,
            'waktu_mulai' => $event->antrian->waktu_mulai
        ]);
    }

    /**
     * Handle examination completed notification
     */
    private function handleCompletedNotification(AntrianUpdated $event): void
    {
        Log::info('Examination completed', [
            'nomor_antrian' => $event->antrian->nomor_antrian,
            'waktu_selesai' => $event->antrian->waktu_selesai
        ]);
        
        // Here you could send completion notification
        // $this->sendCompletionNotification($event->antrian);
    }

    /**
     * Handle cancelled notification
     */
    private function handleCancelledNotification(AntrianUpdated $event): void
    {
        Log::info('Antrian cancelled', [
            'nomor_antrian' => $event->antrian->nomor_antrian,
            'nama' => $event->antrian->nama
        ]);
    }

    /**
     * Update estimated times for all waiting patients
     */
    private function updateEstimatedTimes(AntrianUpdated $event): void
    {
        // Only recalculate if the action affects queue timing
        if (in_array($event->action, ['called', 'started', 'completed', 'cancelled'])) {
            $jenisPemeriksaanId = $event->antrian->jenis_pemeriksaan_id;
            
            // Clear cache to force recalculation
            Cache::forget('estimated_times_' . $jenisPemeriksaanId);
            
            // Recalculate and cache new estimated times
            $estimatedTimes = $this->antrianService->calculateEstimatedTime($jenisPemeriksaanId);
            Cache::put('estimated_times_' . $jenisPemeriksaanId, $estimatedTimes, 300);
        }
    }

    /**
     * Handle failed job
     */
    public function failed(AntrianUpdated $event, \Throwable $exception): void
    {
        Log::error('BroadcastAntrianUpdate listener failed', [
            'antrian_id' => $event->antrian->id,
            'action' => $event->action,
            'error' => $exception->getMessage(),
            'trace' => $exception->getTraceAsString()
        ]);
    }
}