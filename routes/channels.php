<?php

use Illuminate\Support\Facades\Broadcast;

/*
|--------------------------------------------------------------------------
| Broadcast Channels
|--------------------------------------------------------------------------
|
| Here you may register all of the event broadcasting channels that your
| application supports. The given channel authorization callbacks are
| used to check if an authenticated user can listen to the channel.
|
*/

// Public channel - no authentication required
Broadcast::channel('antrian-updates', function () {
    return true;
});

// Private channel for specific jenis pemeriksaan
Broadcast::channel('antrian-jenis-{jenisId}', function ($user, $jenisId) {
    // Allow authenticated users to listen to any jenis pemeriksaan
    return $user !== null;
});

// Private channel for user's own antrian
Broadcast::channel('user-antrian-{userId}', function ($user, $userId) {
    // Only allow users to listen to their own antrian
    return $user && $user->id == $userId;
});

// Private channel for admin dashboard
Broadcast::channel('admin-dashboard', function ($user) {
    // Only allow admin and petugas to access admin dashboard
    return $user && in_array($user->role, ['admin', 'petugas']);
});

// Presence channel for online users
Broadcast::channel('online-users', function ($user) {
    if ($user) {
        return [
            'id' => $user->id,
            'name' => $user->name,
            'role' => $user->role
        ];
    }
    return false;
});
