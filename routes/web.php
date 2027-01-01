<?php
use App\Http\Controllers\TestsController;
use App\Http\Controllers\MatiereController;
use App\Http\Controllers\CoursController;

use App\Models\Course;
use App\Models\Subject;
use App\Models\Test;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use App\Http\Controllers\AdminController;
use App\Http\Controllers\Admin\EtudiantController;
use App\Http\Controllers\Admin\ActiviteController;
use App\Http\Controllers\ProfilController;
use App\Http\Controllers\Admin\ProfilController as AdminProfilController;


// Page d'accueil
Route::redirect('/', '/login');

Route::get('/home', function () {
    return Inertia::render('welcome');
})->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
   
    // Dashboard personnalisé
    Route::get('/dashboard', function () {
        $user = auth()->user();

        $matieres = $user->subjects()
            ->withCount('courses')
            ->orderBy('name')
            ->get();

        return Inertia::render('dashboard', [
            'matieres' => $matieres,
            'totalMatieres' => $matieres->count(),

            'totalCours' => Course::whereHas('subject', function ($query) use ($user) {
                $query->where('user_id', $user->id);
            })->count(),

            'totalTests' => Test::whereHas('course.subject', function ($query) use ($user) {
                $query->where('user_id', $user->id);
            })->count(),
        ]);
    })->name('dashboard');

    // Profil
    Route::get('/profil', [ProfilController::class, 'show'])
        ->name('profil');

    Route::put('/profil', [ProfilController::class, 'update'])
        ->name('profil.update');

    // Matières
    Route::get('/matieres', [MatiereController::class, 'index'])
        ->name('matieres.index');

    Route::post('/matieres', [MatiereController::class, 'store'])
        ->name('matieres.store');

    Route::put('/matieres/{id}', [MatiereController::class, 'update'])
        ->name('matieres.update');

    Route::delete('/matieres/{id}', [MatiereController::class, 'destroy'])
        ->name('matieres.destroy');

    //// Cours
Route::get('/cours', [CoursController::class, 'index'])
    ->name('cours.index');

Route::post('/cours', [CoursController::class, 'store'])
    ->name('cours.store');

Route::put('/cours/{id}', [CoursController::class, 'update'])
    ->name('cours.update');

Route::delete('/cours/{id}', [CoursController::class, 'destroy'])
    ->name('cours.destroy');
    // Tests qsm
     Route::get('/tests', [TestsController::class, 'index'])
    ->name('tests.index');
    Route::post('/tests/generate', [TestsController::class, 'generate'])
    ->name('tests.generate');
    Route::get('/tests/{test}/passer', [TestsController::class, 'show'])
    ->name('tests.show');

Route::post('/tests/{test}/submit', [TestsController::class, 'submit'])
    ->name('tests.submit');

Route::get('/resultats/{result}', [TestsController::class, 'result'])
    ->name('tests.result');
    Route::delete('/tests/{test}', [TestsController::class, 'destroy'])->name('tests.destroy');
}

);
Route::get('/courses/{course}/stream-summary', function (\App\Models\Course $course) {
    abort_unless($course->subject->user_id === auth()->id(), 403);

    return (new \App\Ai\Agents\CourseSummaryStreamer)->stream(
        mb_substr((string) $course->content, 0, 6000),
        provider: \Laravel\Ai\Enums\Lab::Ollama,
        model: 'llama3.2:3b',
    );
})->middleware('auth')->name('courses.stream-summary');

// Espace Administrateur
Route::middleware(['auth', 'verified', 'admin'])
    ->prefix('admin')
    ->name('admin.')
    ->group(function () {
        Route::get('/dashboard', [AdminController::class, 'index'])
            ->name('dashboard');

        Route::get('/etudiants', [EtudiantController::class, 'index'])
            ->name('etudiants');
            Route::get('/etudiants/{id}', [EtudiantController::class, 'show'])
    ->name('etudiants.show');

Route::patch('/etudiants/{id}/status', [EtudiantController::class, 'toggleStatus'])
    ->name('etudiants.status');

Route::delete('/etudiants/{id}', [EtudiantController::class, 'destroy'])
    ->name('etudiants.destroy');
   
    Route::get('/activites', [ActiviteController::class, 'index'])
    ->name('activites');
    Route::get('/profil', [AdminProfilController::class, 'index'])
    ->name('profil');

Route::put('/profil', [AdminProfilController::class, 'update'])
    ->name('profil.update');

Route::put('/profil/password', [AdminProfilController::class, 'updatePassword'])
    ->name('profil.password');
 });

require __DIR__.'/settings.php';

Route::middleware('auth')->group(function () {
    Route::get('/messages/{user?}', [\App\Http\Controllers\MessageController::class, 'index']);
    Route::post('/messages/{user}', [\App\Http\Controllers\MessageController::class, 'store']);
});

Route::middleware('auth')->group(function () {
    Route::get('/chat', [\App\Http\Controllers\ChatController::class, 'users']);
    Route::get('/chat/{user}', [\App\Http\Controllers\ChatController::class, 'show']);
    Route::post('/chat/{user}', [\App\Http\Controllers\ChatController::class, 'store']);
});

Route::middleware('auth')->get('/alerts', function (\Illuminate\Http\Request $request) {
    $me = $request->user();
    $admin = ($me->getAttributes()['role'] ?? null) === 'admin' || ! empty($me->getAttributes()['is_admin']);

    $messages = \App\Models\Message::where('receiver_id', $me->id)->whereNull('read_at')->latest('id')->get();
    $names = \App\Models\User::whereIn('id', $messages->pluck('sender_id'))->pluck('name', 'id');

    return [
        'messages' => $messages->groupBy('sender_id')->map(fn ($list, $id) => [
            'id' => $id,
            'text' => ($names[$id] ?? 'Utilisateur').' vous a envoyé '.$list->count().' message(s)',
        ])->values(),
        'users' => $admin
            ? \App\Models\User::whereKeyNot($me->id)->where('created_at', '>=', now()->subDays(7))->latest('id')->get(['id', 'name'])
            : [],
    ];
});
