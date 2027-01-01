<?php

namespace Tests\Feature;

use App\Ai\Agents\CourseAnalyst;
use App\Ai\Agents\CourseQuizAgent;
use App\Jobs\GenerateTest;
use App\Models\Course;
use App\Models\Test;
use Illuminate\Foundation\Testing\RefreshDatabase;
use RuntimeException;
use Tests\TestCase;

class GenerateTestTest extends TestCase
{
    use RefreshDatabase;
    private function makeTest(string $content): Test
    {
        $user = \App\Models\User::factory()->create();

        $subject = \App\Models\Subject::create([
            'user_id' => $user->id,
            'name' => 'Web',
        ]);

        $course = Course::create([
            'subject_id' => $subject->id,
            'title' => 'Cours PHP',
            'content' => $content,
        ]);

        return Test::factory()->create([
            'course_id' => $course->id,
            'difficulty' => 'easy',
        ]);
    }

    private function assertJobFails(Test $test): void
    {
        try {
            (new GenerateTest($test->id))->handle();
            $this->fail('Le job devait échouer.');
        } catch (RuntimeException) {
            $this->assertSame('failed', $test->fresh()->generation_status);
            $this->assertSame(0, $test->questions()->count());
        }
    }

    public function test_valid_quiz_is_saved(): void
    {
        $question = [
            'question' => 'Que signifie PHP ?',
            'options' => ['A' => 'Un langage', 'B' => 'Une base', 'C' => 'Un serveur'],
            'correct_answer' => 'A',
            'explanation' => 'PHP est un langage.',
        ];
        CourseQuizAgent::fake([['questions' => array_fill(0, 5, $question)]]);
        $test = $this->makeTest(str_repeat('PHP est un langage. ', 20));

        (new GenerateTest($test->id))->handle();

        $this->assertSame('completed', $test->fresh()->generation_status);
        $this->assertSame(5, $test->questions()->count());
    }

    public function test_invalid_format_fails(): void
    {
        CourseQuizAgent::fake([['questions' => []]]);

        $this->assertJobFails($this->makeTest(str_repeat('Contenu. ', 40)));
    }

    public function test_empty_content_fails_without_calling_ai(): void
    {
        CourseQuizAgent::fake();

        $this->assertJobFails($this->makeTest(''));

        CourseQuizAgent::assertNeverPrompted();
    }

    public function test_course_analyst_returns_structured_result(): void
    {
        CourseAnalyst::fake([[
            'resume' => 'Résumé du cours',
            'key_points' => ['Point 1'],
            'important_concepts' => [['name' => 'PHP', 'definition' => 'Langage']],
            'unclear_points' => [],
        ]]);

        $response = (new CourseAnalyst)->prompt('Contenu du cours');

        $this->assertSame('Résumé du cours', $response['resume']);
    }
}