<?php

namespace App\Http\Controllers;
use App\Models\Activite;
use App\Models\Course;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Illuminate\Support\Facades\Storage;
use Smalot\PdfParser\Parser as PdfParser;
use PhpOffice\PhpWord\IOFactory;
use App\Jobs\AnalyzeCourse;
use Symfony\Component\Process\Process;
class CoursController extends Controller
{
  // Afficher les cours
    public function index(Request $request)
    {
        $user = $request->user();

        $cours = Course::whereHas('subject', function ($query) use ($user) {
            $query->where('user_id', $user->id);
        })
        ->with('subject:id,name')
        ->latest()
        ->get();

        $matieres = $user->subjects()
            ->select('id', 'name')
            ->orderBy('name')
            ->get();

        return Inertia::render('cours', [
            'cours' => $cours,
            'matieres' => $matieres,
        ]);
    }

    // Ajouter un cours
   public function store(Request $request)
{
    $validated = $request->validate([
        'subject_id' => [
            'required',
            Rule::exists('subjects', 'id')
                ->where('user_id', $request->user()->id),
        ],
        'title' => 'required|string|max:255',
        'content' => 'nullable|string|required_without:file',
        'file' => 'nullable|file|mimes:pdf,txt,doc,docx|max:20480|required_without:content',
    ]);

    $filePath = null;
    $content = $validated['content'] ?? '';

    if ($request->hasFile('file')) {
        $file = $request->file('file');

        $filePath = $file->store(
            'courses/' . $request->user()->id,
            'local'
        );

        $extension = strtolower($file->getClientOriginalExtension());

        $content = $this->extractText($filePath, $extension);
    }

    if (empty(trim($content))) {
        return back()->withErrors([
            'file' => 'Le fichier ne contient aucun texte exploitable.',
        ]);
    }

    $course = $request->user()->subjects()
        ->findOrFail($validated['subject_id'])
        ->courses()
        ->create([
            'title' => $validated['title'],
            'content' => $content,
            'file_path' => $filePath,
            'summary' => null,
            'status' => 'to_review',
            'analysis_status' => 'queued',
        ]);

    Activite::create([
        'user_id' => $request->user()->id,
        'action' => 'Ajout d’un cours',
        'description' => 'L’étudiant a ajouté le cours : ' . $course->title,
        'type' => 'Cours',
    ]);

    AnalyzeCourse::dispatch($course->id);

    return redirect()->route('cours.index')
        ->with('success', 'Cours ajouté. Analyse en cours.');
}

private function extractText(string $path, string $extension): string
{
    $fullPath = Storage::disk('local')->path($path);

    if ($extension === 'pdf') {
        $parser = new PdfParser();
        $text = $parser->parseFile($fullPath)->getText();

        // PDF normal: extraction directe
        if (!empty(trim($text))) {
            return $text;
        }

        // PDF scanné: OCR avec Tesseract
        $tempDir = sys_get_temp_dir() . '/smartnotes-ocr-' . uniqid();
        mkdir($tempDir, 0700, true);

        try {
            $prefix = $tempDir . '/page';

            $process = new Process([
                'pdftoppm',
                '-r', '200',
                '-png',
                $fullPath,
                $prefix,
            ]);

            $process->setTimeout(180);
            $process->mustRun();

            $images = glob($prefix . '-*.png');
            natsort($images);

            $pagesText = [];

            foreach ($images as $image) {
                $ocr = new Process([
                    'tesseract',
                    $image,
                    'stdout',
                    '-l', 'fra+eng',
                    '--psm', '3',
                ]);

                $ocr->setTimeout(120);
                $ocr->mustRun();

                $pagesText[] = $ocr->getOutput();
            }

            return trim(implode("\n", $pagesText));

        } finally {
            foreach (glob($tempDir . '/*') as $file) {
                unlink($file);
            }

            rmdir($tempDir);
        }
    }

    if ($extension === 'txt') {
        return file_get_contents($fullPath);
    }

    if (in_array($extension, ['doc', 'docx'])) {
        $phpWord = IOFactory::load($fullPath);
        $text = '';

        foreach ($phpWord->getSections() as $section) {
            foreach ($section->getElements() as $element) {
                if (method_exists($element, 'getText')) {
                    $text .= $element->getText() . "\n";
                }
            }
        }

        return $text;
    }

    throw new \RuntimeException('Format de fichier non supporté.');
}


    // Modifier un cours
   public function update(Request $request, Course $cours)
{
    abort_unless($cours->user_id === auth()->id(), 403);

    $data = $request->validate([
        'subject_id' => 'required|exists:subjects,id',
        'title'      => 'required|string|max:255',
        'content'    => 'nullable|string',
        'status'     => 'required|in:to_review,mastered',
        'file'       => 'nullable|file|mimes:pdf,doc,docx,txt|max:20480',
    ]);

    $contentChanged = ($data['content'] ?? null) !== $cours->content;
    $fileChanged = $request->hasFile('file');

    if ($fileChanged) {
        if ($cours->file_path) {
            Storage::disk('public')->delete($cours->file_path);
        }
        $data['file_path'] = $request->file('file')->store('cours', 'public');
    }

    // Ken el contenu wala el fichier tbaddel: nfassakhou el résumé el 9dim
   if ($contentChanged || $fileChanged) {
    $data['summary'] = null;
    $data['key_points'] = null;
    $data['important_concepts'] = null;
    $data['unclear_points'] = null;
    $data['analysis_status'] = 'idle';
    $data['analyzed_at'] = null;
}

    unset($data['file']);
    $cours->update($data);

    Activite::create([
        'user_id' => $request->user()->id,
        'action' => 'Modification d’un cours',
        'description' => 'L’étudiant a modifié le cours : ' . $cours->title,
        'type' => 'Cours',
    ]);

    return back();
}

    // Supprimer un cours
    public function destroy(Request $request, int $id)
{
    $course = Course::whereHas('subject', function ($query) use ($request) {
        $query->where('user_id', $request->user()->id);
    })->findOrFail($id);

    $titreCours = $course->title;

    $course->delete();

    Activite::create([
        'user_id' => $request->user()->id,
        'action' => 'Suppression d’un cours',
        'description' => 'L’étudiant a supprimé le cours : ' . $titreCours,
        'type' => 'Cours',
    ]);

    return redirect()->route('cours.index')
        ->with('success', 'Cours supprimé avec succès.');
}  //
}
