<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('invites', function (Blueprint $table) {
            $table->id();
            // composition : supprimer l'événement supprime ses invités
            $table->foreignId('event_id')->constrained('events')->cascadeOnDelete();
            $table->string('nom', 120);
            $table->string('email', 150);
            // Non envoyée -> En attente -> Présent | Absent
            $table->string('statut_rsvp', 20)->default('Non envoyée');
            $table->timestamps();

            $table->unique(['event_id', 'email']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('invites');
    }
};
