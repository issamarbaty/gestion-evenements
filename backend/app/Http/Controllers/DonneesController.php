<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Admin\StatistiquesController;
use App\Http\Resources\EventResource;
use App\Http\Resources\InviteResource;
use App\Http\Resources\PrestataireResource;
use App\Http\Resources\SalleResource;
use App\Http\Resources\UserResource;
use App\Models\Event;
use App\Models\Invite;
use App\Models\Prestataire;
use App\Models\Salle;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * Charge d'un coup tout ce dont l'interface a besoin, FILTRÉ selon le rôle :
 *  - admin        : tout
 *  - organisateur : ses événements + catalogue (salles, prestataires)
 *  - prestataire  : les événements où il est engagé + son profil
 */
class DonneesController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();

        $salles = Salle::with(['events' => fn ($q) => $q->where('statut', '!=', 'Annulé')])
            ->orderBy('nom')->get();

        $events = Event::with(['organisateur', 'salle', 'prestataires'])->orderBy('date');
        $prestataires = Prestataire::with('user')->orderBy('nom');

        if ($user->role === User::ROLE_ORGANISATEUR) {
            $events->where('organisateur_id', $user->id);
        } elseif ($user->role === User::ROLE_PRESTATAIRE) {
            $profil = $user->prestataire;
            $events->whereHas('prestataires', fn ($q) => $q->where('prestataires.id', $profil ? $profil->id : 0));
            $prestataires->where('id', $profil ? $profil->id : 0);
        }

        $events = $events->get();
        $invites = $user->role === User::ROLE_PRESTATAIRE
            ? collect()
            : Invite::whereIn('event_id', $events->pluck('id'))->orderBy('id')->get();

        $data = [
            'utilisateur' => (new UserResource($user))->resolve(),
            'salles' => SalleResource::collection($salles)->resolve(),
            'prestataires' => PrestataireResource::collection($prestataires->get())->resolve(),
            'evenements' => EventResource::collection($events)->resolve(),
            'invites' => InviteResource::collection($invites)->resolve(),
            'profilPrestataireId' => $user->prestataire ? $user->prestataire->id : null,
        ];

        if ($user->isAdmin()) {
            $data['organisateurs'] = UserResource::collection(
                User::where('role', User::ROLE_ORGANISATEUR)->withCount('events')->orderBy('name')->get()
            )->resolve();
            $data['statistiques'] = StatistiquesController::calculer();
        }

        return response()->json($data);
    }
}
