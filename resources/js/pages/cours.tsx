import { Head, router, useForm, usePage } from '@inertiajs/react';
import { useEcho } from '@laravel/echo-react';
import { BookOpen, ChevronDown, ChevronUp, Loader2, Pencil, Plus, Search, Sparkles, Trash2, Upload } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Btn, Chip, Confirm, Empty, Field, IconBtn, Modal, Page, colorFor, fieldClass } from '@/components/campus';
import SummaryCards from '@/components/summary-cards';
import StreamSummary from '@/components/stream-summary';

interface Matiere {
    id: number;
    name: string;
}
interface Cours {
    id: number;
    subject_id: number;
    title: string;
    content: string | null;
    file_path: string | null;
    summary: string | null;
    key_points: string[] | null;
    important_concepts: {
        name: string;
        definition: string;
    }[] | null;
    unclear_points: string[] | null;
    analysis_status: 'idle' | 'queued' | 'processing' | 'done' | 'failed';
    analyzed_at: string | null;
    status: 'to_review' | 'mastered';
    subject?: Matiere;
}

interface Props {
    cours: Cours[];
    matieres: Matiere[];
}

const analysis: Record<Cours['analysis_status'], { label: string; tone: 'ink' | 'sun' | 'azure' | 'brand' | 'berry' }> = {
    idle: { label: 'Pas de résumé', tone: 'ink' },
    queued: { label: 'En attente', tone: 'sun' },
    processing: { label: 'Résumé en cours', tone: 'azure' },
    done: { label: 'Résumé prêt', tone: 'brand' },
    failed: { label: 'Échec du résumé', tone: 'berry' },
};

export default function CoursPage({ cours = [], matieres = [] }: Props) {
    const { auth } = usePage().props as any;
    const userId = auth.user.id;

    const [search, setSearch] = useState('');
    const [subjectFilter, setSubjectFilter] = useState<number | 'all'>('all');
    const [editing, setEditing] = useState<Cours | null>(null);
    const [deleting, setDeleting] = useState<Cours | null>(null);
    const [showForm, setShowForm] = useState(false);
    const [openSummaries, setOpenSummaries] = useState<number[]>([]);

    const form = useForm({
        subject_id: '',
        title: '',
        content: '',
        file: null as File | null,
        status: 'to_review',
    });

    // Temps réel (Reverb)
    useEcho(`courses.${userId}`, 'CourseAnalysisUpdated', () => {
        router.reload({ only: ['cours'] });
    });

    // Filet de sécurité : on vérifie toutes les 4 s tant qu'un résumé est en cours
    const hasPending = cours.some((c) => c.analysis_status === 'queued' || c.analysis_status === 'processing');

    useEffect(() => {
        if (!hasPending) return;
        const id = setInterval(() => router.reload({ only: ['cours'] }), 4000);
        return () => clearInterval(id);
    }, [hasPending]);

    const q = search.toLowerCase();
    const filtered = cours.filter(
        (c) =>
            (subjectFilter === 'all' || c.subject_id === subjectFilter) &&
            (c.title.toLowerCase().includes(q) || (c.subject?.name ?? '').toLowerCase().includes(q)),
    );

    // Regroupement par matière
    const groups = matieres
        .map((m) => ({ id: m.id, name: m.name, items: filtered.filter((c) => c.subject_id === m.id) }))
        .filter((g) => g.items.length > 0);
    const orphans = filtered.filter((c) => !matieres.some((m) => m.id === c.subject_id));
    if (orphans.length > 0) groups.push({ id: 0, name: 'Sans matière', items: orphans });

    function openAdd() {
        setEditing(null);
        form.clearErrors();
        form.setData({ subject_id: '', title: '', content: '', file: null, status: 'to_review' });
        setShowForm(true);
    }

    function openEdit(item: Cours) {
        setEditing(item);
        form.clearErrors();
        form.setData({
            subject_id: String(item.subject_id),
            title: item.title,
            content: item.content ?? '',
            file: null,
            status: item.status,
        });
        setShowForm(true);
    }

    function closeForm() {
        setShowForm(false);
        setEditing(null);
    }

    function submit(e: React.FormEvent) {
        e.preventDefault();

        if (editing) {
            // Multipart + PUT : on envoie un POST avec _method=put
            form.transform((data) => ({ ...data, _method: 'put' }));

            form.post(`/cours/${editing.id}`, {
                forceFormData: true,
                preserveScroll: true,
                onSuccess: () => {
                    closeForm();
                    form.reset();
                },
                onFinish: () => form.transform((data) => data),
            });
        } else {
            form.post('/cours', {
                forceFormData: true,
                preserveScroll: true,
                onSuccess: () => {
                    closeForm();
                    form.reset();
                },
            });
        }
    }

    function deleteCours() {
        if (!deleting) return;
        router.delete(`/cours/${deleting.id}`, {
            preserveScroll: true,
            onSuccess: () => setDeleting(null),
        });
    }

    const summarize = (item: Cours) => router.post(`/cours/${item.id}/summarize`, {}, { preserveScroll: true });

    const toggleSummary = (id: number) =>
        setOpenSummaries((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

    const chipBase = 'shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition';

    return (
        <>
            <Head title="Mes cours" />

            <Page
                title="Mes cours"
                note="Importez un cours en texte ou en document, puis obtenez son résumé."
                action={
                    <Btn onClick={openAdd}>
                        <Plus size={18} />
                        Ajouter un cours
                    </Btn>
                }
            >
                {/* Recherche + filtre par matière */}
                <div className="space-y-4">
                    <div className="relative max-w-md">
                        <Search className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-ink/40" size={18} />
                        <input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Rechercher un cours"
                            aria-label="Rechercher un cours"
                            className={`${fieldClass} !rounded-full pl-11`}
                        />
                    </div>

                    {matieres.length > 0 && (
                        <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1" role="group" aria-label="Filtrer par matière">
                            <button
                                type="button"
                                onClick={() => setSubjectFilter('all')}
                                aria-pressed={subjectFilter === 'all'}
                                className={`${chipBase} ${subjectFilter === 'all' ? 'bg-ink text-white' : 'bg-white ring-1 ring-line hover:ring-ink/40'}`}
                            >
                                Toutes
                            </button>
                            {matieres.map((m) => {
                                const c = colorFor(m.id);
                                const active = subjectFilter === m.id;
                                return (
                                    <button
                                        key={m.id}
                                        type="button"
                                        onClick={() => setSubjectFilter(m.id)}
                                        aria-pressed={active}
                                        className={`${chipBase} flex items-center gap-2 ${
                                            active ? `${c.solid}` : 'bg-white ring-1 ring-line hover:ring-ink/40'
                                        }`}
                                    >
                                        {!active && <span className={`size-2.5 rounded-full ${c.bar}`} />}
                                        {m.name}
                                    </button>
                                );
                            })}
                        </div>
                    )}
                </div>

                <div className="mt-8 space-y-10">
                    {groups.length === 0 ? (
                        <Empty
                            icon={BookOpen}
                            title={cours.length === 0 ? 'Aucun cours pour le moment' : 'Aucun résultat'}
                            text={
                                cours.length === 0
                                    ? 'Ajoutez votre premier cours pour pouvoir le résumer et générer un QCM.'
                                    : 'Essayez un autre mot-clé ou une autre matière.'
                            }
                            action={cours.length === 0 ? <Btn onClick={openAdd}>Ajouter un cours</Btn> : undefined}
                        />
                    ) : (
                        groups.map((g) => {
                            const c = colorFor(g.id);
                            return (
                                <section key={g.id}>
                                    <h2 className="mb-4 flex items-center gap-3 text-lg font-bold">
                                        <span className={`size-3.5 rounded-full ${c.bar}`} />
                                        {g.name}
                                        <Chip tone="ink">{g.items.length}</Chip>
                                    </h2>

                                    <ul className="space-y-3">
                                        {g.items.map((item) => {
                                            const pending = item.analysis_status === 'queued' || item.analysis_status === 'processing';
                                            const isOpen = openSummaries.includes(item.id);
                                            const state = analysis[item.analysis_status];

                                            return (
                                                <li key={item.id} className="flex overflow-hidden rounded-2xl bg-white ring-1 ring-line">
                                                    <span className={`w-1.5 shrink-0 ${c.bar}`} aria-hidden />
                                                    <div className="flex min-w-0 flex-1 flex-col gap-4 p-5 sm:flex-row sm:items-start sm:justify-between">
                                                        <div className="min-w-0 flex-1">
                                                            <h3 className="text-lg font-bold">{item.title}</h3>

                                                            <div className="mt-3 flex flex-wrap items-center gap-3">
                                                                <Chip tone={state.tone}>
                                                                    {pending && <Loader2 size={13} className="animate-spin" />}
                                                                    {state.label}
                                                                </Chip>

                                                                {pending ? (
                                                                    <span className="text-sm text-ink/55">Quelques secondes…</span>
                                                                ) : !item.summary ? (
                                                                    <Btn variant="quiet" className="!px-3 !py-1.5" onClick={() => summarize(item)}>
                                                                        <Sparkles size={15} />
                                                                        {item.analysis_status === 'failed' ? 'Réessayer' : 'Résumer'}
                                                                    </Btn>
                                                                ) : (
                                                                    <Btn
                                                                        variant="quiet"
                                                                        className="!px-3 !py-1.5"
                                                                        onClick={() => toggleSummary(item.id)}
                                                                        aria-expanded={isOpen}
                                                                    >
                                                                        {isOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                                                                        {isOpen ? 'Masquer' : 'Lire le résumé'}
                                                                    </Btn>
                                                                )}
                                                            </div>

                                                            {item.analysis_status === 'failed' && (
                                                                <p className="mt-3 text-sm font-medium text-berry">
                                                                    Le résumé a échoué. Vérifiez le contenu du cours puis réessayez.
                                                                </p>
                                                            )}

<StreamSummary courseId={item.id} />
                                                         {item.summary && isOpen && !pending && (
    <SummaryCards
        summary={item.summary}
        keyPoints={item.key_points}
        concepts={item.important_concepts}
        unclear={item.unclear_points}
    />
)}
</div>

                                                        <div className="flex gap-2">
                                                            <IconBtn label={`Modifier ${item.title}`} onClick={() => openEdit(item)}>
                                                                <Pencil size={16} />
                                                            </IconBtn>
                                                            <IconBtn label={`Supprimer ${item.title}`} danger onClick={() => setDeleting(item)}>
                                                                <Trash2 size={16} />
                                                            </IconBtn>
                                                        </div>
                                                    </div>
                                                </li>
                                            );
                                        })}
                                    </ul>
                                </section>
                            );
                        })
                    )}
                </div>
            </Page>

            <Modal wide open={showForm} onClose={closeForm} title={editing ? 'Modifier le cours' : 'Ajouter un cours'}>
                <form onSubmit={submit} className="space-y-4">
                    <Field label="Matière" error={form.errors.subject_id}>
                        <select
                            required
                            value={form.data.subject_id}
                            onChange={(e) => form.setData('subject_id', e.target.value)}
                            className={fieldClass}
                        >
                            <option value="">Choisir une matière</option>
                            {matieres.map((m) => (
                                <option key={m.id} value={m.id}>
                                    {m.name}
                                </option>
                            ))}
                        </select>
                    </Field>

                    <Field label="Titre" error={form.errors.title}>
                        <input
                            required
                            value={form.data.title}
                            onChange={(e) => form.setData('title', e.target.value)}
                            placeholder="Chapitre 1 : Les réseaux de neurones"
                            className={fieldClass}
                        />
                    </Field>

                    <Field label="Contenu (inutile si vous ajoutez un document)" error={form.errors.content}>
                        <textarea
                            rows={4}
                            value={form.data.content}
                            onChange={(e) => form.setData('content', e.target.value)}
                            placeholder="Collez ici le texte de votre cours"
                            className={fieldClass}
                        />
                    </Field>

                    <Field
                        label={editing ? 'Remplacer le document' : 'Document (PDF, DOC, DOCX, TXT)'}
                        error={form.errors.file}
                        hint={`20 Mo maximum.${editing ? ' Un nouveau fichier efface le résumé actuel.' : ''}`}
                    >
                        {editing?.file_path && (
                            <p className="mb-2 text-xs text-ink/60">Fichier actuel : {editing.file_path.split('/').pop()}</p>
                        )}
                        <label className="flex cursor-pointer items-center gap-3 rounded-xl border-2 border-dashed border-brand/40 bg-brand-soft/40 px-4 py-3.5 text-sm font-medium text-brand-deep hover:border-brand">
                            <Upload size={18} className="shrink-0" />
                            <span className="truncate">{form.data.file ? form.data.file.name : 'Choisir un fichier'}</span>
                            <input
                                key={editing ? `edit-${editing.id}` : 'add'}
                                type="file"
                                accept=".pdf,.doc,.docx,.txt"
                                onChange={(e) => form.setData('file', e.target.files?.[0] ?? null)}
                                className="sr-only"
                            />
                        </label>
                    </Field>

                    <div className="flex justify-end gap-3 pt-2">
                        <Btn variant="ghost" onClick={closeForm}>
                            Annuler
                        </Btn>
                        <Btn type="submit" disabled={form.processing}>
                            {form.processing ? 'Enregistrement…' : editing ? 'Enregistrer' : 'Ajouter le cours'}
                        </Btn>
                    </div>
                </form>
            </Modal>

            <Confirm
                open={!!deleting}
                title="Supprimer ce cours ?"
                text={`« ${deleting?.title} » sera supprimé définitivement.`}
                onCancel={() => setDeleting(null)}
                onConfirm={deleteCours}
            />
        </>
    );
}