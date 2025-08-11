<?php

namespace Tests\Feature;

use App\Models\User;
use App\Models\Antrian;
use App\Models\JenisPemeriksaan;
use App\Events\AntrianUpdated;
use App\Events\AntrianCreated;
use App\Events\AntrianCalled;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Foundation\Testing\WithFaker;
use Illuminate\Support\Facades\Event;
use Tests\TestCase;
use Laravel\Sanctum\Sanctum;

class WebSocketTest extends TestCase
{
    use RefreshDatabase, WithFaker;

    protected function setUp(): void
    {
        parent::setUp();
        
        $this->jenisPemeriksaan = JenisPemeriksaan::factory()->create([
            'nama' => 'Darah Lengkap',
            'harga' => 50000,
            'estimasi_waktu' => 30
        ]);
        
        $this->user = User::factory()->create([
            'role' => 'petugas'
        ]);
    }

    /** @test */
    public function it_broadcasts_antrian_created_event_when_new_antrian_is_created()
    {
        Event::fake();
        Sanctum::actingAs($this->user);
        
        $antrianData = [
            'nik' => '1234567890123456',
            'nama' => $this->faker->name,
            'no_hp' => '081234567890',
            'alamat' => $this->faker->address,
            'tanggal_lahir' => $this->faker->date(),
            'jenis_kelamin' => 'L',
            'jenis_pemeriksaan_id' => $this->jenisPemeriksaan->id
        ];

        $response = $this->postJson('/api/v1/antrian', $antrianData);

        $response->assertStatus(201);
        
        Event::assertDispatched(AntrianCreated::class, function ($event) use ($antrianData) {
            return $event->antrian->nama === $antrianData['nama'] &&
                   $event->antrian->status === 'menunggu';
        });
    }

    /** @test */
    public function it_broadcasts_antrian_called_event_when_antrian_is_called()
    {
        Event::fake();
        Sanctum::actingAs($this->user);
        
        $antrian = Antrian::factory()->create([
            'jenis_pemeriksaan_id' => $this->jenisPemeriksaan->id,
            'status' => 'menunggu'
        ]);

        $response = $this->postJson("/api/v1/antrian/{$antrian->id}/panggil", [
            'petugas_id' => $this->user->id,
            'counter' => '1'
        ]);

        $response->assertStatus(200);
        
        Event::assertDispatched(AntrianCalled::class, function ($event) use ($antrian) {
            return $event->antrian->id === $antrian->id &&
                   $event->antrian->status === 'dipanggil' &&
                   $event->counter === '1';
        });
    }

    /** @test */
    public function it_broadcasts_antrian_updated_event_when_status_changes()
    {
        Event::fake();
        Sanctum::actingAs($this->user);
        
        $antrian = Antrian::factory()->create([
            'jenis_pemeriksaan_id' => $this->jenisPemeriksaan->id,
            'status' => 'dipanggil'
        ]);

        $response = $this->postJson("/api/v1/antrian/{$antrian->id}/mulai-layanan", [
            'petugas_id' => $this->user->id
        ]);

        $response->assertStatus(200);
        
        Event::assertDispatched(AntrianUpdated::class, function ($event) use ($antrian) {
            return $event->antrian->id === $antrian->id &&
                   $event->antrian->status === 'sedang_diperiksa';
        });
    }

    /** @test */
    public function it_broadcasts_antrian_updated_event_when_service_is_completed()
    {
        Event::fake();
        Sanctum::actingAs($this->user);
        
        $antrian = Antrian::factory()->create([
            'jenis_pemeriksaan_id' => $this->jenisPemeriksaan->id,
            'status' => 'sedang_diperiksa'
        ]);

        $hasilData = [
            'hasil_pemeriksaan' => 'Normal',
            'catatan' => 'Hasil pemeriksaan dalam batas normal'
        ];

        $response = $this->postJson("/api/v1/antrian/{$antrian->id}/selesai-layanan", $hasilData);

        $response->assertStatus(200);
        
        Event::assertDispatched(AntrianUpdated::class, function ($event) use ($antrian) {
            return $event->antrian->id === $antrian->id &&
                   $event->antrian->status === 'selesai';
        });
    }

    /** @test */
    public function websocket_channel_authorization_works_for_authenticated_users()
    {
        Sanctum::actingAs($this->user);
        
        $response = $this->postJson('/broadcasting/auth', [
            'channel_name' => 'antrian-updates',
            'socket_id' => '123.456'
        ]);

        $response->assertStatus(200);
    }

    /** @test */
    public function websocket_channel_authorization_fails_for_unauthenticated_users()
    {
        $response = $this->postJson('/broadcasting/auth', [
            'channel_name' => 'antrian-updates',
            'socket_id' => '123.456'
        ]);

        $response->assertStatus(401);
    }

    /** @test */
    public function it_sends_correct_data_structure_in_antrian_created_event()
    {
        Event::fake();
        Sanctum::actingAs($this->user);
        
        $antrianData = [
            'nik' => '1234567890123456',
            'nama' => 'John Doe',
            'no_hp' => '081234567890',
            'alamat' => 'Jakarta',
            'tanggal_lahir' => '1990-01-01',
            'jenis_kelamin' => 'L',
            'jenis_pemeriksaan_id' => $this->jenisPemeriksaan->id
        ];

        $response = $this->postJson('/api/v1/antrian', $antrianData);
        $response->assertStatus(201);
        
        Event::assertDispatched(AntrianCreated::class, function ($event) {
            $broadcastData = $event->broadcastWith();
            
            $this->assertArrayHasKey('antrian', $broadcastData);
            $this->assertArrayHasKey('type', $broadcastData);
            $this->assertEquals('antrian_created', $broadcastData['type']);
            
            $antrian = $broadcastData['antrian'];
            $this->assertArrayHasKey('id', $antrian);
            $this->assertArrayHasKey('nomor_antrian', $antrian);
            $this->assertArrayHasKey('nama', $antrian);
            $this->assertArrayHasKey('status', $antrian);
            $this->assertArrayHasKey('jenis_pemeriksaan', $antrian);
            
            return true;
        });
    }

    /** @test */
    public function it_sends_correct_data_structure_in_antrian_called_event()
    {
        Event::fake();
        Sanctum::actingAs($this->user);
        
        $antrian = Antrian::factory()->create([
            'jenis_pemeriksaan_id' => $this->jenisPemeriksaan->id,
            'status' => 'menunggu'
        ]);

        $response = $this->postJson("/api/v1/antrian/{$antrian->id}/panggil", [
            'petugas_id' => $this->user->id,
            'counter' => 'A1'
        ]);
        $response->assertStatus(200);
        
        Event::assertDispatched(AntrianCalled::class, function ($event) {
            $broadcastData = $event->broadcastWith();
            
            $this->assertArrayHasKey('antrian', $broadcastData);
            $this->assertArrayHasKey('counter', $broadcastData);
            $this->assertArrayHasKey('petugas', $broadcastData);
            $this->assertArrayHasKey('type', $broadcastData);
            $this->assertEquals('antrian_called', $broadcastData['type']);
            
            return true;
        });
    }

    /** @test */
    public function it_sends_correct_data_structure_in_antrian_updated_event()
    {
        Event::fake();
        Sanctum::actingAs($this->user);
        
        $antrian = Antrian::factory()->create([
            'jenis_pemeriksaan_id' => $this->jenisPemeriksaan->id,
            'status' => 'dipanggil'
        ]);

        $this->postJson("/api/v1/antrian/{$antrian->id}/mulai-layanan", [
            'petugas_id' => $this->user->id
        ]);
        
        Event::assertDispatched(AntrianUpdated::class, function ($event) {
            $broadcastData = $event->broadcastWith();
            
            $this->assertArrayHasKey('antrian', $broadcastData);
            $this->assertArrayHasKey('type', $broadcastData);
            $this->assertEquals('antrian_updated', $broadcastData['type']);
            
            $antrian = $broadcastData['antrian'];
            $this->assertArrayHasKey('id', $antrian);
            $this->assertArrayHasKey('status', $antrian);
            
            return true;
        });
    }

    /** @test */
    public function it_broadcasts_to_correct_channel()
    {
        Event::fake();
        Sanctum::actingAs($this->user);
        
        $antrianData = [
            'nik' => '1234567890123457',
            'nama' => 'Test User',
            'no_hp' => '081234567890',
            'alamat' => 'Test Address',
            'tanggal_lahir' => '1990-01-01',
            'jenis_kelamin' => 'L',
            'jenis_pemeriksaan_id' => $this->jenisPemeriksaan->id
        ];

        $response = $this->postJson('/api/v1/antrian', $antrianData);
        $response->assertStatus(201);
        
        Event::assertDispatched(AntrianCreated::class, function ($event) {
            $channels = $event->broadcastOn();
            
            $this->assertIsArray($channels);
            $this->assertCount(1, $channels);
            $this->assertEquals('antrian-updates', $channels[0]->name);
            
            return true;
        });
    }

    /** @test */
    public function multiple_events_can_be_broadcasted_in_sequence()
    {
        Event::fake();
        Sanctum::actingAs($this->user);
        
        // Create antrian
        $antrianData = [
            'nik' => '1234567890123458',
            'nama' => 'Test User',
            'no_hp' => '081234567890',
            'alamat' => 'Test Address',
            'tanggal_lahir' => '1990-01-01',
            'jenis_kelamin' => 'L',
            'jenis_pemeriksaan_id' => $this->jenisPemeriksaan->id
        ];
        
        $response = $this->postJson('/api/v1/antrian', $antrianData);
        $response->assertStatus(201);
        $antrian = $response->json('data');
        $this->assertNotNull($antrian, 'Antrian data should not be null');
        
        // Call antrian
        $this->postJson("/api/v1/antrian/{$antrian['id']}/panggil", [
            'petugas_id' => $this->user->id,
            'counter' => 'A1'
        ]);
        
        // Start service
        $this->postJson("/api/v1/antrian/{$antrian['id']}/mulai-layanan", [
            'petugas_id' => $this->user->id
        ]);
        
        Event::assertDispatched(AntrianCreated::class);
        Event::assertDispatched(AntrianCalled::class);
        Event::assertDispatched(AntrianUpdated::class);
    }
}