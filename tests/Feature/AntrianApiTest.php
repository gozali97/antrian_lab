<?php

namespace Tests\Feature;

use App\Models\User;
use App\Models\Antrian;
use App\Models\JenisPemeriksaan;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Foundation\Testing\WithFaker;
use Tests\TestCase;
use Laravel\Sanctum\Sanctum;

class AntrianApiTest extends TestCase
{
    use RefreshDatabase, WithFaker;

    protected function setUp(): void
    {
        parent::setUp();
        
        // Create test data
        $this->jenisPemeriksaan = JenisPemeriksaan::factory()->create([
            'nama' => 'Darah Lengkap',
            'harga' => 50000,
            'estimasi_waktu' => 30
        ]);
        
        $this->user = User::factory()->create([
            'role' => 'petugas'
        ]);
        
        $this->admin = User::factory()->create([
            'role' => 'admin'
        ]);
    }

    /** @test */
    public function it_can_get_all_antrian()
    {
        // Create test antrian
        Antrian::factory()->count(3)->create([
            'jenis_pemeriksaan_id' => $this->jenisPemeriksaan->id
        ]);

        $response = $this->getJson('/api/antrian');

        $response->assertStatus(200)
                ->assertJsonStructure([
                    'success',
                    'data' => [
                        'data' => [
                            '*' => [
                                'id',
                                'nomor_antrian',
                                'nama',
                                'no_hp',
                                'alamat',
                                'tanggal_lahir',
                                'jenis_pemeriksaan_id',
                                'status',
                                'waktu_daftar',
                                'waktu_panggil',
                                'waktu_selesai',
                                'jenis_pemeriksaan'
                            ]
                        ],
                        'current_page',
                        'total'
                    ],
                    'message'
                ]);
    }

    /** @test */
    public function it_can_create_new_antrian()
    {
        $antrianData = [
            'nik' => $this->faker->numerify('################'),
            'nama' => $this->faker->name,
            'no_hp' => $this->faker->phoneNumber,
            'alamat' => $this->faker->address,
            'tanggal_lahir' => $this->faker->date(),
            'jenis_pemeriksaan_id' => $this->jenisPemeriksaan->id
        ];

        $response = $this->postJson('/api/antrian', $antrianData);

        $response->assertStatus(201)
                ->assertJsonStructure([
                    'success',
                    'data' => [
                        'id',
                        'nomor_antrian',
                        'nama',
                        'no_hp',
                        'alamat',
                        'tanggal_lahir',
                        'jenis_pemeriksaan_id',
                        'status',
                        'waktu_daftar'
                    ],
                    'message'
                ]);

        $this->assertDatabaseHas('antrian', [
            'nama' => $antrianData['nama'],
            'no_hp' => $antrianData['no_hp'],
            'status' => 'menunggu'
        ]);
    }

    /** @test */
    public function it_validates_required_fields_when_creating_antrian()
    {
        $response = $this->postJson('/api/antrian', []);

        $response->assertStatus(422)
                ->assertJsonValidationErrors([
                    'nik',
                    'nama',
                    'no_hp',
                    'alamat',
                    'tanggal_lahir',
                    'jenis_pemeriksaan_id'
                ]);
    }

    /** @test */
    public function it_can_get_single_antrian()
    {
        $antrian = Antrian::factory()->create([
            'jenis_pemeriksaan_id' => $this->jenisPemeriksaan->id
        ]);

        $response = $this->getJson("/api/antrian/{$antrian->id}");

        $response->assertStatus(200)
                ->assertJsonStructure([
                    'success',
                    'data' => [
                        'id',
                        'nomor_antrian',
                        'nama',
                        'no_hp',
                        'alamat',
                        'tanggal_lahir',
                        'jenis_pemeriksaan_id',
                        'status',
                        'waktu_daftar',
                        'jenis_pemeriksaan'
                    ],
                    'message'
                ]);
    }

    /** @test */
    public function it_returns_404_for_non_existent_antrian()
    {
        $response = $this->getJson('/api/antrian/999');

        $response->assertStatus(404)
                ->assertJson([
                    'success' => false,
                    'message' => 'Antrian tidak ditemukan'
                ]);
    }

    /** @test */
    public function authenticated_petugas_can_call_antrian()
    {
        Sanctum::actingAs($this->user);
        
        $antrian = Antrian::factory()->create([
            'jenis_pemeriksaan_id' => $this->jenisPemeriksaan->id,
            'status' => 'menunggu'
        ]);

        $response = $this->postJson("/api/antrian/{$antrian->id}/panggil", [
            'petugas_id' => $this->user->id,
            'counter' => '1'
        ]);

        $response->assertStatus(200)
                ->assertJsonStructure([
                    'success',
                    'data' => [
                        'id',
                        'nomor_antrian',
                        'status',
                        'waktu_panggil'
                    ],
                    'message'
                ]);

        $this->assertDatabaseHas('antrian', [
            'id' => $antrian->id,
            'status' => 'dipanggil'
        ]);

        $this->assertDatabaseHas('pemanggilan', [
            'antrian_id' => $antrian->id,
            'petugas_id' => $this->user->id,
            'counter' => '1'
        ]);
    }

    /** @test */
    public function unauthenticated_user_cannot_call_antrian()
    {
        $antrian = Antrian::factory()->create([
            'jenis_pemeriksaan_id' => $this->jenisPemeriksaan->id
        ]);

        $response = $this->postJson("/api/antrian/{$antrian->id}/panggil", [
            'petugas_id' => $this->user->id,
            'counter' => '1'
        ]);

        $response->assertStatus(401);
    }

    /** @test */
    public function it_cannot_call_antrian_that_is_not_waiting()
    {
        Sanctum::actingAs($this->user);
        
        $antrian = Antrian::factory()->create([
            'jenis_pemeriksaan_id' => $this->jenisPemeriksaan->id,
            'status' => 'selesai'
        ]);

        $response = $this->postJson("/api/antrian/{$antrian->id}/panggil", [
            'petugas_id' => $this->user->id,
            'counter' => '1'
        ]);

        $response->assertStatus(400)
                ->assertJson([
                    'success' => false,
                    'message' => 'Antrian tidak dapat dipanggil'
                ]);
    }

    /** @test */
    public function authenticated_petugas_can_start_service()
    {
        Sanctum::actingAs($this->user);
        
        $antrian = Antrian::factory()->create([
            'jenis_pemeriksaan_id' => $this->jenisPemeriksaan->id,
            'status' => 'dipanggil'
        ]);

        $response = $this->postJson("/api/antrian/{$antrian->id}/mulai-layanan", [
            'petugas_id' => $this->user->id
        ]);

        $response->assertStatus(200);

        $this->assertDatabaseHas('antrian', [
            'id' => $antrian->id,
            'status' => 'sedang_diperiksa'
        ]);
    }

    /** @test */
    public function authenticated_petugas_can_complete_service()
    {
        Sanctum::actingAs($this->user);
        
        $antrian = Antrian::factory()->create([
            'jenis_pemeriksaan_id' => $this->jenisPemeriksaan->id,
            'status' => 'sedang_diperiksa'
        ]);

        $hasilData = [
            'hasil_pemeriksaan' => 'Normal',
            'catatan' => 'Hasil pemeriksaan dalam batas normal',
            'file_hasil' => null
        ];

        $response = $this->postJson("/api/antrian/{$antrian->id}/selesai", $hasilData);

        $response->assertStatus(200);

        $this->assertDatabaseHas('antrian', [
            'id' => $antrian->id,
            'status' => 'selesai'
        ]);

        $this->assertDatabaseHas('hasil_lab', [
            'antrian_id' => $antrian->id,
            'hasil_pemeriksaan' => 'Normal',
            'catatan' => 'Hasil pemeriksaan dalam batas normal'
        ]);
    }

    /** @test */
    public function it_can_filter_antrian_by_status()
    {
        Antrian::factory()->create([
            'jenis_pemeriksaan_id' => $this->jenisPemeriksaan->id,
            'status' => 'menunggu'
        ]);
        
        Antrian::factory()->create([
            'jenis_pemeriksaan_id' => $this->jenisPemeriksaan->id,
            'status' => 'selesai'
        ]);

        $response = $this->getJson('/api/antrian?status=menunggu');

        $response->assertStatus(200);
        
        $data = $response->json('data.data');
        $this->assertCount(1, $data);
        $this->assertEquals('menunggu', $data[0]['status']);
    }

    /** @test */
    public function it_can_filter_antrian_by_date()
    {
        $today = now()->format('Y-m-d');
        $yesterday = now()->subDay()->format('Y-m-d');
        
        Antrian::factory()->create([
            'jenis_pemeriksaan_id' => $this->jenisPemeriksaan->id,
            'waktu_daftar' => $today . ' 08:00:00'
        ]);
        
        Antrian::factory()->create([
            'jenis_pemeriksaan_id' => $this->jenisPemeriksaan->id,
            'waktu_daftar' => $yesterday . ' 08:00:00'
        ]);

        $response = $this->getJson("/api/antrian?tanggal={$today}");

        $response->assertStatus(200);
        
        $data = $response->json('data.data');
        $this->assertCount(1, $data);
    }

    /** @test */
    public function it_can_search_antrian_by_name_or_phone()
    {
        Antrian::factory()->create([
            'jenis_pemeriksaan_id' => $this->jenisPemeriksaan->id,
            'nama' => 'John Doe',
            'no_hp' => '081234567890'
        ]);
        
        Antrian::factory()->create([
            'jenis_pemeriksaan_id' => $this->jenisPemeriksaan->id,
            'nama' => 'Jane Smith',
            'no_hp' => '081234567891'
        ]);

        // Search by name
        $response = $this->getJson('/api/antrian?search=John');
        $response->assertStatus(200);
        $data = $response->json('data.data');
        $this->assertCount(1, $data);
        $this->assertEquals('John Doe', $data[0]['nama']);

        // Search by phone
        $response = $this->getJson('/api/antrian?search=081234567891');
        $response->assertStatus(200);
        $data = $response->json('data.data');
        $this->assertCount(1, $data);
        $this->assertEquals('Jane Smith', $data[0]['nama']);
    }
}