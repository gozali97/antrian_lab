<?php

namespace Tests\Feature;

use App\Models\User;
use App\Models\JenisPemeriksaan;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Foundation\Testing\WithFaker;
use Tests\TestCase;
use Laravel\Sanctum\Sanctum;

class JenisPemeriksaanApiTest extends TestCase
{
    use RefreshDatabase, WithFaker;

    protected function setUp(): void
    {
        parent::setUp();
        
        $this->user = User::factory()->create([
            'role' => 'petugas'
        ]);
        
        $this->admin = User::factory()->create([
            'role' => 'admin'
        ]);
    }

    /** @test */
    public function it_can_get_all_jenis_pemeriksaan()
    {
        // Create test data
        JenisPemeriksaan::factory()->count(3)->create();

        $response = $this->getJson('/api/jenis-pemeriksaan');

        $response->assertStatus(200)
                ->assertJsonStructure([
                    'success',
                    'data' => [
                        '*' => [
                            'id',
                            'nama',
                            'deskripsi',
                            'harga',
                            'estimasi_waktu',
                            'persyaratan',
                            'aktif',
                            'created_at',
                            'updated_at'
                        ]
                    ],
                    'message'
                ]);
    }

    /** @test */
    public function it_can_get_only_active_jenis_pemeriksaan()
    {
        // Create active and inactive test data
        JenisPemeriksaan::factory()->create(['aktif' => true]);
        JenisPemeriksaan::factory()->create(['aktif' => false]);

        $response = $this->getJson('/api/jenis-pemeriksaan?aktif=1');

        $response->assertStatus(200);
        
        $data = $response->json('data');
        $this->assertCount(1, $data);
        $this->assertTrue($data[0]['aktif']);
    }

    /** @test */
    public function it_can_get_single_jenis_pemeriksaan()
    {
        $jenisPemeriksaan = JenisPemeriksaan::factory()->create();

        $response = $this->getJson("/api/jenis-pemeriksaan/{$jenisPemeriksaan->id}");

        $response->assertStatus(200)
                ->assertJsonStructure([
                    'success',
                    'data' => [
                        'id',
                        'nama',
                        'deskripsi',
                        'harga',
                        'estimasi_waktu',
                        'persyaratan',
                        'aktif',
                        'created_at',
                        'updated_at'
                    ],
                    'message'
                ]);
    }

    /** @test */
    public function it_returns_404_for_non_existent_jenis_pemeriksaan()
    {
        $response = $this->getJson('/api/jenis-pemeriksaan/999');

        $response->assertStatus(404)
                ->assertJson([
                    'success' => false,
                    'message' => 'Jenis pemeriksaan tidak ditemukan'
                ]);
    }

    /** @test */
    public function authenticated_admin_can_create_jenis_pemeriksaan()
    {
        Sanctum::actingAs($this->admin);
        
        $data = [
            'nama' => 'Tes Kolesterol',
            'deskripsi' => 'Pemeriksaan kadar kolesterol dalam darah',
            'harga' => 75000,
            'estimasi_waktu' => 45,
            'persyaratan' => 'Puasa 12 jam sebelum pemeriksaan',
            'aktif' => true
        ];

        $response = $this->postJson('/api/jenis-pemeriksaan', $data);

        $response->assertStatus(201)
                ->assertJsonStructure([
                    'success',
                    'data' => [
                        'id',
                        'nama',
                        'deskripsi',
                        'harga',
                        'estimasi_waktu',
                        'persyaratan',
                        'aktif'
                    ],
                    'message'
                ]);

        $this->assertDatabaseHas('jenis_pemeriksaan', [
            'nama' => 'Tes Kolesterol',
            'harga' => 75000
        ]);
    }

    /** @test */
    public function non_admin_cannot_create_jenis_pemeriksaan()
    {
        Sanctum::actingAs($this->user);
        
        $data = [
            'nama' => 'Tes Kolesterol',
            'deskripsi' => 'Pemeriksaan kadar kolesterol dalam darah',
            'harga' => 75000,
            'estimasi_waktu' => 45
        ];

        $response = $this->postJson('/api/jenis-pemeriksaan', $data);

        $response->assertStatus(403);
    }

    /** @test */
    public function unauthenticated_user_cannot_create_jenis_pemeriksaan()
    {
        $data = [
            'nama' => 'Tes Kolesterol',
            'deskripsi' => 'Pemeriksaan kadar kolesterol dalam darah',
            'harga' => 75000,
            'estimasi_waktu' => 45
        ];

        $response = $this->postJson('/api/jenis-pemeriksaan', $data);

        $response->assertStatus(401);
    }

    /** @test */
    public function it_validates_required_fields_when_creating_jenis_pemeriksaan()
    {
        Sanctum::actingAs($this->admin);
        
        $response = $this->postJson('/api/jenis-pemeriksaan', []);

        $response->assertStatus(422)
                ->assertJsonValidationErrors([
                    'nama',
                    'harga',
                    'estimasi_waktu'
                ]);
    }

    /** @test */
    public function it_validates_unique_nama_when_creating_jenis_pemeriksaan()
    {
        Sanctum::actingAs($this->admin);
        
        JenisPemeriksaan::factory()->create(['nama' => 'Darah Lengkap']);
        
        $data = [
            'nama' => 'Darah Lengkap',
            'harga' => 50000,
            'estimasi_waktu' => 30
        ];

        $response = $this->postJson('/api/jenis-pemeriksaan', $data);

        $response->assertStatus(422)
                ->assertJsonValidationErrors(['nama']);
    }

    /** @test */
    public function authenticated_admin_can_update_jenis_pemeriksaan()
    {
        Sanctum::actingAs($this->admin);
        
        $jenisPemeriksaan = JenisPemeriksaan::factory()->create([
            'nama' => 'Darah Lengkap',
            'harga' => 50000
        ]);
        
        $updateData = [
            'nama' => 'Darah Lengkap Updated',
            'harga' => 60000,
            'estimasi_waktu' => 35
        ];

        $response = $this->putJson("/api/jenis-pemeriksaan/{$jenisPemeriksaan->id}", $updateData);

        $response->assertStatus(200)
                ->assertJsonStructure([
                    'success',
                    'data' => [
                        'id',
                        'nama',
                        'harga',
                        'estimasi_waktu'
                    ],
                    'message'
                ]);

        $this->assertDatabaseHas('jenis_pemeriksaan', [
            'id' => $jenisPemeriksaan->id,
            'nama' => 'Darah Lengkap Updated',
            'harga' => 60000
        ]);
    }

    /** @test */
    public function non_admin_cannot_update_jenis_pemeriksaan()
    {
        Sanctum::actingAs($this->user);
        
        $jenisPemeriksaan = JenisPemeriksaan::factory()->create();
        
        $updateData = [
            'nama' => 'Updated Name',
            'harga' => 60000
        ];

        $response = $this->putJson("/api/jenis-pemeriksaan/{$jenisPemeriksaan->id}", $updateData);

        $response->assertStatus(403);
    }

    /** @test */
    public function authenticated_admin_can_delete_jenis_pemeriksaan()
    {
        Sanctum::actingAs($this->admin);
        
        $jenisPemeriksaan = JenisPemeriksaan::factory()->create();

        $response = $this->deleteJson("/api/jenis-pemeriksaan/{$jenisPemeriksaan->id}");

        $response->assertStatus(200)
                ->assertJson([
                    'success' => true,
                    'message' => 'Jenis pemeriksaan berhasil dihapus'
                ]);

        $this->assertDatabaseMissing('jenis_pemeriksaan', [
            'id' => $jenisPemeriksaan->id
        ]);
    }

    /** @test */
    public function non_admin_cannot_delete_jenis_pemeriksaan()
    {
        Sanctum::actingAs($this->user);
        
        $jenisPemeriksaan = JenisPemeriksaan::factory()->create();

        $response = $this->deleteJson("/api/jenis-pemeriksaan/{$jenisPemeriksaan->id}");

        $response->assertStatus(403);
    }

    /** @test */
    public function it_can_search_jenis_pemeriksaan_by_name()
    {
        JenisPemeriksaan::factory()->create(['nama' => 'Darah Lengkap']);
        JenisPemeriksaan::factory()->create(['nama' => 'Urine Lengkap']);
        JenisPemeriksaan::factory()->create(['nama' => 'Kolesterol']);

        $response = $this->getJson('/api/jenis-pemeriksaan?search=Darah');

        $response->assertStatus(200);
        
        $data = $response->json('data');
        $this->assertCount(1, $data);
        $this->assertEquals('Darah Lengkap', $data[0]['nama']);
    }

    /** @test */
    public function it_can_filter_jenis_pemeriksaan_by_price_range()
    {
        JenisPemeriksaan::factory()->create(['harga' => 25000]);
        JenisPemeriksaan::factory()->create(['harga' => 50000]);
        JenisPemeriksaan::factory()->create(['harga' => 75000]);
        JenisPemeriksaan::factory()->create(['harga' => 100000]);

        $response = $this->getJson('/api/jenis-pemeriksaan?harga_min=40000&harga_max=80000');

        $response->assertStatus(200);
        
        $data = $response->json('data');
        $this->assertCount(2, $data);
        
        foreach ($data as $item) {
            $this->assertGreaterThanOrEqual(40000, $item['harga']);
            $this->assertLessThanOrEqual(80000, $item['harga']);
        }
    }
}