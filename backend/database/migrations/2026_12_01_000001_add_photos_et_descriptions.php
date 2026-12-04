<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('salles', function (Blueprint $table) {
            $table->string('photo')->nullable()->after('tarif'); // chemin dans storage/app/public
        });

        Schema::table('prestataires', function (Blueprint $table) {
            $table->string('photo')->nullable()->after('tarif');
            $table->text('description')->nullable()->after('photo');   // présentation des services
            $table->text('inclus')->nullable()->after('description');  // prestations incluses (1 par ligne)
            $table->text('specialites')->nullable()->after('inclus');  // spécialités (1 par ligne)
            $table->text('options')->nullable()->after('specialites'); // options disponibles (1 par ligne)
        });
    }

    public function down(): void
    {
        Schema::table('prestataires', function (Blueprint $table) {
            $table->dropColumn(['photo', 'description', 'inclus', 'specialites', 'options']);
        });
        Schema::table('salles', function (Blueprint $table) {
            $table->dropColumn('photo');
        });
    }
};
