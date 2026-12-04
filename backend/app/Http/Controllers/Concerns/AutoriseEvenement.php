<?php

namespace App\Http\Controllers\Concerns;

use App\Models\Event;
use Illuminate\Http\Request;

trait AutoriseEvenement
{
    // un organisateur ne touche qu'à ses événements ; l'admin voit tout
    protected function autoriserEvenement(Request $request, Event $event): void
    {
        $user = $request->user();
        abort_unless($user->isAdmin() || $event->organisateur_id === $user->id, 403, 'Cet événement ne vous appartient pas.');
    }
}
