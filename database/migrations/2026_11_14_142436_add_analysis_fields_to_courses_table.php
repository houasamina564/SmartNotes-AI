
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('courses', function (Blueprint $table) {
            $table->enum('analysis_status', [
                'queued',
                'processing',
                'done',
                'failed'
            ])->default('queued');

            $table->timestamp('analyzed_at')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('courses', function (Blueprint $table) {
            $table->dropColumn(['analysis_status', 'analyzed_at']);
        });
    }
};
