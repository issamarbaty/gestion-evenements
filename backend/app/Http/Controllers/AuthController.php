<?php

namespace App\Http\Controllers;

use App\Http\Requests\LoginRequest;
use App\Http\Requests\RegisterRequest;
use App\Http\Resources\UserResource;
use App\Models\Prestataire;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    // Inscription publique : organisateur ou prestataire uniquement (jamais admin)
    public function register(RegisterRequest $request): JsonResponse
    {
        $d = $request->validated();

        $user = DB::transaction(function () use ($d) {
            $user = new User([
                'name' => $d['nom'],
                'email' => $d['email'],
                'telephone' => $d['telephone'] ?? null,
                'password' => Hash::make($d['password']),
            ]);
            $user->role = $d['role']; // rôle validé (organisateur|prestataire), fixé côté serveur
            $user->save();

            if ($d['role'] === User::ROLE_PRESTATAIRE) {
                Prestataire::create([
                    'user_id' => $user->id,
                    'nom' => $d['nom'],
                    'service' => $d['service'],
                    'telephone' => $d['telephone'],
                    'tarif' => $d['tarif'],
                ]);
            }

            return $user;
        });

        return $this->reponseToken($user, 201);
    }

    // POST /login/organisateur  et  POST /login/prestataire
    // Chaque espace n'accepte QUE le rôle correspondant : un organisateur ne peut pas entrer dans l'espace prestataire (et inversement)
    public function login(LoginRequest $request, string $role): JsonResponse
    {
        return $this->connecter($request, $role);
    }

    // Espace administration : n'accepte QUE les comptes administrateur
    public function adminLogin(LoginRequest $request): JsonResponse
    {
        return $this->connecter($request, 'admin');
    }

    public function logout(Request $request): JsonResponse
    {
        $request->user()->currentAccessToken()->delete(); // le token est révoqué côté serveur

        return response()->json(['message' => 'Déconnecté.']);
    }

    public function me(Request $request): JsonResponse
    {
        return response()->json((new UserResource($request->user()))->resolve());
    }

    private function connecter(LoginRequest $request, string $espace): JsonResponse
    {
        $user = User::where('email', $request->input('email'))->first();

        // identifiants faux, ou compte admin utilisé hors de /admin/login : même message, on ne révèle rien
        $invalide = ValidationException::withMessages(['email' => ['Identifiants invalides.']]);
        if (!$user || !Hash::check($request->input('password'), $user->password)) {
            throw $invalide;
        }
        if ($espace === 'admin' ? !$user->isAdmin() : $user->isAdmin()) {
            throw $invalide;
        }

        // identifiants corrects mais mauvais espace : aucun token n'est délivré
        if ($espace !== 'admin' && $user->role !== $espace) {
            throw ValidationException::withMessages([
                'email' => ["Ce compte est un compte {$user->role} : connectez-vous depuis l'espace {$user->role}."],
            ]);
        }

        return $this->reponseToken($user);
    }

    private function reponseToken(User $user, int $status = 200): JsonResponse
    {
        // sessions limitées dans le temps : 8 h pour l'admin, 24 h pour les autres
        $expire = $user->isAdmin() ? now()->addHours(8) : now()->addHours(24);
        $token = $user->createToken($user->isAdmin() ? 'admin' : 'utilisateur', [$user->role], $expire);

        return response()->json([
            'token' => $token->plainTextToken,
            'utilisateur' => (new UserResource($user))->resolve(),
        ], $status);
    }
}
