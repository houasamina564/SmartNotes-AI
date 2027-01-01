<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use RuntimeException;

class OllamaService
{
    public function generateSummary(string $content): string
    {
        $response = Http::timeout(180)
            ->post('http://172.27.240.1:11434/api/generate', [
                'model' => 'llama3.2:3b',
                'prompt' => "Tu es un assistant pédagogique. Résume le cours suivant en français, avec des titres et les idées essentielles. Utilise un langage simple et clair.\n\n" . $content,
                'stream' => false,
            ]);

        if ($response->failed()) {
            throw new RuntimeException('Erreur lors de la communication avec Ollama.');
        }

        $summary = $response->json('response');

        if (!is_string($summary) || trim($summary) === '') {
            throw new RuntimeException('Ollama a retourné un résumé vide.');
        }

        return trim($summary);
    }

   
public function generateQuestions(string $summary, string $difficulty): array
{
    $prompt = "Tu es un professeur qui crée des QCM pédagogiques.

À partir du résumé suivant, génère exactement 5 questions à choix multiples.

Niveau : {$difficulty}

Règles obligatoires :
- Exactement 5 questions.
- Chaque question possède exactement 3 choix : A, B et C.
- Une seule réponse correcte par question.
- Les questions doivent être basées uniquement sur le résumé.
- Adapte la difficulté au niveau demandé.
- Donne une explication courte et claire pour chaque réponse.
- Retourne uniquement un JSON valide, sans Markdown.

Format obligatoire :
{
  \"questions\": [
    {
      \"question\": \"Question ?\",
      \"options\": {
        \"A\": \"Choix 1\",
        \"B\": \"Choix 2\",
        \"C\": \"Choix 3\"
      },
      \"correct_answer\": \"A\",
      \"explanation\": \"Explication de la réponse.\"
    }
  ]
}

Résumé :
{$summary}";

    $response = Http::timeout(600)->post(
        'http://172.27.240.1:11434/api/generate',
        [
            'model' => 'llama3.2:3b',
            'prompt' => $prompt,
            'stream' => false,
            'format' => 'json',
        ]
    );

    if ($response->failed()) {
        throw new RuntimeException('Erreur lors de la génération du QCM.');
    }

    $result = $response->json('response');

    if (!is_string($result) || trim($result) === '') {
        throw new RuntimeException('Ollama a retourné un QCM vide.');
    }

    $data = json_decode($result, true);

    if (
        !is_array($data) ||
        !isset($data['questions']) ||
        !is_array($data['questions']) ||
        count($data['questions']) !== 5
    ) {
        throw new RuntimeException('Format QCM invalide.');
    }

    foreach ($data['questions'] as $question) {
        if (
            !isset($question['question'], $question['options'], $question['correct_answer'], $question['explanation']) ||
            !is_array($question['options']) ||
            array_keys($question['options']) !== ['A', 'B', 'C'] ||
            !in_array($question['correct_answer'], ['A', 'B', 'C'], true)
        ) {
            throw new RuntimeException('Structure des questions invalide.');
        }
    }

    return $data['questions'];
}

}

