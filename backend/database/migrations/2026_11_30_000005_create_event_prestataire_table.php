<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('event_prestataire', function (Blueprint $table) {
            $table->foreignId('event_id')->constrained('events')->cascadeOnDelete();
            $table->foreignId('prestataire_id')->constrained('prestataires')->cascadeOnDelete();
            $table->boolean('confirme')->default(false); // "Confirmer sa prestation"
            $table->timestamps();

            $table->primary(['event_id', 'prestataire_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('event_prestataire');
    }
};
