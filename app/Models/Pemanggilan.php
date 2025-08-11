<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Pemanggilan extends Model
{
    /**
     * The table associated with the model.
     */
    protected $table = 'pemanggilan';

    /**
     * The attributes that are mass assignable.
     */
    protected $fillable = [
        'antrian_id',
        'user_id',
        'jenis_panggilan',
        'waktu_panggil',
        'catatan',
        'berhasil',
    ];

    /**
     * The attributes that should be cast.
     */
    protected $casts = [
        'waktu_panggil' => 'datetime',
        'berhasil' => 'boolean',
    ];

    /**
     * Get the antrian that owns the pemanggilan.
     */
    public function antrian(): BelongsTo
    {
        return $this->belongsTo(Antrian::class);
    }

    /**
     * Get the user that owns the pemanggilan.
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Scope a query to only include successful calls.
     */
    public function scopeSuccessful($query)
    {
        return $query->where('berhasil', true);
    }

    /**
     * Scope a query by jenis panggilan.
     */
    public function scopeByJenis($query, $jenis)
    {
        return $query->where('jenis_panggilan', $jenis);
    }
}
