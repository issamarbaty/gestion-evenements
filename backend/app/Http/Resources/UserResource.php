<?php

namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\JsonResource;

class UserResource extends JsonResource
{
    public function toArray($request): array
    {
        return [
            'id' => $this->id,
            'nom' => $this->name,
            'email' => $this->email,
            'telephone' => $this->telephone,
            'role' => $this->role,
            'photoUrl' => $this->role === 'organisateur' && $this->photo ? asset('storage/' . $this->photo) : null,
            'nbEvenements' => $this->whenCounted('events'),
        ];
    }
}
