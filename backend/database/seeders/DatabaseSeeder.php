<?php

namespace Database\Seeders;

use App\Models\Prestataire;
use App\Models\Salle;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // Catalogue de base (gérable ensuite par l'administration)
        foreach ([
            ['Salle Atlas', 200, 'Agadir, Founty', 8000],
            ['Salle Océan', 120, 'Agadir, Corniche', 5000],
            ['Salle Sahara', 300, 'Agadir, Hay Mohammadi', 12000],
        ] as [$nom, $capacite, $adresse, $tarif]) {
            Salle::firstOrCreate(['nom' => $nom], compact('capacite', 'adresse', 'tarif'));
        }

        foreach ([
            ['Traiteur Al Baraka', 'Traiteur', '0612345678', 12000],
            ['DJ Atlas Sound', 'DJ / Musique', '0623456789', 4000],
            ['Fleurs & Déco', 'Décoration', '0634567890', 3000],
            ['Photo Studio Souss', 'Photographe', '0645678901', 2500],
            ['Sono Pro', 'Sonorisation', '0656789012', 3500],
        ] as [$nom, $service, $telephone, $tarif]) {
            Prestataire::firstOrCreate(['nom' => $nom], compact('service', 'telephone', 'tarif'));
        }

        // Comptes de démonstration : UNIQUEMENT en environnement local
        if (app()->environment('local')) {
            $this->compte('organisateur@evently.test', 'Organisateur Démo', User::ROLE_ORGANISATEUR);
            $this->compte('organisateur2@evently.test', 'Deuxième Organisateur', User::ROLE_ORGANISATEUR);
            $presta = $this->compte('prestataire@evently.test', 'DJ Démo', User::ROLE_PRESTATAIRE);
            Prestataire::firstOrCreate(
                ['user_id' => $presta->id],
                ['nom' => 'DJ Démo', 'service' => 'DJ / Musique', 'telephone' => '0600000000', 'tarif' => 3000]
            );
        }
    }

    private function compte(string $email, string $nom, string $role): User
    {
        $user = User::where('email', $email)->first() ?: new User(['email' => $email]);
        $user->name = $nom;
        $user->password = Hash::make('Password123!');
        $user->role = $role;
        $user->save();

        return $user;
    }
}
