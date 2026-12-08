<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Event extends Model
{
    public const STATUTS = ['Planifié', 'En cours', 'Terminé', 'Annulé'];

    protected $fillable = [
        'organisateur_id', 'salle_id', 'titre', 'type', 'date', 'statut', 'nb_invites', 'budget_prevu',
    ];

    protected $casts = [
        'date' => 'date:Y-m-d',
        'nb_invites' => 'integer',
        'budget_prevu' => 'integer',
    ];

    public function organisateur(): BelongsTo
    {
        return $this->belongsTo(User::class, 'organisateur_id');
    }

    public function salle(): BelongsTo
    {
        return $this->belongsTo(Salle::class);
    }

    public function prestataires(): BelongsToMany
    {
        return $this->belongsToMany(Prestataire::class, 'event_prestataire')
            ->withPivot('confirme')
            ->withTimestamps();
    }

    public function invites(): HasMany
    {
        return $this->hasMany(Invite::class);
    }

    // budgetDepense du diagramme : calculé (salle + prestataires), jamais désynchronisé
    public function coutTotal(): int
    {
        $salle = $this->salle ? $this->salle->tarif : 0;

        return (int) ($salle + $this->prestataires->sum('tarif'));
    }

    // Conditions pour passer à « Terminé » : tous les prestataires associés ont confirmé
    // ET au moins un invité a confirmé sa présence. Retourne la liste des conditions non remplies.
    public function blocagesTerminaison(): array
    {
        $blocages = [];

        $total = $this->prestataires()->count();
        $confirmes = $this->prestataires()->wherePivot('confirme', true)->count();
        if ($confirmes < $total) {
            $manque = $total - $confirmes;
            $blocages[] = "{$manque} prestataire(s) n'ont pas encore confirmé leur participation";
        }

        if (!$this->invites()->where('statut_rsvp', Invite::PRESENT)->exists()) {
            $blocages[] = "aucun invité n'a confirmé sa présence";
        }

        return $blocages;
    }

    // + calculerReste() du diagramme
    public function calculerReste(): int
    {
        return $this->budget_prevu - $this->coutTotal();
    }
}
