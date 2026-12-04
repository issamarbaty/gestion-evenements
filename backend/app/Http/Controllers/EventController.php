<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Concerns\AutoriseEvenement;
use App\Http\Requests\EventRequest;
use App\Http\Resources\EventResource;
use App\Models\Event;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class EventController extends Controller
{
    use AutoriseEvenement;

    private const RELATIONS = ['organisateur', 'salle', 'prestataires'];

    // Admin : tous les événements, filtrables par ?organisateurId=  |  Organisateur : les siens
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        $query = Event::with(self::RELATIONS)->orderBy('date');

        if ($user->isAdmin()) {
            if ($request->filled('organisateurId')) {
                $query->where('organisateur_id', (int) $request->query('organisateurId'));
            }
        } else {
            $query->where('organisateur_id', $user->id);
        }

        return response()->json(EventResource::collection($query->get())->resolve());
    }

    public function store(EventRequest $request): JsonResponse
    {
        $d = $request->validated();
        $user = $request->user();

        $event = DB::transaction(function () use ($d, $user) {
            $event = Event::create([
                'organisateur_id' => $user->isAdmin() ? $d['organisateurId'] : $user->id,
                'salle_id' => $d['salleId'],
                'titre' => $d['titre'],
                'type' => $d['type'],
                'date' => $d['date'],
                'statut' => $d['statut'] ?? 'Planifié',
                'nb_invites' => $d['nbInvites'],
                'budget_prevu' => $d['budgetPrevu'],
            ]);
            $event->prestataires()->sync($d['prestataireIds'] ?? []);

            return $event;
        });

        return response()->json((new EventResource($event->load(self::RELATIONS)))->resolve(), 201);
    }

    public function update(EventRequest $request, Event $event): JsonResponse
    {
        $d = $request->validated();
        $user = $request->user();

        DB::transaction(function () use ($d, $event, $user) {
            $event->update([
                'organisateur_id' => $user->isAdmin() && !empty($d['organisateurId'])
                    ? $d['organisateurId']
                    : $event->organisateur_id,
                'salle_id' => $d['salleId'],
                'titre' => $d['titre'],
                'type' => $d['type'],
                'date' => $d['date'],
                'statut' => $d['statut'] ?? $event->statut,
                'nb_invites' => $d['nbInvites'],
                'budget_prevu' => $d['budgetPrevu'],
            ]);
            // sync garde la confirmation des prestataires déjà engagés
            $event->prestataires()->sync($d['prestataireIds'] ?? []);
        });

        return response()->json((new EventResource($event->fresh(self::RELATIONS)))->resolve());
    }

    // Démarrer / Terminer / Annuler
    public function changerStatut(Request $request, Event $event): JsonResponse
    {
        $this->autoriserEvenement($request, $event);
        $d = $request->validate(['statut' => ['required', Rule::in(Event::STATUTS)]]);

        if ($d['statut'] !== 'Annulé' && !$event->salle->estDisponible($event->date->format('Y-m-d'), $event->id)) {
            return response()->json(['message' => 'Salle déjà réservée à cette date.', 'errors' => ['statut' => ['Salle déjà réservée à cette date.']]], 422);
        }
        $event->update(['statut' => $d['statut']]);

        return response()->json((new EventResource($event->fresh(self::RELATIONS)))->resolve());
    }

    public function destroy(Request $request, Event $event): JsonResponse
    {
        $this->autoriserEvenement($request, $event);
        $event->delete(); // invités et liaisons prestataires supprimés en cascade

        return response()->json(['message' => 'Événement supprimé.']);
    }
}
