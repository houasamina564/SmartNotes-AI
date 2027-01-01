<?php

namespace App\Ai\Agents;

use Illuminate\Contracts\JsonSchema\JsonSchema;
use Laravel\Ai\Contracts\Agent;
use Laravel\Ai\Contracts\HasStructuredOutput;
use Laravel\Ai\Promptable;
use Stringable;

class CourseQuizAgent implements Agent, HasStructuredOutput
{
    use Promptable;

    public function __construct(
        protected int $courseId,
        protected string $difficulty,
    ) {}

    public function instructions(): Stringable|string
    {
        return "Tu es un professeur. Crée exactement 5 questions QCM de difficulté "
            . "{$this->difficulty}, avec 3 choix (A, B, C), une seule réponse correcte "
            . "et une explication courte. Utilise uniquement le contenu fourni.";
    }

    public function schema(JsonSchema $schema): array
    {
        return [
            'questions' => $schema->array()->items(
                $schema->object([
                    'question' => $schema->string()->required(),
                    'options' => $schema->object([
                        'A' => $schema->string()->required(),
                        'B' => $schema->string()->required(),
                        'C' => $schema->string()->required(),
                    ])->required(),
                    'correct_answer' => $schema->string()->enum(['A', 'B', 'C'])->required(),
                    'explanation' => $schema->string()->required(),
                ])
            )->min(5)->max(5)->required(),
        ];
    }
}
