<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Concerns\GerePhoto;
use App\Http\Requests\PrestataireRequest;
use App\Http\Resources\PrestataireResource;
use App\Models\Prestataire;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

// Routes protégées : rôle admin uniquement
class PrestataireController extends Controller
{
    use GerePhoto;

    private const CHAMPS = ['nom', 'service', 'telephone', 'tarif', 'description', 'inclus', 'specialites', 'options'];

    public function store(PrestataireRequest $request): JsonResponse
    {
        $d = $request->safe()->only(self::CHAMPS);
        $acces = $request->safe()->only(['email', 'motDePasse']);

        $prestataire = DB::transaction(function () use ($d, $acces, $request) {
            $userId = null;
            if (!empty($acces['email'])) {
                $userId = $this->creerCompte($d['nom'], $d['telephone'], $acces)->id;
            }

            return Prestataire::create($d + $this->colonnePhoto($request, 'prestataires') + ['user_id' => $userId]);
        });

        return response()->json((new PrestataireResource($prestataire->load('user')))->resolve(), 201);
    }

    // Modification (POST + _method=PUT côté navigateur, nécessaire pour l'envoi de fichiers)
    public function update(PrestataireRequest $request, Prestataire $prestataire): JsonResponse
    {
        $d = $request->safe()->only(self::CHAMPS);
        $acces = $request->safe()->only(['email', 'motDePasse']);

        DB::transaction(function () use ($d, $acces, $request, $prestataire) {
            $prestataire->update($d + $this->colonnePhoto($request, 'prestataires', $prestataire->photo));

            if (!empty($acces['email'])) {
                if ($prestataire->user) {
                    $prestataire->user->name = $d['nom'];
                    $prestataire->user->email = $acces['email'];
                    if (!empty($acces['motDePasse'])) {
                        $prestataire->user->password = Hash::make($acces['motDePasse']);
                    }
                    $prestataire->user->save();
                } else {
                    $prestataire->update(['user_id' => $this->creerCompte($d['nom'], $d['telephone'], $acces)->id]);
                }
            }
        });

        return response()->json((new PrestataireResource($prestataire->fresh('user')))->resolve());
    }

    public function destroy(Prestataire $prestataire): JsonResponse
    {
        DB::transaction(function () use ($prestataire) {
            $compte = $prestataire->user;
            $this->supprimerPhoto($prestataire->photo);
            $prestataire->delete(); // les liaisons event_prestataire sont supprimées en cascade
            if ($compte) {
                $compte->tokens()->delete();
                $compte->delete();
            }
        });

        return response()->json(['message' => 'Prestataire supprimé.']);
    }

    private function creerCompte(string $nom, string $telephone, array $acces): User
    {
        $user = new User([
            'name' => $nom,
            'email' => $acces['email'],
            'telephone' => $telephone,
            'password' => Hash::make($acces['motDePasse']),
        ]);
        $user->role = User::ROLE_PRESTATAIRE;
        $user->save();

        return $user;
    }
}
