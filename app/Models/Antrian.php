<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Antrian extends Model
{
    use HasFactory;
    /**
     * The table associated with the model.
     */
    protected $table = 'antrian';

    /**
     * The attributes that are mass assignable.
     */
    protected $fillable = [
        'nomor_antrian',
        'nik',
        'nama',
        'alamat',
        'no_hp',
        'tanggal_lahir',
        'jenis_pemeriksaan_id',
        'status',
        'waktu_daftar',
        'waktu_panggil',
        'waktu_selesai',
        'user_id',
    ];

    /**
     * The attributes that should be cast.
     */
    protected $casts = [
        'tanggal_lahir' => 'date',
        'waktu_daftar' => 'datetime',
        'waktu_panggil' => 'datetime',
        'waktu_selesai' => 'datetime',
    ];

    /**
     * Get the user that owns the antrian.
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Get the jenis pemeriksaan that owns the antrian.
     */
    public function jenisPemeriksaan(): BelongsTo
    {
        return $this->belongsTo(JenisPemeriksaan::class);
    }

    /**
     * Get the pemanggilan for the antrian.
     */
    public function pemanggilan(): HasMany
    {
        return $this->hasMany(Pemanggilan::class);
    }

    /**
     * Get the hasil lab for the antrian.
     */
    public function hasilLab(): HasOne
    {
        return $this->hasOne(HasilLab::class);
    }

    /**
     * Scope a query to only include active antrian.
     */
    public function scopeActive($query)
    {
        return $query->whereIn('status', ['menunggu', 'dipanggil', 'sedang_diperiksa']);
    }

    /**
     * Scope a query to only include today's antrian.
     */
    public function scopeToday($query)
    {
        return $query->whereDate('waktu_daftar', today());
    }

    /**
     * Scope a query by status.
     */
    public function scopeByStatus($query, $status)
    {
        return $query->where('status', $status);
    }
}
