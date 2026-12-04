<?php

namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\JsonResource;

// Les clés sont en camelCase : elles correspondent exactement aux classes du frontend React.
class EventResource extends JsonResource
{
    public function toArray($request): array
    {
        $e = $this->resource;

        return [
            'id' => $e->id,
            'titre' => $e->titre,
            'type' => $e->type,
            'date' => $e->date->format('Y-m-d'),
            'statut' => $e->statut,
            'nbInvites' => $e->nb_invites,
            'budgetPrevu' => $e->budget_prevu,
            'budgetDepense' => $e->coutTotal(),
            'salleId' => $e->salle_id,
            'prestataireIds' => $e->prestataires->pluck('id')->values(),
            'prestatairesConfirmes' => $e->prestataires
                ->filter(fn ($p) => (bool) $p->pivot->confirme)
                ->pluck('id')
                ->values(),
            'organisateurId' => $e->organisateur_id,
            'organisateurNom' => $e->organisateur ? $e->organisateur->name : null,
        ];
    }
}
