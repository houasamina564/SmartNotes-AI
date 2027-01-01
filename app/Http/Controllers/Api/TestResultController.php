<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreTestResultRequest;
use App\Http\Resources\TestResultResource;
use App\Models\Test;
use Illuminate\Http\Request;

class TestResultController extends Controller
{
    public function index(Request $request)
    {
        $results = $request->user()
            ->testResults()
            ->with('test')
            ->latest()
            ->get();

        return TestResultResource::collection($results);
    }

    public function store(StoreTestResultRequest $request)
    {
        $validated = $request->validated();

        $test = Test::whereHas('course.subject', function ($query) use ($request) {
            $query->where('user_id', $request->user()->id);
        })->with('questions')->findOrFail($validated['test_id']);

        $score = 0;
        $total = $test->questions->count();

        foreach ($test->questions as $question) {
            if (
                isset($validated['answers'][$question->id]) &&
                $validated['answers'][$question->id] === $question->correct_answer
            ) {
                $score++;
            }
        }

        $percentage = $total > 0
            ? (int) round(($score / $total) * 100)
            : 0;

        $result = $request->user()->testResults()->create([
            'test_id' => $test->id,
            'score' => $percentage,
            'answers' => $validated['answers'],
            'completed_at' => now(),
        ]);

        return new TestResultResource($result);
    }
}
