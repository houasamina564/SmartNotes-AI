<?php

namespace App\Ai\Tools;

use App\Models\Course;
use Illuminate\Contracts\JsonSchema\JsonSchema;
use Laravel\Ai\Contracts\Tool;
use Laravel\Ai\Tools\Request;
use Stringable;

class SearchCourseContent implements Tool
{
    public function description(): Stringable|string
    {
        return 'Search for a specific concept or keyword inside a course content and return matching excerpts.';
    }

    public function schema(JsonSchema $schema): array
    {
        return [
            'course_id' => $schema->integer()
                ->description('The ID of the course to search in.')
                ->required(),

            'keyword' => $schema->string()
                ->description('The concept or keyword to search for.')
                ->required(),
        ];
    }

    
public function handle(Request $request): Stringable|string
{
    $courseId = (int) $request->integer('course_id');
    $keyword = trim((string) $request->string('keyword'));

    $course = Course::find($courseId);

    if (! $course) {
        return 'Course not found.';
    }

    $content = trim($course->content ?? '');
    $summary = trim($course->summary ?? '');

    // Utiliser le résumé si le contenu est trop court
    if (strlen($content) < 200) {
        $content = $summary ?: $content;
    }

    if ($content === '') {
        return 'No course content available.';
    }

    $position = stripos($content, $keyword);

    if ($position === false || $keyword === '') {
        return substr($content, 0, 4000);
    }

    $start = max(0, $position - 200);

    return substr($content, $start, 4000);
}

}
