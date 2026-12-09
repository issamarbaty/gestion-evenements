<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Ajoute la colonne photo si elle est absente de la table salles.
     * Cette migration corrective couvre les bases où la migration
     * add_photos_et_descriptions a déjà été marquée comme exécutée,
     * mais où la colonne photo manque réellement.
     */
    public function up(): void
    {
        if (Schema::hasTable('salles') && ! Schema::hasColumn('salles', 'photo')) {
            Schema::table('salles', function (Blueprint $table) {
                $table->string('photo')->nullable()->after('tarif');
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasTable('salles') && Schema::hasColumn('salles', 'photo')) {
            Schema::table('salles', function (Blueprint $table) {
                $table->dropColumn('photo');
            });
        }
    }
};
