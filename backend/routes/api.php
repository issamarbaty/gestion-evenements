<?php

use App\Http\Controllers\Admin\OrganisateurController;
use App\Http\Controllers\Admin\StatistiquesController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\DonneesController;
use App\Http\Controllers\EventController;
use App\Http\Controllers\InviteController;
use App\Http\Controllers\PrestataireController;
use App\Http\Controllers\PrestationController;
use App\Http\Controllers\ProfilPrestataireController;
use App\Http\Controllers\PublicController;
use App\Http\Controllers\SalleController;
use App\Http\Middleware\RoleMiddleware;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Evently  (préfixe automatique : /api)
|--------------------------------------------------------------------------
| Trois espaces séparés par rôle (RBAC) :
|   - public        : inscription / connexion
|   - utilisateur   : organisateur, prestataire
|   - administration: admin uniquement (préfixe /admin)
*/

// ---------- Vitrine publique (landing page) ----------
Route::get('/public/apercu', [PublicController::class, 'apercu'])->middleware('throttle:60,1');

// ---------- Public (limité en fréquence contre le brute-force) ----------
Route::post('/register', [AuthController::class, 'register'])->middleware('throttle:10,1');
Route::post('/login/{role}', [AuthController::class, 'login'])
    ->where('role', 'organisateur|prestataire')
    ->middleware('throttle:6,1');
Route::post('/admin/login', [AuthController::class, 'adminLogin'])->middleware('throttle:6,1');

// ---------- Authentifié (token Sanctum) ----------
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);
    Route::get('/donnees', [DonneesController::class, 'index']); // filtré selon le rôle

    // Organisateur (ses événements) + Admin (tous)
    Route::middleware(RoleMiddleware::class . ':organisateur,admin')->group(function () {
        Route::get('/evenements', [EventController::class, 'index']);
        Route::post('/evenements', [EventController::class, 'store']);
        Route::put('/evenements/{event}', [EventController::class, 'update']);
        Route::patch('/evenements/{event}/statut', [EventController::class, 'changerStatut']);
        Route::delete('/evenements/{event}', [EventController::class, 'destroy']);

        Route::post('/evenements/{event}/invites', [InviteController::class, 'store']);
        Route::post('/evenements/{event}/invites/envoyer-toutes', [InviteController::class, 'envoyerToutes']);
        Route::patch('/invites/{invite}/envoyer', [InviteController::class, 'envoyer']);
        Route::patch('/invites/{invite}/reponse', [InviteController::class, 'repondre']);
        Route::delete('/invites/{invite}', [InviteController::class, 'destroy']);
    });

    // Prestataire
    Route::post('/prestations/{event}/confirmer', [PrestationController::class, 'confirmer'])
        ->middleware(RoleMiddleware::class . ':prestataire');

    Route::post('/mon-profil', [ProfilPrestataireController::class, 'update'])
        ->middleware(RoleMiddleware::class . ':prestataire');

    // Administration (aucun organisateur / prestataire, même en connaissant l'URL)
    Route::prefix('admin')->middleware(RoleMiddleware::class . ':admin')->group(function () {
        Route::get('/statistiques', [StatistiquesController::class, 'index']);

        Route::post('/salles', [SalleController::class, 'store']);
        Route::put('/salles/{salle}', [SalleController::class, 'update']);
        Route::delete('/salles/{salle}', [SalleController::class, 'destroy']);

        Route::post('/prestataires', [PrestataireController::class, 'store']);
        Route::put('/prestataires/{prestataire}', [PrestataireController::class, 'update']);
        Route::delete('/prestataires/{prestataire}', [PrestataireController::class, 'destroy']);

        Route::post('/organisateurs', [OrganisateurController::class, 'store']);
        Route::put('/organisateurs/{organisateur}', [OrganisateurController::class, 'update']);
        Route::delete('/organisateurs/{organisateur}', [OrganisateurController::class, 'destroy']);
    });
});

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/assistance', [\App\Http\Controllers\AssistanceController::class, 'index']);
    Route::post('/assistance', [\App\Http\Controllers\AssistanceController::class, 'store'])->middleware('throttle:10,1');
    Route::patch('/admin/assistance/{id}', [\App\Http\Controllers\AssistanceController::class, 'repondre'])->whereNumber('id')->middleware(RoleMiddleware::class . ':admin');
});

Route::post('/mon-profil-organisateur', [\App\Http\Controllers\ProfilOrganisateurController::class, 'update'])->middleware(['auth:sanctum', RoleMiddleware::class . ':organisateur']);
