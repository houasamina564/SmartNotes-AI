<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreSubjectRequest;
use App\Http\Requests\UpdateSubjectRequest;
use App\Http\Resources\SubjectResource;
use Illuminate\Http\Request;

class SubjectController extends Controller
{
    public function index(Request $request)
    {
        $subjects = $request->user()
            ->subjects()
            ->withCount('courses')
            ->latest()
            ->get();

        return SubjectResource::collection($subjects);
    }

    public function store(StoreSubjectRequest $request)
    {
        $subject = $request->user()
            ->subjects()
            ->create($request->validated());

        return new SubjectResource($subject);
    }

    public function show(Request $request, string $id)
    {
        $subject = $request->user()
            ->subjects()
            ->with('courses')
            ->findOrFail($id);

        return new SubjectResource($subject);
    }

    public function update(UpdateSubjectRequest $request, string $id)
    {
        $subject = $request->user()
            ->subjects()
            ->findOrFail($id);

        $subject->update($request->validated());

        return new SubjectResource($subject);
    }

    public function destroy(Request $request, string $id)
    {
        $subject = $request->user()
            ->subjects()
            ->findOrFail($id);

        $subject->delete();

        return response()->json([
            'message' => 'Subject deleted successfully.',
        ]);
    }
}
