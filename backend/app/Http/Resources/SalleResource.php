<?php

namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\JsonResource;

class SalleResource extends JsonResource
{
    public function toArray($request): array
    {
        $user = $request->user();

        // dates réservées (événements non annulés) : le titre n'est visible que par
        // l'administration et par l'organisateur propriétaire de l'événement
        $reservations = $this->relationLoaded('events')
            ? $this->events->map(fn ($e) => [
                'evenementId' => $e->id,
                'date' => $e->date->format('Y-m-d'),
                'titre' => $user && ($user->isAdmin() || $e->organisateur_id === $user->id) ? $e->titre : null,
            ])->values()
            : [];

        return [
            'id' => $this->id,
            'nom' => $this->nom,
            'capacite' => $this->capacite,
            'adresse' => $this->adresse,
            'tarif' => $this->tarif,
            'photoUrl' => $this->photo ? asset('storage/' . $this->photo) : null,
            'reservations' => $reservations,
        ];
    }
}
