<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreTestRequest;
use App\Http\Requests\UpdateTestRequest;
use App\Http\Resources\TestResource;
use App\Models\Test;
use App\Models\Course;
use Illuminate\Http\Request;
use App\Models\Question;
use App\Services\OllamaService;
use Illuminate\Support\Facades\DB;

class TestController extends Controller
{
    public function index(Request $request)
    {
        $tests = Test::whereHas('course.subject', function ($query) use ($request) {
            $query->where('user_id', $request->user()->id);
        })->with('questions')->latest()->get();

        return TestResource::collection($tests);
    }

    public function store(StoreTestRequest $request)
    {
        $validated = $request->validated();

        $course = Course::whereHas('subject', function ($query) use ($request) {
            $query->where('user_id', $request->user()->id);
        })->findOrFail($validated['course_id']);

        $test = $course->tests()->create([
            'title' => $validated['title'],
            'difficulty' => $validated['difficulty'],
        ]);

        return new TestResource($test);
    }

    public function show(Request $request, string $id)
    {
        $test = Test::whereHas('course.subject', function ($query) use ($request) {
            $query->where('user_id', $request->user()->id);
        })->with('questions')->findOrFail($id);

        return new TestResource($test);
    }

    public function update(UpdateTestRequest $request, string $id)
    {
        $test = Test::whereHas('course.subject', function ($query) use ($request) {
            $query->where('user_id', $request->user()->id);
        })->findOrFail($id);

        $test->update($request->validated());

        return new TestResource($test);
    }

    public function destroy(Request $request, string $id)
    {
        $test = Test::whereHas('course.subject', function ($query) use ($request) {
            $query->where('user_id', $request->user()->id);
        })->findOrFail($id);

        $test->delete();

        return response()->json([
            'message' => 'Test deleted successfully.',
        ]);
    }
    
    public function generate(Request $request, string $id, OllamaService $ollama)
{
    $validated = $request->validate([
        'difficulty' => 'required|in:easy,medium,hard',
    ]);

    $course = Course::whereHas('subject', function ($query) use ($request) {
        $query->where('user_id', $request->user()->id);
    })->findOrFail($id);

    if (empty($course->summary)) {
        return response()->json([
            'message' => 'Le cours doit être résumé avant de générer un QCM.',
        ], 422);
    }

    $questions = $ollama->generateQuestions(
        $course->summary,
        $validated['difficulty']
    );

    return DB::transaction(function () use ($course, $validated, $questions) {

        $test = $course->tests()->create([
            'title' => 'QCM - ' . $course->title,
            'difficulty' => $validated['difficulty'],
        ]);

        foreach ($questions as $question) {
            $test->questions()->create($question);
        }

        return response()->json([
            'message' => 'QCM generated successfully.',
            'test' => $test->load('questions'),
        ], 201);
    });
}
}
