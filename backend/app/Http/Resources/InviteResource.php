<?php

namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\JsonResource;

class InviteResource extends JsonResource
{
    public function toArray($request): array
    {
        return [
            'id' => $this->id,
            'evenementId' => $this->event_id,
            'nom' => $this->nom,
            'email' => $this->email,
            'statutRSVP' => $this->statut_rsvp,
        ];
    }
}
