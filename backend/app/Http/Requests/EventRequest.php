<?php

namespace App\Http\Requests;

use App\Models\Event;
use App\Models\Prestataire;
use App\Models\Salle;
use App\Models\User;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class EventRequest extends FormRequest
{
    public function authorize(): bool
    {
        $event = $this->route('event');
        $user = $this->user();

        if ($event instanceof Event) {
            return $user && ($user->isAdmin() || $event->organisateur_id === $user->id);
        }

        return (bool) $user;
    }

    public function rules(): array
    {
        $creation = $this->isMethod('post');
        $admin = $this->user() && $this->user()->isAdmin();

        return [
            'titre' => ['required', 'string', 'max:150'],
            'type' => ['required', 'string', 'max:60'],
            'date' => ['required', 'date_format:Y-m-d', function ($attribute, $value, $fail) {
                $event = $this->route('event');
                $ancienne = $event instanceof Event ? substr((string) $event->date, 0, 10) : null;
                if ($value !== $ancienne && $value < now('Africa/Casablanca')->toDateString()) {
                    $fail('La date ne peut pas être passée.');
                }
            }],
            'nbInvites' => ['required', 'integer', 'min:1'],
            'budgetPrevu' => ['required', 'integer', 'min:1'],
            'salleId' => ['required', 'integer', 'exists:salles,id'],
            'prestataireIds' => ['nullable', 'array'],
            'prestataireIds.*' => ['integer', 'distinct', 'exists:prestataires,id'],
            'statut' => ['nullable', Rule::in(Event::STATUTS)],
            // seul l'admin choisit l'organisateur ; pour un organisateur c'est toujours lui-même
            'organisateurId' => [
                $admin && $creation ? 'required' : 'nullable',
                'integer',
                Rule::exists('users', 'id')->where('role', User::ROLE_ORGANISATEUR),
            ],
        ];
    }

    // Règles métier : capacité, disponibilité de la salle, budget
    public function withValidator($validator): void
    {
        $validator->after(function ($v) {
            if ($v->errors()->isNotEmpty()) {
                return;
            }

            $event = $this->route('event');
            $ignore = $event instanceof Event ? $event->id : null;
            $nb = (int) $this->input('nbInvites');
            $budget = (int) $this->input('budgetPrevu');
            $salle = Salle::find((int) $this->input('salleId'));
            $statut = $this->input('statut') ?: ($event instanceof Event ? $event->statut : 'Planifié');

            // un nouvel événement démarre « Planifié » ; « Terminé » n'est possible qu'à certaines conditions
            if (!$event instanceof Event && $statut !== 'Planifié') {
                $v->errors()->add('statut', 'Un nouvel événement commence toujours au statut « Planifié ».');
            }
            if ($event instanceof Event && $statut === 'Terminé' && $event->statut !== 'Terminé') {
                $blocages = $event->blocagesTerminaison();
                if ($blocages) {
                    $v->errors()->add('statut', "Impossible de terminer l'événement : " . implode(' ; ', $blocages) . '.');
                }
            }

            if ($event instanceof Event) {
                $deja = $event->invites()->count();
                if ($nb < $deja) {
                    $v->errors()->add('nbInvites', "{$deja} invités sont déjà enregistrés");
                }
            }

            if ($nb > $salle->capacite) {
                $v->errors()->add('salleId', "Capacité insuffisante ({$salle->capacite} places)");
            } elseif ($statut !== 'Annulé' && !$salle->estDisponible($this->input('date'), $ignore)) {
                $v->errors()->add('salleId', 'Salle déjà réservée à cette date');
            } elseif ($salle->tarif > $budget) {
                $v->errors()->add('salleId', 'Cette salle dépasse votre budget');
            } else {
                $ids = $this->input('prestataireIds') ?: [];
                $total = $salle->tarif + (int) Prestataire::whereIn('id', $ids)->sum('tarif');
                if ($total > $budget) {
                    $v->errors()->add('cout', "Le coût total ({$total} DH) dépasse le budget ({$budget} DH)");
                }
            }
        });
    }
}
