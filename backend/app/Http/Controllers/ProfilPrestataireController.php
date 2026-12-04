<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Concerns\GerePhoto;
use App\Http\Requests\ProfilPrestataireRequest;
use App\Http\Resources\PrestataireResource;
use App\Http\Resources\UserResource;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

// « Mon profil » : le profil modifié est TOUJOURS celui de l'utilisateur authentifié (aucun identifiant reçu du client).
// Le tarif et le service restent gérés par l'administration (ils pilotent les budgets des événements).
class ProfilPrestataireController extends Controller
{
    use GerePhoto;

    public function update(ProfilPrestataireRequest $request): JsonResponse
    {
        $user = $request->user();
        $profil = $user->prestataire;
        abort_unless($profil, 403, "Aucun profil prestataire n'est associé à ce compte.");

        $d = $request->validated();

        DB::transaction(function () use ($d, $request, $user, $profil) {
            $user->name = $d['nomComplet'];
            $user->email = $d['email'];
            $user->telephone = $d['telephone'];
            $user->save();

            $profil->update([
                'nom' => $d['entreprise'],
                'telephone' => $d['telephone'],
                'description' => $d['description'] ?? null,
                'inclus' => $d['inclus'] ?? null,
                'specialites' => $d['specialites'] ?? null,
                'options' => $d['options'] ?? null,
            ] + $this->colonnePhoto($request, 'prestataires', $profil->photo));
        });

        return response()->json([
            'utilisateur' => (new UserResource($user->fresh()))->resolve(),
            'prestataire' => (new PrestataireResource($profil->fresh('user')))->resolve(),
        ]);
    }
}
