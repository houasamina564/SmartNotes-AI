<?php

namespace App\Jobs;

use App\Ai\Agents\CourseQuizAgent;
use App\Ai\Tools\SearchCourseContent;
use App\Models\Activite;
use App\Models\Test;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Laravel\Ai\Enums\Lab;
use Laravel\Ai\Tools\Request;
use RuntimeException;
use Throwable;

class GenerateTest implements ShouldQueue
{
    use Queueable;

    public int $timeout = 660;
    public int $tries = 1;

    public function __construct(public int $testId) {}

    public function handle(): void
    {
        $test = Test::with('course')->findOrFail($this->testId);

        $test->update([
            'generation_status' => 'processing',
            'generation_error' => null,
        ]);

        try {
            $content = (string) (new SearchCourseContent())->handle(
                new Request(['course_id' => $test->course_id, 'keyword' => ''])
            );

            if (in_array(trim($content), ['', 'Course not found.', 'No course content available.'], true)) {
                throw new RuntimeException('Contenu du cours introuvable.');
            }

            $response = (new CourseQuizAgent($test->course_id, $test->difficulty))->prompt(
                "Contenu du cours :\n\n" . mb_substr($content, 0, 6000),
                provider: Lab::Ollama,
                model: 'llama3.2:3b',
                timeout: 300,
            );

            $questions = $response['questions'] ?? null;

            Log::info('QCM RESPONSE', ['questions' => $questions]);

            if (!is_array($questions) || count($questions) < 5) {
                throw new RuntimeException('Le modèle n’a pas retourné 5 questions.');
            }

            $questions = array_slice($questions, 0, 5);

            foreach ($questions as $q) {
                if (
                    empty($q['question']) ||
                    !isset($q['options']['A'], $q['options']['B'], $q['options']['C'], $q['explanation']) ||
                    !in_array($q['correct_answer'] ?? null, ['A', 'B', 'C'], true)
                ) {
                    throw new RuntimeException('Structure des questions invalide.');
                }
            }

            DB::transaction(function () use ($test, $questions) {
                foreach ($questions as $question) {
                    $test->questions()->create($question);
                }

                $test->update(['generation_status' => 'completed']);
            });

            Activite::create([
               'user_id' => $test->course->subject->user_id,
                'action' => 'Génération d’un QCM',
                'description' => 'L’étudiant a généré le QCM : ' . $test->title,
                'type' => 'QCM',
            ]);
        } catch (Throwable $e) {
            Log::error('QCM GENERATION FAILED', [
                'test_id' => $this->testId,
                'error' => $e->getMessage(),
            ]);

            $this->failed($e);

            throw $e;
        }
    }

    public function failed(?Throwable $exception): void
    {
        Test::whereKey($this->testId)->update([
            'generation_status' => 'failed',
            'generation_error' => 'La génération du QCM a échoué.',
        ]);
    }
}