import { Head, router } from '@inertiajs/react';
import { ArrowLeft, Check, ChevronDown, X } from 'lucide-react';
import { useState } from 'react';
import { Btn, Chip } from '@/components/campus';

interface Correction {
    id: number;
    question: string;
    options: Record<string, string>;
    user_answer: string | null;
    correct_answer: string;
    explanation: string;
    is_correct: boolean;
}

interface Result {
    id: number;
    title: string;
    score: number;
    score_out_of_20: number;
    correct_count: number;
    wrong_count: number;
    total: number;
    correction: Correction[];
}

function message(score: number) {
    if (score >= 90) return 'Excellent, vous maîtrisez ce cours.';
    if (score >= 70) return 'Très bien, il reste quelques détails.';
    if (score >= 50) return 'Bon début, revoyez les erreurs ci-dessous.';
    return 'Pas encore, relisez le résumé du cours puis recommencez.';
}

function Ring({ value, label }: { value: number; label: string }) {
    const r = 54;
    const circ = 2 * Math.PI * r;

    return (
        <div className="relative size-44 shrink-0">
            <svg viewBox="0 0 140 140" className="size-full -rotate-90" aria-hidden>
                <circle cx="70" cy="70" r={r} fill="none" strokeWidth="14" className="stroke-white/15" />
                <circle
                    cx="70"
                    cy="70"
                    r={r}
                    fill="none"
                    strokeWidth="14"
                    strokeLinecap="round"
                    strokeDasharray={circ}
                    strokeDashoffset={circ * (1 - Math.min(Math.max(value, 0), 100) / 100)}
                    className="stroke-tang"
                />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-4xl leading-none font-extrabold">{label}</span>
                <span className="mt-1 text-sm text-white/70">{value} %</span>
            </div>
        </div>
    );
}

export default function TestResultPage({ result }: { result: Result }) {
    const [onlyWrong, setOnlyWrong] = useState(false);

    const items = result.correction
        .map((item, index) => ({ item, index }))
        .filter(({ item }) => !onlyWrong || !item.is_correct);

    return (
        <>
            <Head title="Résultat du QCM" />

            <div className="min-h-screen bg-canvas font-sans text-ink">
                <header className="rounded-b-[2.5rem] bg-brand-deep text-white">
                    <div className="mx-auto max-w-6xl px-5 pt-6 pb-12 sm:px-8">
                        <Btn variant="onDark" className="!px-4 !py-2" onClick={() => router.visit('/tests')}>
                            <ArrowLeft size={16} />
                            Mes QCM
                        </Btn>

                        <div className="mt-8 flex flex-col items-start gap-8 sm:flex-row sm:items-center">
                            <Ring value={result.score} label={`${result.score_out_of_20}/20`} />

                            <div>
                                <p className="text-sm font-semibold text-white/70">Résultat</p>
                                <h1 className="mt-1 text-3xl font-extrabold tracking-tight">{result.title}</h1>
                                <p className="mt-2 max-w-md text-base leading-7 text-white/80">{message(result.score)}</p>

                                <div className="mt-5 flex flex-wrap gap-2">
                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-sm font-semibold text-brand-deep">
                                        <Check size={15} strokeWidth={3} />
                                        {result.correct_count} correcte{result.correct_count > 1 ? 's' : ''}
                                    </span>
                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-berry px-3 py-1.5 text-sm font-semibold text-white">
                                        <X size={15} strokeWidth={3} />
                                        {result.wrong_count} erreur{result.wrong_count > 1 ? 's' : ''}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </header>

                <main className="mx-auto max-w-6xl px-5 py-10 sm:px-8">
                    <div className="max-w-4xl">
                    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                        <h2 className="text-xl font-bold">Correction</h2>

                        <div className="flex gap-1 rounded-full bg-ink/6 p-1" role="group" aria-label="Filtrer la correction">
                            {[
                                { v: false, label: `Toutes (${result.total})` },
                                { v: true, label: `Erreurs (${result.wrong_count})` },
                            ].map((f) => (
                                <button
                                    key={String(f.v)}
                                    type="button"
                                    onClick={() => setOnlyWrong(f.v)}
                                    aria-pressed={onlyWrong === f.v}
                                    className={`rounded-full px-4 py-1.5 text-sm font-semibold transition ${
                                        onlyWrong === f.v ? 'bg-ink text-white' : 'text-ink/70 hover:bg-white'
                                    }`}
                                >
                                    {f.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {items.length === 0 ? (
                        <p className="rounded-[28px] border-2 border-dashed border-line bg-white px-6 py-12 text-center font-semibold text-brand">
                            Aucune erreur, bravo !
                        </p>
                    ) : (
                        <ol className="space-y-3">
                            {items.map(({ item, index }) => (
                                <li key={`${item.id}-${onlyWrong}`}>
                                    <details
                                        open={!item.is_correct}
                                        className="group overflow-hidden rounded-2xl bg-white ring-1 ring-line open:ring-2 open:ring-ink/15"
                                    >
                                        <summary className="flex cursor-pointer list-none items-center gap-4 p-4 marker:hidden [&::-webkit-details-marker]:hidden">
                                            <span
                                                className={`flex size-8 shrink-0 items-center justify-center rounded-full text-white ${
                                                    item.is_correct ? 'bg-brand' : 'bg-berry'
                                                }`}
                                                aria-label={item.is_correct ? 'Correct' : 'Incorrect'}
                                            >
                                                {item.is_correct ? <Check size={16} strokeWidth={3} /> : <X size={16} strokeWidth={3} />}
                                            </span>
                                            <span className="min-w-0 flex-1 font-bold">
                                                <span className="text-ink/50">{index + 1}. </span>
                                                {item.question}
                                            </span>
                                            <ChevronDown className="shrink-0 text-ink/50 transition group-open:rotate-180" size={20} />
                                        </summary>

                                        <div className="space-y-4 border-t border-line p-4 sm:px-6 sm:pb-6">
                                            <ul className="space-y-2">
                                                {Object.entries(item.options).map(([key, value]) => {
                                                    const isCorrect = key === item.correct_answer;
                                                    const isChosen = key === item.user_answer;
                                                    const wrongChoice = isChosen && !isCorrect;

                                                    return (
                                                        <li
                                                            key={key}
                                                            className={`flex items-center gap-3 rounded-xl px-4 py-3 text-[15px] ${
                                                                isCorrect
                                                                    ? 'bg-brand-soft font-semibold text-brand-deep'
                                                                    : wrongChoice
                                                                      ? 'bg-berry-soft font-semibold text-berry'
                                                                      : 'bg-ink/5 text-ink/70'
                                                            }`}
                                                        >
                                                            <span className="w-5 shrink-0 font-extrabold">{key}</span>
                                                            <span className="flex-1">{value}</span>
                                                            {isCorrect && <Chip tone="brand">Bonne réponse</Chip>}
                                                            {wrongChoice && <Chip tone="berry">Votre réponse</Chip>}
                                                        </li>
                                                    );
                                                })}
                                            </ul>

                                            {item.user_answer === null && (
                                                <p className="text-sm font-semibold text-berry">
                                                    Vous n’avez pas répondu à cette question.
                                                </p>
                                            )}

                                            <div className="rounded-2xl bg-sun-soft p-4">
                                                <p className="text-sm font-bold">Explication</p>
                                                <p className="mt-1 text-[15px] leading-7">
                                                    {item.explanation || 'Aucune explication disponible.'}
                                                </p>
                                            </div>
                                        </div>
                                    </details>
                                </li>
                            ))}
                        </ol>
                    )}

                    <div className="mt-8">
                        <Btn onClick={() => router.visit('/tests')}>Retour à mes QCM</Btn>
                    </div>
                    </div>
                </main>
            </div>
        </>
    );
}