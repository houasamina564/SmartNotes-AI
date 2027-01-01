<?php

namespace App\Http\Controllers;

use App\Models\Subject;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use App\Models\Activite;

class MatiereController extends Controller
{
    // Afficher les matières de l'étudiant connecté
    public function index(): Response
    {
        $matieres = auth()->user()
            ->subjects()
            ->with('courses')
            ->orderBy('name')
            ->get();

        return Inertia::render('matieres', [
            'matieres' => $matieres,
        ]);
    }

    // Ajouter une matière
    // Ajouter une matière
public function store(Request $request)
{
    $validated = $request->validate([
        'name' => 'required|string|max:255',
        'description' => 'nullable|string',
    ]);

    $matiere = $request->user()->subjects()->create($validated);

    Activite::create([
        'user_id' => $request->user()->id,
        'action' => 'Ajout d’une matière',
        'description' => 'L’étudiant a ajouté la matière : ' . $matiere->name,
        'type' => 'Matière',
    ]);

    return redirect()
        ->route('matieres.index')
        ->with('success', 'Matière ajoutée avec succès.');
}

    // Modifier une matière
    public function update(Request $request, int $id)
{
    $validated = $request->validate([
        'name' => 'required|string|max:255',
        'description' => 'nullable|string',
    ]);

    $matiere = $request->user()
        ->subjects()
        ->findOrFail($id);

    $matiere->update($validated);

    Activite::create([
        'user_id' => $request->user()->id,
        'action' => 'Modification d’une matière',
        'description' => 'L’étudiant a modifié la matière : ' . $matiere->name,
        'type' => 'Matière',
    ]);

    return redirect()
        ->route('matieres.index')
        ->with('success', 'Matière modifiée avec succès.');
}

    // Supprimer une matière
    public function destroy(Request $request, int $id)
{
    $matiere = $request->user()
        ->subjects()
        ->findOrFail($id);

    $nomMatiere = $matiere->name;

    $matiere->delete();

    Activite::create([
        'user_id' => $request->user()->id,
        'action' => 'Suppression d’une matière',
        'description' => 'L’étudiant a supprimé la matière : ' . $nomMatiere,
        'type' => 'Matière',
    ]);

    return redirect()
        ->route('matieres.index')
        ->with('success', 'Matière supprimée avec succès.');
}
}
