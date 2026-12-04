<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('events', function (Blueprint $table) {
            $table->id();
            // chaque événement appartient à l'organisateur qui l'a créé
            $table->foreignId('organisateur_id')->constrained('users')->cascadeOnDelete();
            // une salle utilisée ne peut pas être supprimée
            $table->foreignId('salle_id')->constrained('salles')->restrictOnDelete();
            $table->string('titre', 150);
            $table->string('type', 60);
            $table->date('date');
            $table->string('statut', 20)->default('Planifié');
            $table->unsignedInteger('nb_invites');
            $table->unsignedInteger('budget_prevu');
            $table->timestamps();

            $table->index(['salle_id', 'date']);
            $table->index('statut');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('events');
    }
};
