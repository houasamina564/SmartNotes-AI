<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateCourseRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'title' => 'sometimes|required|string|max:255',
            'content' => 'sometimes|nullable|string',
            'file_path' => 'sometimes|nullable|string',
            'summary' => 'sometimes|nullable|string',
            'status' => 'sometimes|in:to_review,mastered',
        ];
    }
}
