<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Concerns\GerePhoto;
use App\Http\Requests\SalleRequest;
use App\Http\Resources\SalleResource;
use App\Models\Salle;
use Illuminate\Http\JsonResponse;

// Routes protégées : rôle admin uniquement (la lecture passe par /donnees)
class SalleController extends Controller
{
    use GerePhoto;

    public function store(SalleRequest $request): JsonResponse
    {
        $d = $request->safe()->only(['nom', 'capacite', 'adresse', 'tarif']);
        $salle = Salle::create($d + $this->colonnePhoto($request, 'salles'));

        return response()->json((new SalleResource($salle))->resolve(), 201);
    }

    // Modification (POST + _method=PUT côté navigateur, nécessaire pour l'envoi de fichiers)
    public function update(SalleRequest $request, Salle $salle): JsonResponse
    {
        $d = $request->safe()->only(['nom', 'capacite', 'adresse', 'tarif']);
        $salle->update($d + $this->colonnePhoto($request, 'salles', $salle->photo));

        return response()->json((new SalleResource($salle->fresh()))->resolve());
    }

    public function destroy(Salle $salle): JsonResponse
    {
        $nb = $salle->events()->count();
        if ($nb > 0) {
            return response()->json(['message' => "Cette salle est utilisée par {$nb} événement(s)."], 409);
        }
        $this->supprimerPhoto($salle->photo);
        $salle->delete();

        return response()->json(['message' => 'Salle supprimée.']);
    }
}
