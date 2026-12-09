<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
return new class extends Migration {
    public function up(): void {
        Schema::create('assistance_tickets', function (Blueprint $table) {
            $table->id(); $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('type', 30); $table->string('sujet', 150); $table->text('message');
            $table->text('reponse')->nullable(); $table->timestamp('repondu_at')->nullable(); $table->timestamps();
        });
    }
    public function down(): void { Schema::dropIfExists('assistance_tickets'); }
};
