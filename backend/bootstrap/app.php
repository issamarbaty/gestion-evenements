<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware) {
        //
    })
    ->withExceptions(function (Exceptions $exceptions) {
        $exceptions->render(function (\Illuminate\Database\QueryException $e, \Illuminate\Http\Request $request) {
            if ($request->is('api/*') && in_array((int) ($e->errorInfo[1] ?? 0), [2002, 2003, 1045, 1049], true)) {
                return response()->json(['message' => 'Connexion MySQL impossible (code '.($e->errorInfo[1] ?? 'inconnu').'). Consultez storage/logs/laravel.log.'], 503);
            }
        });
    })->create();
