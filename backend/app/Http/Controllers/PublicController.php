<?php

namespace App\Http\Controllers;

use App\Models\Event;
use App\Models\Prestataire;
use App\Models\Salle;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Str;

// Données publiques de la vitrine (landing page) : catalogue + compteurs, sans aucune donnée personnelle
class PublicController extends Controller
{
    public function apercu(): JsonResponse
    {
        return response()->json([
            'salles' => Salle::orderBy('nom')->get()->map(fn ($s) => [
                'id' => $s->id, 'nom' => $s->nom, 'capacite' => $s->capacite, 'adresse' => $s->adresse, 'tarif' => $s->tarif,
                'photoUrl' => $s->photo ? asset('storage/' . $s->photo) : null,
            ])->values(),
            'prestataires' => Prestataire::orderBy('nom')->limit(9)->get()->map(fn ($p) => [
                'id' => $p->id, 'nom' => $p->nom, 'service' => $p->service, 'tarif' => $p->tarif,
                'description' => $p->description ? Str::limit($p->description, 110) : null,
                'photoUrl' => $p->photo ? asset('storage/' . $p->photo) : null,
            ])->values(),
            'statistiques' => [
                'organisateurs' => User::where('role', User::ROLE_ORGANISATEUR)->count(),
                'prestataires' => Prestataire::count(),
                'salles' => Salle::count(),
                'evenements' => Event::count(),
            ],
        ]);
    }
}
