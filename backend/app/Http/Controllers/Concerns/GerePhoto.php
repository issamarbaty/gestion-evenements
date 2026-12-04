<?php

namespace App\Http\Controllers\Concerns;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

// Stockage des photos sur le disque "public" (storage/app/public, servi via /storage après `php artisan storage:link`)
trait GerePhoto
{
    // Retourne les colonnes à modifier : ['photo' => chemin|null] ou [] si rien ne change
    protected function colonnePhoto(Request $request, string $dossier, ?string $ancienne = null): array
    {
        if ($request->hasFile('photo')) {
            $this->supprimerPhoto($ancienne);

            return ['photo' => $request->file('photo')->store($dossier, 'public')];
        }
        if ($request->boolean('retirerPhoto')) {
            $this->supprimerPhoto($ancienne);

            return ['photo' => null];
        }

        return [];
    }

    protected function supprimerPhoto(?string $chemin): void
    {
        if ($chemin) {
            Storage::disk('public')->delete($chemin);
        }
    }
}
