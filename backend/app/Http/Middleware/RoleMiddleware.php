<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Contrôle d'accès par rôle (RBAC). Utilisation dans les routes :
 *   RoleMiddleware::class.':admin'
 *   RoleMiddleware::class.':organisateur,admin'
 * Le rôle est relu en base à chaque requête (via l'utilisateur du token), jamais lu depuis le client.
 */
class RoleMiddleware
{
    public function handle(Request $request, Closure $next, string ...$roles): Response
    {
        $user = $request->user();

        if (!$user || !in_array($user->role, $roles, true)) {
            return response()->json(['message' => 'Accès refusé pour votre rôle.'], 403);
        }

        return $next($request);
    }
}
