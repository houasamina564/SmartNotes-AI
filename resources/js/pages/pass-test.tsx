
import { Head, router } from '@inertiajs/react';
import {
    ArrowLeft,
    ArrowRight,
    Check,
    AlertCircle,
    X,
    ClipboardList,
} from 'lucide-react';
import { useState } from 'react';
import { Btn } from '@/components/campus';

interface Question {
    id: number;
    question: string;
    options: Record<string, string>;
}

interface Test {
    id: number;
    title: string;
    difficulty: string;
    questions: Question[];
}

const optionColors = [
    { idle: 'bg-tang-soft text-[#b84300]', on: 'bg-tang text-ink' },
    { idle: 'bg-sun-soft text-[#7a5a00]', on: 'bg-sun text-ink' },
    { idle: 'bg-azure-soft text-azure', on: 'bg-azure text-white' },
    { idle: 'bg-berry-soft text-berry', on: 'bg-berry text-white' },
];

export default function PassTest({ test }: { test: Test }) {
    const [answers, setAnswers] = useState<Record<number, string>>({});
    const [current, setCurrent] = useState(0);
    const [sending, setSending] = useState(false);
    const [showIncompleteModal, setShowIncompleteModal] = useState(false);

    const total = test.questions.length;
    const question = test.questions[current];
    const answered = Object.keys(answers).length;
    const isLast = current === total - 1;

    const unansweredQuestions = test.questions
        .map((q, index) => ({ ...q, index }))
        .filter((q) => answers[q.id] === undefined);

    const select = (key: string) =>
        setAnswers((prev) => ({ ...prev, [question.id]: key }));

    const finish = () => {
        if (answered !== total) {
            setShowIncompleteModal(true);
            return;
        }

        setSending(true);

        router.post(
            `/tests/${test.id}/submit`,
            { answers },
            { onFinish: () => setSending(false) },
        );
    };

    const goToQuestion = (index: number) => {
        setCurrent(index);
        setShowIncompleteModal(false);
    };

    return (
        <>
            <Head title={test.title} />

            <div className="min-h-screen bg-canvas font-sans text-ink">
                {/* Barre du haut + progression */}
                <header className="rounded-b-[2rem] bg-brand-deep text-white">
                    <div className="mx-auto max-w-6xl px-5 pt-5 pb-6 sm:px-8">
                        <div className="flex items-center justify-between gap-4">
                            <Btn
                                variant="onDark"
                                className="!px-4 !py-2"
                                onClick={() => router.visit('/tests')}
                            >
                                <ArrowLeft size={16} />
                                Quitter
                            </Btn>

                            <p className="min-w-0 flex-1 truncate text-center font-bold">
                                {test.title}
                            </p>

                            <p className="shrink-0 text-sm text-white/75">
                                {answered}/{total}
                            </p>
                        </div>

                        <nav className="mt-5 flex gap-2" aria-label="Questions">
                            {test.questions.map((q, i) => {
                                const done = answers[q.id] !== undefined;

                                return (
                                    <button
                                        key={q.id}
                                        type="button"
                                        onClick={() => setCurrent(i)}
                                        aria-label={`Question ${i + 1}${done ? ', répondue' : ''}`}
                                        aria-current={i === current ? 'step' : undefined}
                                        className="group flex-1 py-2"
                                    >
                                        <span
                                            className={`block h-2 rounded-full transition ${
                                                i === current
                                                    ? 'bg-white'
                                                    : done
                                                      ? 'bg-tang'
                                                      : 'bg-white/20 group-hover:bg-white/40'
                                            }`}
                                        />
                                    </button>
                                );
                            })}
                        </nav>
                    </div>
                </header>

                <main className="mx-auto grid max-w-6xl gap-6 px-5 py-8 sm:px-8 lg:grid-cols-5">
                    {/* Question */}
                    <section className="rounded-[28px] bg-brand p-7 text-white sm:p-9 lg:sticky lg:top-6 lg:col-span-2 lg:self-start">
                        <p className="inline-flex rounded-full bg-white/15 px-3 py-1 text-sm font-semibold">
                            Question {current + 1} sur {total}
                        </p>

                        <h2 className="mt-5 text-2xl leading-snug font-bold">
                            {question.question}
                        </h2>
                    </section>

                    {/* Réponses */}
                    <section className="lg:col-span-3">
                        <div
                            role="radiogroup"
                            aria-label="Réponses"
                            className="space-y-3"
                        >
                            {Object.entries(question.options).map(
                                ([key, value], i) => {
                                    const selected = answers[question.id] === key;
                                    const col = optionColors[i % optionColors.length];

                                    return (
                                        <button
                                            key={key}
                                            type="button"
                                            role="radio"
                                            aria-checked={selected}
                                            onClick={() => select(key)}
                                            className={`flex w-full items-center gap-4 rounded-2xl p-4 text-left transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
                                                selected
                                                    ? 'bg-white ring-2 ring-ink'
                                                    : 'bg-white ring-1 ring-line hover:ring-ink/40'
                                            }`}
                                        >
                                            <span
                                                className={`flex size-11 shrink-0 items-center justify-center rounded-xl text-lg font-extrabold ${
                                                    selected ? col.on : col.idle
                                                }`}
                                            >
                                                {key}
                                            </span>

                                            <span className="flex-1 text-base leading-6 font-medium">
                                                {value}
                                            </span>

                                            {selected && (
                                                <Check
                                                    size={20}
                                                    className="shrink-0"
                                                    strokeWidth={3}
                                                />
                                            )}
                                        </button>
                                    );
                                },
                            )}
                        </div>

                        <div className="mt-8 flex items-center justify-between gap-3">
                            <Btn
                                variant="ghost"
                                disabled={current === 0}
                                onClick={() => setCurrent((c) => c - 1)}
                            >
                                <ArrowLeft size={16} />
                                Précédente
                            </Btn>

                            {isLast ? (
                                <Btn onClick={finish} disabled={sending}>
                                    {sending ? 'Envoi…' : 'Terminer le QCM'}
                                </Btn>
                            ) : (
                                <Btn
                                    variant="secondary"
                                    onClick={() => setCurrent((c) => c + 1)}
                                >
                                    Suivante
                                    <ArrowRight size={16} />
                                </Btn>
                            )}
                        </div>
                    </section>
                </main>
            </div>

            {/* Modal questions non répondues */}
            {showIncompleteModal && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-[#082f32]/60 p-4 backdrop-blur-sm"
                    onClick={() => setShowIncompleteModal(false)}
                >
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="incomplete-title"
                        className="w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Modal header */}
                        <div className="relative bg-brand-deep px-6 py-7 text-white">
                            <button
                                type="button"
                                onClick={() => setShowIncompleteModal(false)}
                                aria-label="Fermer"
                                className="absolute top-4 right-4 rounded-full p-2 text-white/70 transition hover:bg-white/10 hover:text-white"
                            >
                                <X size={20} />
                            </button>

                            <div className="flex size-12 items-center justify-center rounded-2xl bg-tang/20 text-tang">
                                <AlertCircle size={27} />
                            </div>

                            <h2
                                id="incomplete-title"
                                className="mt-4 text-xl font-extrabold"
                            >
                                QCM incomplet !
                            </h2>

                            <p className="mt-2 text-sm leading-6 text-white/70">
                                Vous n'avez pas encore répondu à toutes les
                                questions. Complétez-les avant de terminer
                                votre test.
                            </p>
                        </div>

                        {/* Modal content */}
                        <div className="p-6">
                            <div className="flex items-center justify-between rounded-2xl bg-tang-soft p-4">
                                <div>
                                    <p className="text-sm font-bold text-ink">
                                        Questions restantes
                                    </p>
                                    <p className="mt-1 text-xs text-ink/60">
                                        Réponses manquantes
                                    </p>
                                </div>

                                <span className="flex size-12 items-center justify-center rounded-xl bg-tang text-lg font-extrabold text-white">
                                    {unansweredQuestions.length}
                                </span>
                            </div>

                            <p className="mt-5 text-sm font-bold text-ink">
                                Questions sans réponse :
                            </p>

                            <div className="mt-3 flex flex-wrap gap-2">
                                {unansweredQuestions.map((q) => (
                                    <button
                                        key={q.id}
                                        type="button"
                                        onClick={() => goToQuestion(q.index)}
                                        className="flex h-10 min-w-10 items-center justify-center rounded-xl border border-tang/30 bg-tang-soft px-3 text-sm font-bold text-[#b84300] transition hover:bg-tang hover:text-white"
                                        title={`Aller à la question ${q.index + 1}`}
                                    >
                                        {q.index + 1}
                                    </button>
                                ))}
                            </div>

                            <div className="mt-6 flex flex-col gap-3">
                                <button
                                    type="button"
                                    onClick={() =>
                                        goToQuestion(unansweredQuestions[0].index)
                                    }
                                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-tang px-5 py-3 font-bold text-white transition hover:bg-orange-600"
                                >
                                    <ClipboardList size={18} />
                                    Répondre aux questions
                                </button>

                                <button
                                    type="button"
                                    onClick={() => setShowIncompleteModal(false)}
                                    className="w-full rounded-xl border border-line px-5 py-3 text-sm font-bold text-ink transition hover:bg-canvas"
                                >
                                    Continuer le QCM
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
