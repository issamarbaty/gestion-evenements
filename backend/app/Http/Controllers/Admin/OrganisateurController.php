<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\OrganisateurRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Hash;

// Gestion des comptes organisateurs (admin uniquement)
class OrganisateurController extends Controller
{
    public function store(OrganisateurRequest $request): JsonResponse
    {
        $d = $request->validated();

        $user = new User([
            'name' => $d['nom'],
            'email' => $d['email'],
            'telephone' => $d['telephone'] ?? null,
            'password' => Hash::make($d['motDePasse']),
        ]);
        $user->role = User::ROLE_ORGANISATEUR;
        $user->save();

        return response()->json((new UserResource($user->loadCount('events')))->resolve(), 201);
    }

    public function update(OrganisateurRequest $request, User $organisateur): JsonResponse
    {
        abort_unless($organisateur->role === User::ROLE_ORGANISATEUR, 404);
        $d = $request->validated();

        $organisateur->name = $d['nom'];
        $organisateur->email = $d['email'];
        $organisateur->telephone = $d['telephone'] ?? null;
        if (!empty($d['motDePasse'])) {
            $organisateur->password = Hash::make($d['motDePasse']);
            $organisateur->tokens()->delete(); // le changement de mot de passe déconnecte l'utilisateur
        }
        $organisateur->save();

        return response()->json((new UserResource($organisateur->loadCount('events')))->resolve());
    }

    public function destroy(User $organisateur): JsonResponse
    {
        abort_unless($organisateur->role === User::ROLE_ORGANISATEUR, 404);
        $organisateur->tokens()->delete();
        $organisateur->delete(); // ses événements (et leurs invités) sont supprimés en cascade

        return response()->json(['message' => 'Organisateur supprimé.']);
    }
}
