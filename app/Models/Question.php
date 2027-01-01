<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Question extends Model
{
    use HasFactory;

    protected $fillable = [
        'test_id', 'question', 'options', 'correct_answer', 'explanation',
    ];

    protected function casts(): array
    {
        return ['options' => 'array'];
    }

    public function test(): BelongsTo
    {
        return $this->belongsTo(Test::class);
    }
}