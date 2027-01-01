<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Course extends Model
{
    use HasFactory;

    protected $fillable = [
        'subject_id',
        'title',
        'content',
        'file_path',
        'summary',
        'status',
        'analysis_status',
        'analyzed_at',
        'key_points',
        'important_concepts',
        'unclear_points',
    ];

    protected function casts(): array
    {
        return [
            'analyzed_at' => 'datetime',
            'key_points' => 'array',
            'important_concepts' => 'array',
            'unclear_points' => 'array',
        ];
    }

    public function subject(): BelongsTo
    {
        return $this->belongsTo(Subject::class);
    }

    public function tests(): HasMany
    {
        return $this->hasMany(Test::class);
    }
}
