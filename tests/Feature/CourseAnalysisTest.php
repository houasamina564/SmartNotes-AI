
<?php

use App\Ai\Agents\CourseAnalyst;
use App\Jobs\AnalyzeCourse;
use App\Models\User;

test('course analyst can be faked', function () {
    CourseAnalyst::fake([
        [
            'resume' => 'Voici un résumé du cours de Machine Learning.',
            'key_points' => ['Le Machine Learning est une branche de l’IA.'],
            'important_concepts' => [
                [
                    'name' => 'Machine Learning',
                    'definition' => 'Une branche de l’intelligence artificielle.',
                ],
            ],
            'unclear_points' => [],
        ],
    ]);

    $response = (new CourseAnalyst)
        ->prompt('Résume ce cours : Le Machine Learning est une branche de l’IA.');

    expect($response['resume'])
        ->toContain('résumé du cours');
});

test('analyze course job saves the generated summary', function () {
    CourseAnalyst::fake([
        [
            'resume' => 'Résumé généré pour le cours.',
            'key_points' => ['Point important du cours.'],
            'important_concepts' => [],
            'unclear_points' => [],
        ],
    ]);

    $user = User::factory()->create();

    $subject = $user->subjects()->create([
        'name' => 'Test IA',
        'description' => 'Test',
    ]);

    $course = $subject->courses()->create([
        'title' => 'Machine Learning',
        'content' => 'Le Machine Learning est une branche de l’intelligence artificielle.',
        'status' => 'to_review',
        'analysis_status' => 'queued',
    ]);

    (new AnalyzeCourse($course->id))->handle(app(CourseAnalyst::class));

    $course->refresh();

    expect($course->summary)
        ->toContain('Résumé généré')
        ->and($course->analysis_status)->toBe('done')
        ->and($course->analyzed_at)->not->toBeNull();
});
