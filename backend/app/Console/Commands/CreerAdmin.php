<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Hash;

/**
 * Création sécurisée du compte administrateur (il n'existe AUCUNE inscription publique admin).
 *   php artisan evently:creer-admin admin@evently.ma --nom="Administrateur"
 * Le mot de passe est demandé en saisie masquée : il n'apparaît ni dans le code ni dans l'historique.
 */
class CreerAdmin extends Command
{
    protected $signature = 'evently:creer-admin {email} {--nom=Administrateur}';

    protected $description = 'Crée (ou promeut) un compte administrateur de façon sécurisée';

    public function handle(): int
    {
        $email = $this->argument('email');
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            $this->error('Email invalide.');

            return self::FAILURE;
        }

        if (User::where('email', $email)->where('role', '!=', User::ROLE_ADMIN)->exists()) {
            $this->error('Cet email appartient déjà à un compte non administrateur.');

            return self::FAILURE;
        }

        $mdp = (string) $this->secret('Mot de passe (12 caractères minimum)');
        if (strlen($mdp) < 12) {
            $this->error('Mot de passe trop court (12 caractères minimum).');

            return self::FAILURE;
        }
        if ($mdp !== (string) $this->secret('Confirmez le mot de passe')) {
            $this->error('Les mots de passe ne correspondent pas.');

            return self::FAILURE;
        }

        $admin = User::where('email', $email)->first() ?: new User(['email' => $email]);
        $admin->name = $this->option('nom');
        $admin->password = Hash::make($mdp);
        $admin->role = User::ROLE_ADMIN;
        $admin->save();

        $this->info("Administrateur « {$email} » prêt. Connexion : /admin/login");

        return self::SUCCESS;
    }
}
