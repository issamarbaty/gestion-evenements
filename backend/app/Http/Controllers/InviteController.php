<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Concerns\AutoriseEvenement;
use App\Http\Requests\InviteRequest;
use App\Http\Resources\InviteResource;
use App\Models\Event;
use App\Models\Invite;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class InviteController extends Controller
{
    use AutoriseEvenement;

    public function store(InviteRequest $request, Event $event): JsonResponse
    {
        $d = $request->validated();

        if ($event->invites()->where('email', $d['email'])->exists()) {
            throw ValidationException::withMessages(['email' => ['Cet email est déjà invité à cet événement']]);
        }
        if ($event->invites()->count() >= $event->nb_invites) {
            throw ValidationException::withMessages(['nom' => ["Nombre d'invités prévu atteint ({$event->nb_invites})"]]);
        }

        $invite = $event->invites()->create([
            'nom' => $d['nom'],
            'email' => $d['email'],
            'statut_rsvp' => Invite::NON_ENVOYEE,
        ]);

        return response()->json((new InviteResource($invite))->resolve(), 201);
    }

    // + envoyerInvitation()
    public function envoyer(Request $request, Invite $invite): JsonResponse
    {
        $this->autoriserEvenement($request, $invite->event);
        if (!$invite->estEnvoyee()) {
            $invite->update(['statut_rsvp' => Invite::EN_ATTENTE]);
        }

        return response()->json((new InviteResource($invite))->resolve());
    }

    public function envoyerToutes(Request $request, Event $event): JsonResponse
    {
        $this->autoriserEvenement($request, $event);
        $event->invites()->where('statut_rsvp', Invite::NON_ENVOYEE)->update(['statut_rsvp' => Invite::EN_ATTENTE]);

        return response()->json(['message' => 'Invitations envoyées.']);
    }

    // + enregistrerReponse()
    public function repondre(Request $request, Invite $invite): JsonResponse
    {
        $this->autoriserEvenement($request, $invite->event);
        $d = $request->validate(['reponse' => ['required', Rule::in(Invite::REPONSES)]]);

        if (!$invite->estEnvoyee()) {
            throw ValidationException::withMessages(['reponse' => ["L'invitation n'a pas encore été envoyée."]]);
        }
        $invite->update(['statut_rsvp' => $d['reponse']]);

        return response()->json((new InviteResource($invite))->resolve());
    }

    public function destroy(Request $request, Invite $invite): JsonResponse
    {
        $this->autoriserEvenement($request, $invite->event);
        $invite->delete();

        return response()->json(['message' => 'Invité supprimé.']);
    }
}
