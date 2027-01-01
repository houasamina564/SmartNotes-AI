<?php

namespace App\Http\Controllers;

use App\Models\Course;
use App\Models\Test;
use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Services\OllamaService;
use Illuminate\Support\Facades\DB;
use App\Jobs\GenerateTest;
use App\Models\TestResult;
use App\Models\Activite;

class TestsController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();

        $cours = Course::whereHas('subject', function ($query) use ($user) {
            $query->where('user_id', $user->id);
        })
        ->whereNotNull('summary')
        ->select('id', 'title', 'subject_id')
        ->with('subject:id,name')
        ->orderBy('title')
        ->get();

        $tests = Test::whereHas('course.subject', function ($query) use ($user) {
            $query->where('user_id', $user->id);
        })
        ->with('course:id,title')
        ->withCount('questions')
        ->latest()
        ->get();

        return Inertia::render('tests', [
            'cours' => $cours,
            'tests' => $tests,
        ]);
    }

public function generate(Request $request)
{
    $validated = $request->validate([
        'course_id' => 'required|integer',
        'difficulty' => 'required|in:easy,medium,hard',
    ]);

    $course = Course::whereHas('subject', function ($query) use ($request) {
        $query->where('user_id', $request->user()->id);
    })->findOrFail($validated['course_id']);

    if (empty($course->summary)) {
        return back()->withErrors([
            'course_id' => 'Ce cours doit être analysé avant de générer un QCM.',
        ]);
    }

    $test = $course->tests()->create([
        'title' => 'QCM - ' . $course->title,
        'difficulty' => $validated['difficulty'],
        'generation_status' => 'queued',
    ]);

    GenerateTest::dispatch($test->id);
 Activite::create([
    'user_id' => $request->user()->id,
    'action' => 'Demande de génération QCM',
    'description' => 'L’étudiant a demandé la génération d’un QCM pour : ' . $course->title,
    'type' => 'QCM',
]);
    return redirect()->route('tests.index')
        ->with('success', 'La génération du QCM a commencé.');
}

public function show(Request $request, string $id)
{
    $test = Test::whereHas('course.subject', function ($query) use ($request) {
        $query->where('user_id', $request->user()->id);
    })
    ->with(['questions:id,test_id,question,options'])
    ->findOrFail($id);

    if ($test->questions->isEmpty()) {
        return redirect()->route('tests.index')
            ->with('error', 'Ce QCM n’est pas encore prêt.');
    }

    return Inertia::render('pass-test', [
        'test' => [
            'id' => $test->id,
            'title' => $test->title,
            'difficulty' => $test->difficulty,
            'questions' => $test->questions,
        ],
    ]);
}
public function submit(Request $request, string $id)
{
    $test = Test::whereHas('course.subject', function ($query) use ($request) {
        $query->where('user_id', $request->user()->id);
    })
    ->with('questions')
    ->findOrFail($id);

    $validated = $request->validate([
        'answers' => 'required|array',
        'answers.*' => 'required|in:A,B,C',
    ]);

    $questions = $test->questions;
    $answers = $validated['answers'];

    if (count($answers) !== $questions->count()) {
        return back()->withErrors([
            'answers' => 'Veuillez répondre à toutes les questions.',
        ]);
    }

    $correct = 0;

    foreach ($questions as $question) {
        if (($answers[$question->id] ?? null) === $question->correct_answer) {
            $correct++;
        }
    }

    $percentage = round(($correct / $questions->count()) * 100);

    $result = $request->user()->testResults()->create([
        'test_id' => $test->id,
        'score' => $percentage,
        'answers' => $answers,
        'completed_at' => now(),
    ]);
    Activite::create([
        'user_id' => $request->user()->id,
        'action' => 'Soumission d’un QCM',
        'description' => 'L’étudiant a soumis le QCM : ' . $test->title,
        'type' => 'QCM',
    ]);

    return redirect()->route('tests.result', $result->id);
}
public function result(Request $request, string $id)
{
    $result = TestResult::where('user_id', $request->user()->id)
        ->with(['test.course', 'test.questions'])
        ->findOrFail($id);

    $answers = $result->answers ?? [];
    $questions = $result->test->questions;

    $correct = 0;
    $correction = [];

    foreach ($questions as $question) {
        $userAnswer = $answers[$question->id] ?? null;
        $isCorrect = $userAnswer === $question->correct_answer;

        if ($isCorrect) {
            $correct++;
        }

        $correction[] = [
            'id' => $question->id,
            'question' => $question->question,
            'options' => $question->options,
            'user_answer' => $userAnswer,
            'correct_answer' => $question->correct_answer,
            'explanation' => $question->explanation,
            'is_correct' => $isCorrect,
        ];
    }

    return Inertia::render('test-result', [
        'result' => [
            'id' => $result->id,
            'title' => $result->test->title,
            'score' => $result->score,
            'score_out_of_20' => round($result->score / 5, 2),
            'correct_count' => $correct,
            'wrong_count' => $questions->count() - $correct,
            'total' => $questions->count(),
            'correction' => $correction,
        ],
    ]);
    
}

public function destroy(Test $test)
{
    $test = Test::whereHas('course.subject', function ($query) {
        $query->where('user_id', auth()->id());
    })->findOrFail($test->id);
    $titreTest = $test->title;
    $test->delete();

    Activite::create([
        'user_id' => auth()->id(),
        'action' => 'Suppression d’un QCM',
        'description' => 'L’étudiant a supprimé le QCM : ' . $titreTest,
        'type' => 'QCM',
    ]);

    return redirect()->route('tests.index')
        ->with('success', 'QCM supprimé avec succès.');
}

}
