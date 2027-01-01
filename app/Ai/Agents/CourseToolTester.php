<?php

namespace App\Ai\Agents;

use App\Ai\Tools\SearchCourseContent;
use Laravel\Ai\Contracts\Agent;
use Laravel\Ai\Contracts\HasTools;
use Laravel\Ai\Promptable;
use Stringable;

class CourseToolTester implements Agent, HasTools
{
    use Promptable;

    public function instructions(): Stringable|string
    {
        return 'You are a course assistant. Use the SearchCourseContent tool when asked to search a course.';
    }

    public function tools(): iterable
    {
        return [
            new SearchCourseContent(),
        ];
    }
}
