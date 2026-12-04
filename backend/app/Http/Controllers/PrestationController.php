<?php

namespace App\Http\Controllers;

use App\Http\Resources\EventResource;
use App\Models\Event;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

// Cas d'utilisation « Confirmer sa prestation » (acteur Prestataire)
class PrestationController extends Controller
{
    public function confirmer(Request $request, Event $event): JsonResponse
    {
        $profil = $request->user()->prestataire;
        abort_unless($profil, 403, "Aucun profil prestataire n'est associé à ce compte.");

        $engage = $event->prestataires()->where('prestataires.id', $profil->id)->exists();
        abort_unless($engage, 403, "Vous n'êtes pas engagé sur cet événement.");

        if ($event->statut === 'Annulé') {
            throw ValidationException::withMessages(['statut' => ['Cet événement est annulé.']]);
        }

        $event->prestataires()->updateExistingPivot($profil->id, ['confirme' => true]);

        return response()->json((new EventResource($event->fresh(['organisateur', 'salle', 'prestataires'])))->resolve());
    }
}
