<?php

namespace App\Services;

use Smalot\PdfParser\Parser as PdfParser;
use PhpOffice\PhpWord\IOFactory;
use Illuminate\Http\UploadedFile;
use RuntimeException;

class DocumentTextExtractor
{
    public function extract(UploadedFile $file): string
    {
        $extension = strtolower($file->getClientOriginalExtension());

        if ($extension === 'pdf') {
            $parser = new PdfParser();
            $pdf = $parser->parseFile($file->getRealPath());

            return trim($pdf->getText());
        }

        if (in_array($extension, ['docx', 'doc'])) {
            $document = IOFactory::load($file->getRealPath());

            return trim($this->extractWordText($document));
        }

        if ($extension === 'txt') {
            return trim(file_get_contents($file->getRealPath()));
        }

        throw new RuntimeException('Format de fichier non supporté.');
    }

    private function extractWordText($document): string
    {
        $text = '';

        foreach ($document->getSections() as $section) {
            foreach ($section->getElements() as $element) {
                if (method_exists($element, 'getText')) {
                    $text .= $element->getText() . "\n";
                }
            }
        }

        return $text;
    }
}
