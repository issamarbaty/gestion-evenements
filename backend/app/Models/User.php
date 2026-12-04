<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens;

    public const ROLE_ADMIN = 'admin';
    public const ROLE_ORGANISATEUR = 'organisateur';
    public const ROLE_PRESTATAIRE = 'prestataire';

    // "role" n'est volontairement PAS fillable : il est toujours fixé côté serveur
    protected $fillable = ['name', 'email', 'telephone', 'password'];

    protected $hidden = ['password', 'remember_token'];

    public function events(): HasMany
    {
        return $this->hasMany(Event::class, 'organisateur_id');
    }

    public function prestataire(): HasOne
    {
        return $this->hasOne(Prestataire::class);
    }

    public function isAdmin(): bool
    {
        return $this->role === self::ROLE_ADMIN;
    }
}
