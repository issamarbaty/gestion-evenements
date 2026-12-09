<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

Artisan::command('evently:check-db', function () {
    $name = config('database.default');
    $cfg = config('database.connections.'.$name);
    $this->info('Connexion: '.$name.' | '.($cfg['host'] ?? 'local').':'.($cfg['port'] ?? '').' | '.($cfg['database'] ?? ''));
    try {
        \Illuminate\Support\Facades\DB::connection()->getPdo();
        $this->info('Connexion à la base réussie.');
        return 0;
    } catch (\Throwable $e) {
        $this->error('Connexion impossible. Vérifiez MySQL dans XAMPP et DB_PORT dans .env. Code: '.$e->getCode());
        return 1;
    }
})->purpose('Vérifier la connexion Evently sans modifier les données');
