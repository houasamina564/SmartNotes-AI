<?php

namespace App\Events;

use App\Models\Course;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcastNow;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class CourseAnalysisUpdated implements ShouldBroadcastNow
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public function __construct(
        public Course $course
    ) {}

    public function broadcastOn(): array
    {
        return [
            new PrivateChannel('courses.' . $this->course->subject->user_id),
        ];
    }

    public function broadcastWith(): array
{
    return [
        'course_id' => $this->course->id,
        'title' => $this->course->title,
        'analysis_status' => $this->course->analysis_status,
    ];
}
}
