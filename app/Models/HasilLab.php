<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class HasilLab extends Model
{
    /**
     * The table associated with the model.
     */
    protected $table = 'hasil_lab';

    /**
     * The attributes that are mass assignable.
     */
    protected $fillable = [
        'antrian_id',
        'user_id',
        'hasil_pemeriksaan',
        'catatan_dokter',
        'status',
        'tanggal_hasil',
        'file_path',
    ];

    /**
     * The attributes that should be cast.
     */
    protected $casts = [
        'hasil_pemeriksaan' => 'array',
        'tanggal_hasil' => 'datetime',
    ];

    /**
     * Get the antrian that owns the hasil lab.
     */
    public function antrian(): BelongsTo
    {
        return $this->belongsTo(Antrian::class);
    }

    /**
     * Get the user that owns the hasil lab.
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Scope a query to only include final results.
     */
    public function scopeFinal($query)
    {
        return $query->where('status', 'final');
    }

    /**
     * Scope a query by status.
     */
    public function scopeByStatus($query, $status)
    {
        return $query->where('status', $status);
    }

    /**
     * Scope a query to only include results with files.
     */
    public function scopeWithFile($query)
    {
        return $query->whereNotNull('file_path');
    }
}
