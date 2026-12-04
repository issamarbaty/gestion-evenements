<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Salle extends Model
{
    protected $fillable = ['nom', 'capacite', 'adresse', 'tarif', 'photo'];

    protected $casts = ['capacite' => 'integer', 'tarif' => 'integer'];

    public function events(): HasMany
    {
        return $this->hasMany(Event::class);
    }

    // + verifierDisponibilite() du diagramme de classe
    public function estDisponible(string $date, ?int $ignoreEventId = null): bool
    {
        return !$this->events()
            ->whereDate('date', $date)
            ->where('statut', '!=', 'Annulé')
            ->when($ignoreEventId, fn ($q) => $q->where('id', '!=', $ignoreEventId))
            ->exists();
    }
}
