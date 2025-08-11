<?php

namespace Database\Factories;

use App\Models\JenisPemeriksaan;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\JenisPemeriksaan>
 */
class JenisPemeriksaanFactory extends Factory
{
    /**
     * The name of the factory's corresponding model.
     *
     * @var string
     */
    protected $model = JenisPemeriksaan::class;

    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $jenisTests = [
            ['nama' => 'Darah Lengkap', 'kode' => 'LAB_DARAH'],
            ['nama' => 'Urine Lengkap', 'kode' => 'LAB_URINE'],
            ['nama' => 'Kolesterol', 'kode' => 'LAB_KOLESTEROL'],
            ['nama' => 'Gula Darah', 'kode' => 'LAB_GULA'],
            ['nama' => 'Asam Urat', 'kode' => 'LAB_ASAM_URAT'],
            ['nama' => 'Fungsi Hati', 'kode' => 'LAB_HATI'],
            ['nama' => 'Fungsi Ginjal', 'kode' => 'LAB_GINJAL'],
            ['nama' => 'Thyroid', 'kode' => 'LAB_THYROID'],
            ['nama' => 'Hepatitis B', 'kode' => 'LAB_HEPATITIS'],
            ['nama' => 'HIV', 'kode' => 'LAB_HIV']
        ];

        $selectedTest = $this->faker->randomElement($jenisTests);
        $uniqueCode = $selectedTest['kode'] . '_' . $this->faker->unique()->numberBetween(1000, 9999);
        
        return [
            'kode' => $uniqueCode,
            'nama' => $selectedTest['nama'],
            'deskripsi' => $this->faker->sentence(10),
            'harga' => $this->faker->numberBetween(25000, 150000),
            'estimasi_waktu' => $this->faker->numberBetween(15, 60),
            'aktif' => $this->faker->boolean(90), // 90% chance of being active
            'created_at' => now(),
            'updated_at' => now(),
        ];
    }

    /**
     * Indicate that the jenis pemeriksaan is active.
     */
    public function active(): static
    {
        return $this->state(fn (array $attributes) => [
            'aktif' => true,
        ]);
    }

    /**
     * Indicate that the jenis pemeriksaan is inactive.
     */
    public function inactive(): static
    {
        return $this->state(fn (array $attributes) => [
            'aktif' => false,
        ]);
    }

    /**
     * Create a blood test type.
     */
    public function bloodTest(): static
    {
        return $this->state(fn (array $attributes) => [
            'kode' => 'LAB_DARAH_' . $this->faker->unique()->numberBetween(1000, 9999),
            'nama' => 'Darah Lengkap',
            'deskripsi' => 'Pemeriksaan darah lengkap meliputi hemoglobin, leukosit, trombosit',
            'harga' => 50000,
            'estimasi_waktu' => 30,
        ]);
    }

    /**
     * Create a urine test type.
     */
    public function urineTest(): static
    {
        return $this->state(fn (array $attributes) => [
            'kode' => 'LAB_URINE_' . $this->faker->unique()->numberBetween(1000, 9999),
            'nama' => 'Urine Lengkap',
            'deskripsi' => 'Pemeriksaan urine lengkap untuk mendeteksi infeksi dan gangguan ginjal',
            'harga' => 35000,
            'estimasi_waktu' => 20,
        ]);
    }

    /**
     * Create a cholesterol test type.
     */
    public function cholesterolTest(): static
    {
        return $this->state(fn (array $attributes) => [
            'kode' => 'LAB_KOLESTEROL_' . $this->faker->unique()->numberBetween(1000, 9999),
            'nama' => 'Kolesterol',
            'deskripsi' => 'Pemeriksaan kadar kolesterol total, HDL, LDL, dan trigliserida',
            'harga' => 75000,
            'estimasi_waktu' => 45,
        ]);
    }
}