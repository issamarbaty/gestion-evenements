<?php

namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\JsonResource;

class PrestataireResource extends JsonResource
{
    public function toArray($request): array
    {
        $user = $request->user();

        return [
            'id' => $this->id,
            'nom' => $this->nom,
            'service' => $this->service,
            'telephone' => $this->telephone,
            'tarif' => $this->tarif,
            'userId' => $this->user_id,
            'photoUrl' => $this->photo ? asset('storage/' . $this->photo) : null,
            'description' => $this->description,
            'inclus' => $this->inclus,
            'specialites' => $this->specialites,
            'options' => $this->options,
            // l'email du compte n'est visible que par l'administration
            'compte' => $user && $user->isAdmin() && $this->relationLoaded('user') && $this->user
                ? $this->user->email
                : null,
        ];
    }
}
