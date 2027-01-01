<?php
use App\Http\Controllers\Api\AuthController;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\SubjectController;
use App\Http\Controllers\Api\CourseController;
use App\Http\Controllers\Api\TestController;
use App\Http\Controllers\Api\TestResultController;
use App\Http\Controllers\Api\JobCourseController;
     Route::post('/login', [AuthController::class, 'login']);
Route::middleware('auth:sanctum')->group(function () {
     Route::post('/logout', [AuthController::class, 'logout']);
    Route::apiResource('subjects', SubjectController::class);
    Route::apiResource('courses', CourseController::class);
   Route::apiResource('tests', TestController::class)->names([
    'index' => 'api.tests.index',
    'store' => 'api.tests.store',
    'show' => 'api.tests.show',
    'update' => 'api.tests.update',
    'destroy' => 'api.tests.destroy',
]);
    Route::post('/courses/{id}/generate-test', [TestController::class, 'generate']);
    
    Route::get('/test-results', [TestResultController::class, 'index']);
    Route::post('/test-results', [TestResultController::class, 'store']);
     Route::post('/courses/{id}/analyze', [CourseController::class, 'analyze']);
     Route::post('/courses/{id}/generate-test', [TestController::class, 'generate']);
    Route::get('/tests/{id}/questions', [TestController::class, 'questions']);
    Route::post('/tests/{id}/submit', [TestController::class, 'submit']);
});
