<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('courses', function (Blueprint $table) {
           $table->id();
           $table->foreignId('subject_id')->constrained()->cascadeOnDelete();
          $table->string('title');
          $table->longText('content')->nullable();
           $table->string('file_path')->nullable();
           $table->text('summary')->nullable();
           $table->enum('status', ['to_review', 'mastered'])->default('to_review');
            $table->timestamps();
         });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('courses');
    }
};
