
import { Head, router, useForm } from '@inertiajs/react';
import {
    BookOpen,
    ClipboardList,
    Loader2,
    Play,
    Plus,
    Sparkles,
    Trash2,
    ChevronDown,
    ChevronRight,
    Search,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

import {
    Btn,
    Chip,
    Confirm,
    Empty,
    Field,
    IconBtn,
    Modal,
    Page,
    colorFor,
    fieldClass,
} from '@/components/campus';

interface Matiere {
    id: number;
    name: string;
}

interface Cours {
    id: number;
    title: string;
    subject?: Matiere;
}

interface Test {
    id: number;
    title: string;
    difficulty: 'easy' | 'medium' | 'hard';
    questions_count: number;
    generation_status: 'queued' | 'processing' | 'completed' | 'failed';
    generation_error?: string | null;
    course?: {
        id: number;
        title: string;
        subject?: Matiere;
    };
    created_at: string;
}

interface Props {
    cours: Cours[];
    tests: Test[];
}

type State = 'pending' | 'ready' | 'failed';

interface CourseGroup {
    id: number;
    title: string;
    tests: Test[];
}

interface SubjectGroup {
    id: number;
    name: string;
    courses: CourseGroup[];
}

const levels = [
    { value: 'easy', label: 'Facile' },
    { value: 'medium', label: 'Moyen' },
    { value: 'hard', label: 'Difficile' },
] as const;

const levelLabel = {
    easy: 'Facile',
    medium: 'Moyen',
    hard: 'Difficile',
};

function stateOf(t: Test): State {
    if (t.questions_count > 0 || t.generation_status === 'completed') {
        return 'ready';
    }

    if (t.generation_status === 'failed') {
        return 'failed';
    }

    return 'pending';
}

export default function TestsPage({
    cours = [],
    tests = [],
}: Props) {
    const [open, setOpen] = useState(false);
    const [deleting, setDeleting] = useState<Test | null>(null);
    const [busy, setBusy] = useState(false);
    const [search, setSearch] = useState('');
    const [expanded, setExpanded] = useState<number[]>([]);

    const form = useForm({
        course_id: '',
        difficulty: 'medium',
    });

    const pendingCount = tests.filter(
        (t) => stateOf(t) === 'pending',
    ).length;

    const readyCount = tests.filter(
        (t) => stateOf(t) === 'ready',
    ).length;

    // Actualisation automatique pendant la génération
    useEffect(() => {
        if (pendingCount === 0) return;

        const id = setInterval(
            () => router.reload({ only: ['tests'] }),
            4000,
        );

        return () => clearInterval(id);
    }, [pendingCount]);

    // Organisation : Matière -> Cours -> QCM
    const groups = useMemo(() => {
        const courseMap = new Map<number, CourseGroup & {
            subject?: Matiere;
        }>();

        // Ajouter tous les cours, même ceux sans QCM
        cours.forEach((course) => {
            courseMap.set(course.id, {
                id: course.id,
                title: course.title,
                subject: course.subject,
                tests: [],
            });
        });

        // Ajouter les QCM dans leurs cours
        tests.forEach((test) => {
            if (!test.course) return;

            if (!courseMap.has(test.course.id)) {
                courseMap.set(test.course.id, {
                    id: test.course.id,
                    title: test.course.title,
                    subject: test.course.subject,
                    tests: [],
                });
            }

            courseMap.get(test.course.id)!.tests.push(test);
        });

        // Regrouper les cours par matière
        const subjectMap = new Map<number, SubjectGroup>();

        Array.from(courseMap.values()).forEach((course) => {
            const subjectId = course.subject?.id ?? 0;
            const subjectName = course.subject?.name ?? 'Sans matière';

            if (!subjectMap.has(subjectId)) {
                subjectMap.set(subjectId, {
                    id: subjectId,
                    name: subjectName,
                    courses: [],
                });
            }

            subjectMap.get(subjectId)!.courses.push({
                id: course.id,
                title: course.title,
                tests: course.tests,
            });
        });

        const query = search.trim().toLowerCase();

        return Array.from(subjectMap.values())
            .map((subject) => {
                const subjectMatches = subject.name
                    .toLowerCase()
                    .includes(query);

                const filteredCourses = subject.courses
                    .map((course) => {
                        const courseMatches = course.title
                            .toLowerCase()
                            .includes(query);

                        const filteredTests =
                            !query || subjectMatches || courseMatches
                                ? course.tests
                                : course.tests.filter((test) =>
                                      test.title.toLowerCase().includes(query),
                                  );

                        return {
                            ...course,
                            tests: filteredTests,
                        };
                    })
                    .filter(
                        (course) =>
                            !query ||
                            subjectMatches ||
                            course.title.toLowerCase().includes(query) ||
                            course.tests.length > 0,
                    );

                return {
                    ...subject,
                    courses: filteredCourses,
                };
            })
            .filter((subject) => subject.courses.length > 0)
            .sort((a, b) => a.name.localeCompare(b.name));
    }, [cours, tests, search]);

    const toggleGroup = (id: number) => {
        setExpanded((current) =>
            current.includes(id)
                ? current.filter((item) => item !== id)
                : [...current, id],
        );
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();

        form.post('/tests/generate', {
            preserveScroll: true,
            onSuccess: () => {
                form.reset('course_id');
                setOpen(false);
            },
        });
    };

    const confirmDelete = () => {
        if (!deleting) return;

        setBusy(true);

        router.delete(`/tests/${deleting.id}`, {
            preserveScroll: true,
            onSuccess: () => setDeleting(null),
            onFinish: () => setBusy(false),
        });
    };

    return (
        <>
            <Head title="Mes QCM" />

            <Page
                title="Mes QCM"
                note="Organisez vos tests par matière et préparez vos examens intelligemment."
                action={
                    <Btn onClick={() => setOpen(true)}>
                        <Plus size={18} />
                        Nouveau QCM
                    </Btn>
                }
                stats={
                    <div className="mt-7 grid grid-cols-3 gap-3 sm:max-w-xl">
                        <div className="rounded-2xl bg-white/10 p-3">
                            <p className="text-2xl font-extrabold">
                                {tests.length}
                            </p>
                            <p className="mt-1 text-xs text-white/70">
                                Total QCM
                            </p>
                        </div>

                        <div className="rounded-2xl bg-white/10 p-3">
                            <p className="text-2xl font-extrabold">
                                {readyCount}
                            </p>
                            <p className="mt-1 text-xs text-white/70">
                                Prêts
                            </p>
                        </div>

                        <div className="rounded-2xl bg-white/10 p-3">
                            <p className="text-2xl font-extrabold">
                                {pendingCount}
                            </p>
                            <p className="mt-1 text-xs text-white/70">
                                En cours
                            </p>
                        </div>
                    </div>
                }
            >
                {cours.length === 0 && tests.length === 0 ? (
                    <Empty
                        icon={ClipboardList}
                        title="Aucun cours pour le moment"
                        text="Ajoutez d'abord des cours pour pouvoir générer vos QCM."
                        action={
                            <Btn
                                onClick={() => router.visit('/cours')}
                                variant="secondary"
                            >
                                <BookOpen size={16} />
                                Mes cours
                            </Btn>
                        }
                    />
                ) : (
                    <div className="space-y-5">
                        {/* Recherche */}
                        <div className="relative max-w-md">
                            <Search
                                size={18}
                                className="absolute left-4 top-1/2 -translate-y-1/2 text-ink/40"
                            />

                            <input
                                type="search"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Rechercher une matière, un cours ou un QCM..."
                                className={`${fieldClass} pl-11`}
                            />
                        </div>

                        {/* Cards des matières */}
                        {groups.length === 0 ? (
                            <Empty
                                icon={Search}
                                title="Aucun résultat"
                                text="Aucune matière ou aucun cours ne correspond à votre recherche."
                            />
                        ) : (
                            <div className="grid grid-cols-1 gap-5">
                                {groups.map((group) => {
                                    const isOpen = expanded.includes(group.id);
                                    const colors = colorFor(group.id);

                                    const totalTests = group.courses.reduce(
                                        (total, course) =>
                                            total + course.tests.length,
                                        0,
                                    );

                                    const ready = group.courses.reduce(
                                        (total, course) =>
                                            total +
                                            course.tests.filter(
                                                (t) => stateOf(t) === 'ready',
                                            ).length,
                                        0,
                                    );

                                    const pending = group.courses.reduce(
                                        (total, course) =>
                                            total +
                                            course.tests.filter(
                                                (t) => stateOf(t) === 'pending',
                                            ).length,
                                        0,
                                    );

                                    return (
                                        <section
                                            key={group.id}
                                            className="overflow-hidden rounded-[28px] border border-line bg-white shadow-sm transition hover:shadow-md"
                                        >
                                            {/* En-tête de la matière */}
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    toggleGroup(group.id)
                                                }
                                                className="flex w-full items-center gap-4 p-5 text-left transition hover:bg-canvas sm:p-6"
                                            >
                                                <div
                                                    className={`flex size-14 shrink-0 items-center justify-center rounded-2xl ${colors.soft} ${colors.text}`}
                                                >
                                                    <BookOpen size={25} />
                                                </div>

                                                <div className="min-w-0 flex-1">
                                                    <h2 className="truncate text-base font-extrabold text-ink sm:text-lg">
                                                        {group.name}
                                                    </h2>

                                                    <p className="mt-1 text-sm text-ink/55">
                                                        {group.courses.length}{' '}
                                                        cours
                                                        {' · '}
                                                        {totalTests} QCM
                                                        {' · '}
                                                        {ready} prêts
                                                        {pending > 0 && (
                                                            <> · {pending} en cours</>
                                                        )}
                                                    </p>
                                                </div>

                                                <div className="flex items-center gap-3">
                                                    <Chip tone="brand">
                                                        {group.courses.length}{' '}
                                                        cours
                                                    </Chip>

                                                    {isOpen ? (
                                                        <ChevronDown
                                                            size={21}
                                                            className="text-ink/50"
                                                        />
                                                    ) : (
                                                        <ChevronRight
                                                            size={21}
                                                            className="text-ink/50"
                                                        />
                                                    )}
                                                </div>
                                            </button>

                                            {/* Contenu de la matière */}
                                            {isOpen && (
                                                <div className="space-y-4 border-t border-line bg-canvas/60 p-4 sm:p-5">
                                                    {group.courses.map(
                                                        (course) => (
                                                            <div
                                                                key={course.id}
                                                                className="overflow-hidden rounded-2xl border border-line bg-white"
                                                            >
                                                                {/* Titre du cours */}
                                                                <div className="flex items-center gap-3 border-b border-line bg-brand-soft/40 px-4 py-3">
                                                                    <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-white text-brand">
                                                                        <BookOpen
                                                                            size={18}
                                                                        />
                                                                    </div>

                                                                    <div className="min-w-0 flex-1">
                                                                        <h3 className="font-bold text-ink">
                                                                            {course.title}
                                                                        </h3>
                                                                        <p className="mt-0.5 text-xs text-ink/55">
                                                                            {course.tests.length}{' '}
                                                                            QCM
                                                                        </p>
                                                                    </div>
                                                                </div>

                                                                {/* QCM du cours */}
                                                                <div className="space-y-3 p-3 sm:p-4">
                                                                    {course.tests.length ===
                                                                    0 ? (
                                                                        <div className="rounded-xl bg-canvas p-4 text-center">
                                                                            <p className="text-sm text-ink/55">
                                                                                Aucun QCM pour ce cours.
                                                                            </p>
                                                                            <button
                                                                                type="button"
                                                                                onClick={() => {
                                                                                    form.setData(
                                                                                        'course_id',
                                                                                        String(course.id),
                                                                                    );
                                                                                    setOpen(true);
                                                                                }}
                                                                                className="mt-2 text-sm font-bold text-brand hover:underline"
                                                                            >
                                                                                Générer un QCM
                                                                            </button>
                                                                        </div>
                                                                    ) : (
                                                                        course.tests.map(
                                                                            (t) => {
                                                                                const state =
                                                                                    stateOf(t);

                                                                                return (
                                                                                    <div
                                                                                        key={t.id}
                                                                                        className="rounded-xl border border-line bg-white p-4 transition hover:border-brand/40"
                                                                                    >
                                                                                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                                                                                            <div className="min-w-0 flex-1">
                                                                                                <div className="flex items-start gap-3">
                                                                                                    <div className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl bg-tang-soft text-tang">
                                                                                                        <ClipboardList
                                                                                                            size={18}
                                                                                                        />
                                                                                                    </div>

                                                                                                    <div className="min-w-0 flex-1">
                                                                                                        <h4 className="font-bold text-ink">
                                                                                                            {t.title}
                                                                                                        </h4>

                                                                                                        <div className="mt-2 flex flex-wrap gap-2">
                                                                                                            <Chip tone="ink">
                                                                                                                {levelLabel[t.difficulty]}
                                                                                                            </Chip>

                                                                                                            <Chip tone="ink">
                                                                                                                {t.questions_count}{' '}
                                                                                                                questions
                                                                                                            </Chip>

                                                                                                            {state ===
                                                                                                                'ready' && (
                                                                                                                <Chip tone="brand">
                                                                                                                    Prêt
                                                                                                                </Chip>
                                                                                                            )}

                                                                                                            {state ===
                                                                                                                'pending' && (
                                                                                                                <Chip tone="sun">
                                                                                                                    En préparation
                                                                                                                </Chip>
                                                                                                            )}

                                                                                                            {state ===
                                                                                                                'failed' && (
                                                                                                                <Chip tone="berry">
                                                                                                                    Échec
                                                                                                                </Chip>
                                                                                                            )}
                                                                                                        </div>
                                                                                                    </div>
                                                                                                </div>

                                                                                                {state ===
                                                                                                    'pending' && (
                                                                                                    <p className="mt-3 flex items-center gap-2 text-sm font-medium text-[#7a5a00]">
                                                                                                        <Loader2
                                                                                                            size={15}
                                                                                                            className="animate-spin"
                                                                                                        />
                                                                                                        Génération en cours…
                                                                                                    </p>
                                                                                                )}

                                                                                                {state ===
                                                                                                    'failed' && (
                                                                                                    <p className="mt-3 text-sm font-medium text-berry">
                                                                                                        {t.generation_error ||
                                                                                                            'La génération a échoué. Supprimez ce QCM puis réessayez.'}
                                                                                                    </p>
                                                                                                )}
                                                                                            </div>

                                                                                            <div className="flex shrink-0 items-center gap-2 sm:justify-end">
                                                                                                {state ===
                                                                                                    'ready' && (
                                                                                                    <Btn
                                                                                                        variant="secondary"
                                                                                                        onClick={() =>
                                                                                                            router.visit(
                                                                                                                `/tests/${t.id}/passer`,
                                                                                                            )
                                                                                                        }
                                                                                                    >
                                                                                                        <Play
                                                                                                            size={
                                                                                                                15
                                                                                                            }
                                                                                                        />
                                                                                                        Commencer
                                                                                                    </Btn>
                                                                                                )}

                                                                                                <IconBtn
                                                                                                    label={`Supprimer ${t.title}`}
                                                                                                    danger
                                                                                                    onClick={() =>
                                                                                                        setDeleting(
                                                                                                            t,
                                                                                                        )
                                                                                                    }
                                                                                                >
                                                                                                    <Trash2
                                                                                                        size={
                                                                                                            16
                                                                                                        }
                                                                                                    />
                                                                                                </IconBtn>
                                                                                            </div>
                                                                                        </div>
                                                                                    </div>
                                                                                );
                                                                            },
                                                                        )
                                                                    )}
                                                                </div>
                                                            </div>
                                                        ),
                                                    )}
                                                </div>
                                            )}
                                        </section>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                )}
            </Page>

            {/* Génération */}
            <Modal
                open={open}
                onClose={() => setOpen(false)}
                title="Nouveau QCM"
            >
                <form onSubmit={submit} className="space-y-5">
                    <Field
                        label="Cours"
                        error={form.errors.course_id}
                    >
                        <select
                            value={form.data.course_id}
                            onChange={(e) =>
                                form.setData('course_id', e.target.value)
                            }
                            className={fieldClass}
                        >
                            <option value="">Choisir un cours</option>

                            {cours.map((c) => (
                                <option key={c.id} value={c.id}>
                                    {c.subject?.name
                                        ? `${c.subject.name} – ${c.title}`
                                        : c.title}
                                </option>
                            ))}
                        </select>

                        {cours.length === 0 && (
                            <p className="mt-2 text-sm font-medium text-berry">
                                Aucun cours résumé. Résumez d’abord un cours dans « Mes cours ».
                            </p>
                        )}
                    </Field>

                    <fieldset>
                        <legend className="mb-1.5 text-sm font-semibold">
                            Difficulté
                        </legend>

                        <div className="grid grid-cols-3 gap-2 rounded-full bg-ink/6 p-1">
                            {levels.map((l) => {
                                const active =
                                    form.data.difficulty === l.value;

                                return (
                                    <label
                                        key={l.value}
                                        className={`cursor-pointer rounded-full py-2.5 text-center text-sm font-semibold transition ${
                                            active
                                                ? 'bg-brand text-white'
                                                : 'text-ink/70 hover:bg-white'
                                        }`}
                                    >
                                        <input
                                            type="radio"
                                            name="difficulty"
                                            checked={active}
                                            onChange={() =>
                                                form.setData(
                                                    'difficulty',
                                                    l.value,
                                                )
                                            }
                                            className="sr-only"
                                        />
                                        {l.label}
                                    </label>
                                );
                            })}
                        </div>
                    </fieldset>

                    <div className="flex justify-end gap-3 pt-1">
                        <Btn
                            variant="ghost"
                            onClick={() => setOpen(false)}
                        >
                            Annuler
                        </Btn>

                        <Btn
                            type="submit"
                            disabled={
                                form.processing ||
                                !form.data.course_id
                            }
                        >
                            <Sparkles size={16} />
                            {form.processing
                                ? 'Lancement…'
                                : 'Générer le QCM'}
                        </Btn>
                    </div>
                </form>
            </Modal>

            {/* Confirmation de suppression */}
            <Confirm
                open={!!deleting}
                title="Supprimer ce QCM ?"
                text={`« ${deleting?.title} » sera supprimé avec ses questions et vos résultats. Cette action est définitive.`}
                busy={busy}
                onCancel={() => setDeleting(null)}
                onConfirm={confirmDelete}
            />
        </>
    );
}
