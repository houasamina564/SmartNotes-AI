<?php

namespace App\Jobs;

use App\Ai\Agents\CourseAnalyst;
use App\Events\CourseAnalysisUpdated;
use App\Models\Course;
use App\Models\Activite;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Laravel\Ai\Enums\Lab;
use RuntimeException;
use Throwable;

class AnalyzeCourse implements ShouldQueue
{
    use Queueable;

    public int $tries = 3;
    public int $timeout = 900;
    public array $backoff = [10, 30, 60];

    public function __construct(
        public int $courseId
    ) {}

    public function handle(CourseAnalyst $analyst): void
    {
        $course = Course::findOrFail($this->courseId);

        $course->update([
            'analysis_status' => 'processing',
        ]);

        CourseAnalysisUpdated::dispatch($course);

        if (empty(trim($course->content ?? ''))) {
            throw new RuntimeException('Le contenu du cours est vide.');
        }

        $chunks = mb_str_split($course->content, 3500);

        $summaries = [];
        $keyPoints = [];
        $importantConcepts = [];
        $unclearPoints = [];

        foreach ($chunks as $index => $chunk) {
            $response = $analyst->prompt(
                "Analyse cette partie du cours en français. "
                . "Produis un résumé, les idées essentielles, "
                . "les concepts importants et les points peu clairs.\n\n"
                . $chunk,
                provider: Lab::Ollama,
                model: 'llama3.2:3b'
            );

            $partSummary = trim((string) $response['resume']);

            if ($partSummary === '') {
                throw new RuntimeException(
                    'Échec de l’analyse de la partie ' . ($index + 1)
                );
            }

            $summaries[] = $partSummary;

            $keyPoints = array_merge(
                $keyPoints,
                $response['key_points']
            );

            $importantConcepts = array_merge(
                $importantConcepts,
                $response['important_concepts']
            );

            $unclearPoints = array_merge(
                $unclearPoints,
                $response['unclear_points']
            );
        }

        $summary = implode("\n\n", $summaries);

        $course->update([
            'summary' => $summary,
            'key_points' => $keyPoints,
            'important_concepts' => $importantConcepts,
            'unclear_points' => $unclearPoints,
            'analysis_status' => 'done',
            'analyzed_at' => now(),
        ]);

        CourseAnalysisUpdated::dispatch($course);

        Activite::create([
            'user_id' => $course->user_id,
            'action' => 'Analyse d’un cours',
            'description' => 'L’étudiant a analysé le cours : ' . $course->title,
            'type' => 'Cours',
        ]);
    }

    public function failed(Throwable $exception): void
    {
        $course = Course::find($this->courseId);

        if (!$course) {
            return;
        }

        $course->update([
            'analysis_status' => 'failed',
        ]);

        CourseAnalysisUpdated::dispatch($course);
    }
}
