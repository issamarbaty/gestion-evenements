<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Event;
use App\Models\Invite;
use App\Models\Prestataire;
use App\Models\Salle;
use App\Models\User;
use Illuminate\Http\JsonResponse;

// Statistiques générales de la plateforme (admin uniquement)
class StatistiquesController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json(self::calculer());
    }

    public static function calculer(): array
    {
        $events = Event::with(['salle', 'prestataires'])->get();
        $actifs = $events->where('statut', '!=', 'Annulé');

        $parStatut = [];
        foreach (Event::STATUTS as $statut) {
            $parStatut[$statut] = $events->where('statut', $statut)->count();
        }

        return [
            'organisateurs' => User::where('role', User::ROLE_ORGANISATEUR)->count(),
            'prestataires' => Prestataire::count(),
            'salles' => Salle::count(),
            'evenements' => $events->count(),
            'parStatut' => $parStatut,
            'budgetPrevu' => (int) $actifs->sum('budget_prevu'),
            'budgetDepense' => (int) $actifs->sum(fn ($e) => $e->coutTotal()),
            'invites' => Invite::count(),
            'presents' => Invite::where('statut_rsvp', 'Présent')->count(),
        ];
    }
}
