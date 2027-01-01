<?php

namespace App\Http\Controllers\Admin;
use App\Models\Course;
use App\Models\Test;
use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;

class EtudiantController extends Controller
{
    // Liste des étudiants
    public function index(Request $request)
    {
        $search = $request->input('search');

        $etudiants = User::where('role', 'student')
            ->when($search, function ($query, $search) {
                $query->where(function ($q) use ($search) {
                    $q->where('name', 'like', "%{$search}%")
                      ->orWhere('email', 'like', "%{$search}%");
                });
            })
            ->latest()
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('admin/etudiants', [
            'etudiants' => $etudiants,
            'filters' => [
                'search' => $search,
            ],
        ]);
    }

    // Voir les informations d'un étudiant
    public function show($id)
{
    $etudiant = User::where('role', 'student')
        ->withCount(['subjects', 'testResults'])
        ->findOrFail($id);

    $totalCours = Course::whereHas('subject', function ($query) use ($id) {
        $query->where('user_id', $id);
    })->count();

    $totalQCM = Test::whereHas('course.subject', function ($query) use ($id) {
        $query->where('user_id', $id);
    })->count();

    return Inertia::render('admin/etudiant-show', [
        'etudiant' => [
            'id' => $etudiant->id,
            'name' => $etudiant->name,
            'email' => $etudiant->email,
            'is_active' => $etudiant->is_active,
            'created_at' => $etudiant->created_at,
            'total_matieres' => $etudiant->subjects_count,
            'total_cours' => $totalCours,
            'total_qcm' => $totalQCM,
            'total_tests_effectues' => $etudiant->test_results_count,
        ],
    ]);
}

    // Activer ou désactiver un compte
    public function toggleStatus($id)
    {
        $etudiant = User::where('role', 'student')
            ->findOrFail($id);

        $etudiant->is_active = !$etudiant->is_active;
        $etudiant->save();

        return redirect()->back()->with(
            'success',
            $etudiant->is_active
                ? 'Compte étudiant activé avec succès.'
                : 'Compte étudiant désactivé avec succès.'
        );
    }

    // Supprimer définitivement un étudiant
    public function destroy($id)
    {
        $etudiant = User::where('role', 'student')
            ->findOrFail($id);

        $etudiant->delete();

        return redirect()->route('admin.etudiants')
            ->with('success', 'Étudiant supprimé avec succès.');
    }
}
