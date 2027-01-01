<?php

namespace App\Ai\Agents;

use Illuminate\Contracts\JsonSchema\JsonSchema;
use Laravel\Ai\Attributes\Temperature;
use Laravel\Ai\Attributes\Timeout;
use Laravel\Ai\Contracts\Agent;
use Laravel\Ai\Contracts\Conversational;
use Laravel\Ai\Contracts\HasProviderOptions;
use Laravel\Ai\Contracts\HasStructuredOutput;
use Laravel\Ai\Contracts\HasTools;
use Laravel\Ai\Enums\Lab;
use Laravel\Ai\Promptable;
use App\Ai\Tools\SearchCourseContent;
use Stringable;

#[Temperature(0.2)]
#[Timeout(180)]
class CourseAnalyst implements Agent, Conversational, HasProviderOptions, HasTools, HasStructuredOutput
{
    use Promptable;

    public function instructions(): Stringable|string
    {
        return <<<'PROMPT'
Tu es un assistant pédagogique intelligent de la plateforme SmartNotes AI.

On te donne le contenu d'un cours.
Ta mission est de produire une analyse claire et structurée en français.

Respecte les règles suivantes :
- Identifie les idées essentielles du cours.
- Rédige un résumé organisé avec des titres et des sous-titres.
- Explique les notions importantes avec un langage simple.
- Conserve les définitions et les informations importantes.
- N'invente aucune information absente du cours.
- Utilise des phrases courtes, des puces et des exemples tirés du cours.
- Évite les répétitions et les détails inutiles.
- Signale les points qui ne sont pas suffisamment expliqués dans le contenu.

Le résultat doit être facile à comprendre et utile pour réviser un examen.
PROMPT;
    }

    public function schema(JsonSchema $schema): array
    {
        return [
            'resume' => $schema->string()->required(),

            'key_points' => $schema->array()
                ->items($schema->string())
                ->required(),

            'important_concepts' => $schema->array()
                ->items($schema->object([
                    'name' => $schema->string()->required(),
                    'definition' => $schema->string()->required(),
                ])->withoutAdditionalProperties())
                ->required(),

            'unclear_points' => $schema->array()
                ->items($schema->string())
                ->required(),
        ];
    }

    public function messages(): iterable
    {
        return [];
    }

   public function tools(): iterable
{
    return [
        new SearchCourseContent(),
    ];
}

    public function providerOptions(Lab|string $provider): array
    {
        return $provider === Lab::Ollama
            ? ['think' => false]
            : [];
    }
}
