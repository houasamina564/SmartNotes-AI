<?php

namespace App\Console\Commands;

use App\Ai\Agents\CourseAnalyst;
use Illuminate\Console\Command;
use Laravel\Ai\Enums\Lab;
use Throwable;

class EvaluateCourseAnalysis extends Command
{
    protected $signature = 'ai:evaluate {--runs=3 : Number of runs per course}';

    protected $description = 'Evaluate course analysis using the real Ollama model';

    public function handle(): int
    {
        $dataset = require base_path('tests/fixtures/evaluation.php');

        $runs = max(1, (int) $this->option('runs'));

        $results = [];

        foreach ($dataset as $case) {
            $successes = 0;
            $totalChecks = count($case['expected_terms']) * $runs;

            $this->info("Evaluating: {$case['name']}");

            for ($i = 1; $i <= $runs; $i++) {
                try {
                    $response = (new CourseAnalyst)->prompt(
                        "Analyse ce cours en français :\n\n" . $case['content'],
                        provider: Lab::Ollama,
                        model: 'llama3.2:3b'
                    );

                    $output = mb_strtolower(
                        json_encode(
                            $response->toArray(),
                            JSON_UNESCAPED_UNICODE
                        )
                    );

                    $found = 0;

                    foreach ($case['expected_terms'] as $term) {
                        if (str_contains($output, mb_strtolower($term))) {
                            $found++;
                        }
                    }

                    $successes += $found;

                    $this->line(
                        "Run {$i}: {$found}/" . count($case['expected_terms']) . " expected terms found"
                    );
                } catch (Throwable $e) {
                    $this->error("Run {$i} failed: " . $e->getMessage());
                }
            }

            $percentage = $totalChecks > 0
                ? round(($successes / $totalChecks) * 100, 2)
                : 0;

            $results[] = [
                'Course' => $case['name'],
                'Score' => "{$percentage}%",
                'Result' => $percentage >= 80 ? 'PASS' : 'FAIL',
            ];
        }

        $this->newLine();
        $this->table(
            ['Course', 'Score', 'Result'],
            $results
        );

        $allPassed = collect($results)->every(
            fn ($result) => $result['Result'] === 'PASS'
        );

        if ($allPassed) {
            $this->info('Evaluation passed.');
            return self::SUCCESS;
        }

        $this->warn('Evaluation failed. Review the CourseAnalyst results.');
        return self::FAILURE;
    }
}
