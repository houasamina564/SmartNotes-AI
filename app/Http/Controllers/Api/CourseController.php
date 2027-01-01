<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreCourseRequest;
use App\Http\Requests\UpdateCourseRequest;
use App\Http\Resources\CourseResource;
use App\Models\Course;
use Illuminate\Http\Request;
use App\Jobs\AnalyzeCourse;
class CourseController extends Controller
{
    public function index(Request $request)
    {
        $courses = Course::whereHas('subject', function ($query) use ($request) {
            $query->where('user_id', $request->user()->id);
        })->with('tests')->latest()->get();

        return CourseResource::collection($courses);
    }

    public function store(StoreCourseRequest $request)
    {
        $validated = $request->validated();

        $subject = $request->user()->subjects()
            ->findOrFail($validated['subject_id']);

        $course = $subject->courses()->create($validated);

        AnalyzeCourse::dispatch($course->id);

        return new CourseResource($course);
    }

    public function show(Request $request, string $id)
    {
        $course = Course::whereHas('subject', function ($query) use ($request) {
            $query->where('user_id', $request->user()->id);
        })->with('tests.questions')->findOrFail($id);

        return new CourseResource($course);
    }

    public function update(UpdateCourseRequest $request, string $id)
    {
        $course = Course::whereHas('subject', function ($query) use ($request) {
            $query->where('user_id', $request->user()->id);
        })->findOrFail($id);

        $course->update($request->validated());

        return new CourseResource($course);
    }
    public function analyze(Request $request, string $id)
{
    $course = Course::whereHas('subject', function ($query) use ($request) {
        $query->where('user_id', $request->user()->id);
    })->findOrFail($id);

    AnalyzeCourse::dispatch($course->id);
    $course->update(['analysis_status' => 'queued']);
    return response()->json([
        'message' => 'Course analysis added to queue.',
    ], 202);
}

    public function destroy(Request $request, string $id)
    {
        $course = Course::whereHas('subject', function ($query) use ($request) {
            $query->where('user_id', $request->user()->id);
        })->findOrFail($id);

        $course->delete();

        return response()->json([
            'message' => 'Course deleted successfully.',
        ]);
    }
}
