<?php

namespace Database\Factories;

use App\Models\Antrian;
use App\Models\JenisPemeriksaan;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Antrian>
 */
class AntrianFactory extends Factory
{
    /**
     * The name of the factory's corresponding model.
     *
     * @var string
     */
    protected $model = Antrian::class;

    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $statuses = ['menunggu', 'dipanggil', 'sedang_diperiksa', 'selesai', 'dibatalkan'];
        
        return [
            'nomor_antrian' => $this->generateNomorAntrian(),
            'nik' => $this->faker->numerify('################'), // 16 digit NIK
            'nama' => $this->faker->name(),
            'no_hp' => $this->faker->phoneNumber(),
            'alamat' => $this->faker->address(),
            'tanggal_lahir' => $this->faker->date('Y-m-d', '-18 years'),
            'jenis_pemeriksaan_id' => JenisPemeriksaan::factory(),
            'status' => $this->faker->randomElement($statuses),
            'waktu_daftar' => $this->faker->dateTimeBetween('-1 day', 'now'),
            'waktu_panggil' => null,
            'waktu_selesai' => null,
            'user_id' => null,
            'created_at' => now(),
            'updated_at' => now(),
        ];
    }

    /**
     * Generate nomor antrian in format A001, A002, etc.
     */
    private function generateNomorAntrian(): string
    {
        $prefix = 'A';
        $number = $this->faker->numberBetween(1, 999);
        return $prefix . str_pad($number, 3, '0', STR_PAD_LEFT);
    }

    /**
     * Indicate that the antrian is waiting.
     */
    public function waiting(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => 'menunggu',
            'waktu_panggil' => null,
            'waktu_selesai' => null,
        ]);
    }

    /**
     * Indicate that the antrian is called.
     */
    public function called(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => 'dipanggil',
            'waktu_panggil' => $this->faker->dateTimeBetween('-1 hour', 'now'),
            'waktu_selesai' => null,
        ]);
    }

    /**
     * Indicate that the antrian is being examined.
     */
    public function inProgress(): static
    {
        $waktuPanggil = $this->faker->dateTimeBetween('-2 hours', '-1 hour');
        
        return $this->state(fn (array $attributes) => [
            'status' => 'sedang_diperiksa',
            'waktu_panggil' => $waktuPanggil,
            'waktu_selesai' => null,
        ]);
    }

    /**
     * Indicate that the antrian is completed.
     */
    public function completed(): static
    {
        $waktuPanggil = $this->faker->dateTimeBetween('-3 hours', '-2 hours');
        $waktuSelesai = $this->faker->dateTimeBetween($waktuPanggil, 'now');
        
        return $this->state(fn (array $attributes) => [
            'status' => 'selesai',
            'waktu_panggil' => $waktuPanggil,
            'waktu_selesai' => $waktuSelesai,
        ]);
    }

    /**
     * Indicate that the antrian is cancelled.
     */
    public function cancelled(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => 'batal',
            'waktu_panggil' => null,
            'waktu_selesai' => null,
        ]);
    }

    /**
     * Create antrian for today.
     */
    public function today(): static
    {
        return $this->state(fn (array $attributes) => [
            'waktu_daftar' => $this->faker->dateTimeBetween('today', 'now'),
        ]);
    }

    /**
     * Create antrian for yesterday.
     */
    public function yesterday(): static
    {
        return $this->state(fn (array $attributes) => [
            'waktu_daftar' => $this->faker->dateTimeBetween('yesterday', 'yesterday 23:59:59'),
        ]);
    }

    /**
     * Create antrian with specific jenis pemeriksaan.
     */
    public function withJenisPemeriksaan(JenisPemeriksaan $jenisPemeriksaan): static
    {
        return $this->state(fn (array $attributes) => [
            'jenis_pemeriksaan_id' => $jenisPemeriksaan->id,
        ]);
    }

    /**
     * Create antrian with specific nomor antrian.
     */
    public function withNomorAntrian(string $nomorAntrian): static
    {
        return $this->state(fn (array $attributes) => [
            'nomor_antrian' => $nomorAntrian,
        ]);
    }

    /**
     * Create antrian with specific name.
     */
    public function withName(string $name): static
    {
        return $this->state(fn (array $attributes) => [
            'nama' => $name,
        ]);
    }

    /**
     * Create antrian with specific phone number.
     */
    public function withPhone(string $phone): static
    {
        return $this->state(fn (array $attributes) => [
            'no_hp' => $phone,
        ]);
    }
}