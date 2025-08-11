<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class JenisPemeriksaan extends Model
{
    use HasFactory;
    /**
     * The table associated with the model.
     */
    protected $table = 'jenis_pemeriksaan';

    /**
     * The attributes that are mass assignable.
     */
    protected $fillable = [
        'kode',
        'nama',
        'deskripsi',
        'estimasi_waktu',
        'harga',
        'aktif',
    ];

    /**
     * The attributes that should be cast.
     */
    protected $casts = [
        'estimasi_waktu' => 'integer',
        'harga' => 'decimal:2',
        'aktif' => 'boolean',
    ];

    /**
     * Get the antrian for the jenis pemeriksaan.
     */
    public function antrian(): HasMany
    {
        return $this->hasMany(Antrian::class);
    }

    /**
     * Scope a query to only include active jenis pemeriksaan.
     */
    public function scopeActive($query)
    {
        return $query->where('aktif', true);
    }
}
