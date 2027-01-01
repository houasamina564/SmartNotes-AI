import { Head, useForm, usePage } from '@inertiajs/react';
import { Pencil } from 'lucide-react';
import { useState, type FormEventHandler } from 'react';
import { Btn, Chip, Field, Page, fieldClass } from '@/components/campus';

type AuthProps = {
    auth: { user: { name: string; email: string } };
};

const NIVEAUX = [
    'Licence 1',
    'Licence 2',
    'Licence 3',
    'Master 1',
    'Master 2',
    'Ingénieur 1',
    'Ingénieur 2',
    'Ingénieur 3',
    'Doctorat',
];

const ANNEES = ['2024-2025', '2025-2026', '2026-2027'];

type ProfilForm = {
    universite: string;
    specialite: string;
    niveau: string;
    annee_universitaire: string;
};

// Champ en lecture : texte simple, sans cadre
const readOnlyClass = `${fieldClass} !border-transparent !bg-ink/5 font-medium disabled:opacity-100`;

export default function Profil({ profil }: { profil: ProfilForm }) {
    const { auth } = usePage<AuthProps>().props;
    const [editing, setEditing] = useState(false);

    const { data, setData, put, processing, errors, reset } = useForm<ProfilForm>({
        universite: profil.universite ?? '',
        specialite: profil.specialite ?? '',
        niveau: profil.niveau ?? '',
        annee_universitaire: profil.annee_universitaire ?? '',
    });

    const cls = editing ? fieldClass : readOnlyClass;

    const initials = auth.user.name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((p) => p[0]?.toUpperCase())
        .join('');

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        put('/profil', { preserveScroll: true, onSuccess: () => setEditing(false) });
    };

    const cancel = () => {
        reset();
        setEditing(false);
    };

    return (
        <>
            <Head title="Mon profil" />

            <Page
                title="Mon profil"
                note="Ces informations aident l’IA à adapter vos résumés et vos QCM à votre niveau."
                action={
                    !editing && (
                        <Btn variant="onDark" onClick={() => setEditing(true)}>
                            <Pencil size={16} />
                            Modifier
                        </Btn>
                    )
                }
            >
                <div className="grid gap-6 lg:grid-cols-3">
                    {/* Identité */}
                    <aside className="rounded-[28px] bg-tang-soft p-7 text-center lg:self-start">
                        <div className="mx-auto flex size-24 items-center justify-center rounded-full bg-tang text-3xl font-extrabold">
                            {initials || '?'}
                        </div>
                        <h2 className="mt-5 text-xl font-bold">{auth.user.name}</h2>
                        <p className="mt-1 text-sm break-all text-ink/65">{auth.user.email}</p>

                        {(data.niveau || data.annee_universitaire) && (
                            <div className="mt-5 flex flex-wrap justify-center gap-2">
                                {data.niveau && <Chip tone="brand">{data.niveau}</Chip>}
                                {data.annee_universitaire && <Chip tone="ink">{data.annee_universitaire}</Chip>}
                            </div>
                        )}
                    </aside>

                    {/* Formulaire */}
                    <form onSubmit={submit} className="rounded-[28px] bg-white p-6 ring-1 ring-line sm:p-8 lg:col-span-2">
                        <h2 className="text-lg font-bold">Informations universitaires</h2>

                        <div className="mt-5 grid gap-5">
                            <Field label="Université" error={errors.universite}>
                                <input
                                    value={data.universite}
                                    disabled={!editing}
                                    onChange={(e) => setData('universite', e.target.value)}
                                    placeholder={editing ? 'Votre université' : 'Non renseignée'}
                                    className={cls}
                                />
                            </Field>

                            <Field label="Spécialité" error={errors.specialite}>
                                <input
                                    value={data.specialite}
                                    disabled={!editing}
                                    onChange={(e) => setData('specialite', e.target.value)}
                                    placeholder={editing ? 'Votre spécialité' : 'Non renseignée'}
                                    className={cls}
                                />
                            </Field>

                            <div className="grid gap-5 sm:grid-cols-2">
                                <Field label="Niveau" error={errors.niveau}>
                                    <select
                                        value={data.niveau}
                                        disabled={!editing}
                                        onChange={(e) => setData('niveau', e.target.value)}
                                        className={cls}
                                    >
                                        <option value="">{editing ? 'Choisir un niveau' : 'Non renseigné'}</option>
                                        {NIVEAUX.map((n) => (
                                            <option key={n} value={n}>
                                                {n}
                                            </option>
                                        ))}
                                    </select>
                                </Field>

                                <Field label="Année universitaire" error={errors.annee_universitaire}>
                                    <select
                                        value={data.annee_universitaire}
                                        disabled={!editing}
                                        onChange={(e) => setData('annee_universitaire', e.target.value)}
                                        className={cls}
                                    >
                                        <option value="">{editing ? 'Choisir une année' : 'Non renseignée'}</option>
                                        {ANNEES.map((a) => (
                                            <option key={a} value={a}>
                                                {a}
                                            </option>
                                        ))}
                                    </select>
                                </Field>
                            </div>
                        </div>

                        {editing && (
                            <div className="mt-8 flex justify-end gap-3 border-t border-line pt-6">
                                <Btn variant="ghost" onClick={cancel} disabled={processing}>
                                    Annuler
                                </Btn>
                                <Btn type="submit" disabled={processing}>
                                    {processing ? 'Enregistrement…' : 'Enregistrer'}
                                </Btn>
                            </div>
                        )}
                    </form>
                </div>
            </Page>
        </>
    );
}

Profil.layout = {
    breadcrumbs: [{ title: 'Profil', href: '/profil' }],
};