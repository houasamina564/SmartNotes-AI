
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('courses', function (Blueprint $table) {
            $table->json('key_points')->nullable();
            $table->json('important_concepts')->nullable();
            $table->json('unclear_points')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('courses', function (Blueprint $table) {
            $table->dropColumn([
                'key_points',
                'important_concepts',
                'unclear_points',
            ]);
        });
    }
};
