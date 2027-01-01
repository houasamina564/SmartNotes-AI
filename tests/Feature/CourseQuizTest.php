<?php

namespace Tests\Feature;

use App\Ai\Agents\CourseQuizAgent;
use App\Ai\Tools\SearchCourseContent;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Ai\Tools\Request;
use Tests\TestCase;

class CourseQuizTest extends TestCase
{
    use RefreshDatabase;

    public function test_agent_returns_five_questions_without_ollama(): void
    {
        $question = [
            'question' => 'Que signifie PHP ?',
            'options' => ['A' => 'Un langage', 'B' => 'Une base', 'C' => 'Un serveur'],
            'correct_answer' => 'A',
            'explanation' => 'PHP est un langage.',
        ];

        CourseQuizAgent::fake([
            ['questions' => array_fill(0, 5, $question)],
        ]);

        $response = (new CourseQuizAgent(1, 'facile'))->prompt('Contenu du cours');

        $this->assertCount(5, $response['questions']);
        CourseQuizAgent::assertPrompted(fn ($prompt) => $prompt->contains('Contenu'));
    }

    public function test_tool_handles_missing_course(): void
    {
        $result = (new SearchCourseContent())->handle(
            new Request(['course_id' => 999999, 'keyword' => ''])
        );

        $this->assertSame('Course not found.', (string) $result);
    }
}