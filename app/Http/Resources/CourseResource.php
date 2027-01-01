<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class CourseResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'subject_id' => $this->subject_id,
            'title' => $this->title,
            'content' => $this->content,
            'file_path' => $this->file_path,
            'summary' => $this->summary,
            'status' => $this->status,
            'tests' => TestResource::collection($this->whenLoaded('tests')),
        ];
    }
}
