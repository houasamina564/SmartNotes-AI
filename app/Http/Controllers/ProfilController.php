<?php

namespace App\Http\Controllers;

use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ProfilController extends Controller
{
    public function show(Request $request): Response
    {
        $profile = $request->user()->profile;

        return Inertia::render('profil', [
            'profil' => [
                'universite' => $profile?->universite ?? '',
                'specialite' => $profile?->specialite ?? '',
                'niveau' => $profile?->niveau ?? '',
                'annee_universitaire' => $profile?->annee_universitaire ?? '',
            ],
        ]);
    }

    public function update(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'universite' => ['required', 'string', 'max:255'],
            'specialite' => ['required', 'string', 'max:255'],
            'niveau' => ['required', 'string', 'max:50'],
            'annee_universitaire' => ['required', 'string', 'max:20'],
        ]);

        $request->user()->profile()->updateOrCreate([], $data);

        return back();
    }
}