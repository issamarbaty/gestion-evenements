<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Prestataire extends Model
{
    public const SERVICES = [
        'Traiteur', 'DJ / Musique', 'Décoration', 'Photographe', 'Sonorisation', 'Sécurité', 'Autre',
    ];

    protected $fillable = [
        'user_id', 'nom', 'service', 'telephone', 'tarif', 'photo', 'description', 'inclus', 'specialites', 'options',
    ];

    protected $casts = ['tarif' => 'integer'];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function events(): BelongsToMany
    {
        return $this->belongsToMany(Event::class, 'event_prestataire')
            ->withPivot('confirme')
            ->withTimestamps();
    }
}
