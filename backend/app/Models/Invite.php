<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Invite extends Model
{
    public const NON_ENVOYEE = 'Non envoyée';
    public const EN_ATTENTE = 'En attente';
    public const PRESENT = 'Présent';
    public const REPONSES = ['Présent', 'Absent'];

    protected $fillable = ['event_id', 'nom', 'email', 'statut_rsvp'];

    public function event(): BelongsTo
    {
        return $this->belongsTo(Event::class);
    }

    public function estEnvoyee(): bool
    {
        return $this->statut_rsvp !== self::NON_ENVOYEE;
    }
}
