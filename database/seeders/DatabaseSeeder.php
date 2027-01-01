<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    public function run(): void
    {
        $user = User::firstOrCreate(
            ['email' => 'student@smartnotes.com'],
            [
                'name' => 'Test Student',
                'password' => bcrypt('password'),
            ]
        );

        $subject = $user->subjects()->firstOrCreate(
            ['name' => 'Intelligence Artificielle'],
            ['description' => 'Cours et exercices en intelligence artificielle.']
        );

        $courses = [
            [
                'title' => 'Introduction au Machine Learning',
                'content' => "Le Machine Learning est une branche de l'intelligence artificielle.",
            ],
            [
                'title' => 'Introduction au Deep Learning',
                'content' => 'Le Deep Learning utilise des réseaux de neurones artificiels.',
            ],
        ];

        foreach ($courses as $courseData) {
            $course = $subject->courses()->firstOrCreate(
                ['title' => $courseData['title']],
                [
                    'content' => $courseData['content'],
                    'status' => 'to_review',
                ]
            );

            if ($course->tests()->doesntExist()) {
                $test = $course->tests()->create([
                    'title' => 'Test ' . $course->title,
                    'difficulty' => 'medium',
                ]);

                $test->questions()->createMany([
                    [
                        'question' => 'Qu’est-ce que le Machine Learning ?',
                        'options' => [
                            'A' => 'Une branche de l’IA',
                            'B' => 'Un langage',
                            'C' => 'Un système d’exploitation',
                            'D' => 'Une base de données',
                        ],
                        'correct_answer' => 'A',
                        'explanation' => 'Le Machine Learning est une branche de l’intelligence artificielle.',
                    ],
                    [
                        'question' => 'Quel est le rôle des données en Machine Learning ?',
                        'options' => [
                            'A' => 'Décorer une interface',
                            'B' => 'Entraîner un modèle',
                            'C' => 'Créer un réseau',
                            'D' => 'Remplacer le processeur',
                        ],
                        'correct_answer' => 'B',
                        'explanation' => 'Les données servent à entraîner les modèles.',
                    ],
                ]);
            }
        }
    }
}
