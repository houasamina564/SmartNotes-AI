import { Head, useForm } from '@inertiajs/react';
import { GraduationCap, Pencil, Plus, Trash2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Btn, Chip, Confirm, Empty, Field, IconBtn, Modal, Page, colorFor, fieldClass } from '@/components/campus';

interface Matiere {
    id: number;
    name: string;
    description: string | null;
    courses: { id: number; title: string }[];
}

export default function Matieres({ matieres }: { matieres: Matiere[] }) {
    const [formOpen, setFormOpen] = useState(false);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [toDelete, setToDelete] = useState<Matiere | null>(null);

    const { data, setData, post, put, delete: destroy, processing, errors, reset, clearErrors } = useForm({
        name: '',
        description: '',
    });

    const openAdd = () => {
        reset();
        clearErrors();
        setEditingId(null);
        setFormOpen(true);
    };

    const openEdit = (m: Matiere) => {
        clearErrors();
        setEditingId(m.id);
        setData({ name: m.name, description: m.description ?? '' });
        setFormOpen(true);
    };

    const closeForm = () => {
        reset();
        clearErrors();
        setEditingId(null);
        setFormOpen(false);
    };

    const submit = (e: FormEvent) => {
        e.preventDefault();
        const options = { onSuccess: closeForm };
        if (editingId !== null) put(`/matieres/${editingId}`, options);
        else post('/matieres', options);
    };

    const confirmDelete = () => {
        if (!toDelete) return;
        destroy(`/matieres/${toDelete.id}`, { onSuccess: () => setToDelete(null) });
    };

    return (
        <>
            <Head title="Mes matières" />

            <Page
                title="Mes matières"
                note="Chaque matière a sa couleur, que vous retrouvez sur ses cours."
                action={
                    <Btn onClick={openAdd}>
                        <Plus size={18} />
                        Nouvelle matière
                    </Btn>
                }
            >
                {matieres.length === 0 ? (
                    <Empty
                        icon={GraduationCap}
                        title="Aucune matière pour le moment"
                        text="Commencez par créer la première, par exemple « Intelligence artificielle »."
                        action={<Btn onClick={openAdd}>Créer une matière</Btn>}
                    />
                ) : (
                    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                        {matieres.map((m) => {
                            const c = colorFor(m.id);
                            return (
                                <article key={m.id} className={`flex flex-col rounded-[28px] p-6 ${c.soft}`}>
                                    <span
                                        className={`flex size-12 items-center justify-center rounded-2xl text-xl font-extrabold ${c.solid}`}
                                        aria-hidden
                                    >
                                        {m.name.charAt(0).toUpperCase()}
                                    </span>

                                    <h2 className="mt-5 text-xl font-bold">{m.name}</h2>
                                    <p className="mt-1.5 line-clamp-3 min-h-[4.5rem] text-sm leading-6 text-ink/70">
                                        {m.description || 'Aucune description.'}
                                    </p>

                                    <div className="mt-5 flex items-center justify-between">
                                        <Chip tone="ink">{m.courses.length} cours</Chip>
                                        <div className="flex gap-2">
                                            <IconBtn label={`Modifier ${m.name}`} onClick={() => openEdit(m)}>
                                                <Pencil size={16} />
                                            </IconBtn>
                                            <IconBtn label={`Supprimer ${m.name}`} danger onClick={() => setToDelete(m)}>
                                                <Trash2 size={16} />
                                            </IconBtn>
                                        </div>
                                    </div>
                                </article>
                            );
                        })}

                        <button
                            type="button"
                            onClick={openAdd}
                            className="flex min-h-[260px] flex-col items-center justify-center gap-3 rounded-[28px] border-2 border-dashed border-brand/40 text-brand transition hover:border-brand hover:bg-brand-soft/50"
                        >
                            <span className="flex size-12 items-center justify-center rounded-full bg-brand-soft">
                                <Plus size={24} />
                            </span>
                            <span className="font-semibold">Ajouter une matière</span>
                        </button>
                    </div>
                )}
            </Page>

            <Modal open={formOpen} onClose={closeForm} title={editingId !== null ? 'Modifier la matière' : 'Nouvelle matière'}>
                <form onSubmit={submit} className="space-y-4">
                    <Field label="Nom de la matière" error={errors.name}>
                        <input
                            value={data.name}
                            onChange={(e) => setData('name', e.target.value)}
                            placeholder="Intelligence artificielle"
                            className={fieldClass}
                            autoFocus
                        />
                    </Field>

                    <Field label="Description (facultatif)" error={errors.description}>
                        <textarea
                            rows={3}
                            value={data.description}
                            onChange={(e) => setData('description', e.target.value)}
                            placeholder="De quoi parle cette matière ?"
                            className={fieldClass}
                        />
                    </Field>

                    <div className="flex justify-end gap-3 pt-2">
                        <Btn variant="ghost" onClick={closeForm} disabled={processing}>
                            Annuler
                        </Btn>
                        <Btn type="submit" disabled={processing}>
                            {processing ? 'Enregistrement…' : editingId !== null ? 'Enregistrer' : 'Créer la matière'}
                        </Btn>
                    </div>
                </form>
            </Modal>

            <Confirm
                open={!!toDelete}
                title="Supprimer cette matière ?"
                text={`« ${toDelete?.name} » sera supprimée avec tous ses cours, QCM et résultats. Cette action est définitive.`}
                busy={processing}
                onCancel={() => setToDelete(null)}
                onConfirm={confirmDelete}
            />
        </>
    );
}
