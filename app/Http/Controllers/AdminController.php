<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\Course;
use App\Models\Subject;
use App\Models\Test;
use Inertia\Inertia;

class AdminController extends Controller
{
    public function index()
    {
        return Inertia::render('admin/dashboard', [
            'totalEtudiants' => User::where('role', 'student')->count(),
            'totalMatieres' => Subject::count(),
            'totalCours' => Course::count(),
            'totalQCM' => Test::count(),

            'derniersEtudiants' => User::where('role', 'student')
                ->latest()
                ->take(5)
                ->get(['id', 'name', 'email', 'created_at']),
        ]);
    }
}