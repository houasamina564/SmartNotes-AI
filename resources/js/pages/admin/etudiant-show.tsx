
import { Head, router } from '@inertiajs/react';
import {
    ArrowLeft,
    UserRound,
    Mail,
    CalendarDays,
    BookOpen,
    FileText,
    ClipboardList,
    CheckCircle2,
    XCircle,
    UserCheck,
    UserX,
    Trash2,
} from 'lucide-react';
import AdminSidebarLayout from '@/layouts/admin-sidebar-layout';

interface Etudiant {
    id: number;
    name: string;
    email: string;
    is_active: boolean;
    created_at: string;
    total_matieres: number;
    total_cours: number;
    total_qcm: number;
    total_tests_effectues: number;
}

interface Props {
    etudiant: Etudiant;
}

export default function EtudiantShow({ etudiant }: Props) {
    const toggleStatus = () => {
        const action = etudiant.is_active ? 'désactiver' : 'activer';

        if (window.confirm(`Voulez-vous ${action} le compte de ${etudiant.name} ?`)) {
            router.patch(`/admin/etudiants/${etudiant.id}/status`);
        }
    };

    const deleteStudent = () => {
        if (
            window.confirm(
                `Voulez-vous supprimer définitivement le compte de ${etudiant.name} ? Ses matières, cours, QCM et résultats seront également supprimés.`,
            )
        ) {
            router.delete(`/admin/etudiants/${etudiant.id}`);
        }
    };

    const statistiques = [
        {
            label: 'Matières',
            value: etudiant.total_matieres,
            icon: BookOpen,
            color: 'bg-brand-soft text-brand',
        },
        {
            label: 'Cours',
            value: etudiant.total_cours,
            icon: FileText,
            color: 'bg-azure-soft text-azure',
        },
        {
            label: 'QCM créés',
            value: etudiant.total_qcm,
            icon: ClipboardList,
            color: 'bg-tang-soft text-tang',
        },
        {
            label: 'Tests effectués',
            value: etudiant.total_tests_effectues,
            icon: CheckCircle2,
            color: 'bg-sun-soft text-ink',
        },
    ];

    return (
        <>
            <Head title={`Étudiant - ${etudiant.name}`} />

            <div className="min-h-screen bg-canvas p-6 text-ink sm:p-10">
                <div className="mx-auto max-w-7xl space-y-8">

                    {/* En-tête */}
                    <div className="rounded-3xl bg-brand-deep p-8 text-white">
                        <button
                            onClick={() => router.visit('/admin/etudiants')}
                            className="mb-6 flex items-center gap-2 text-sm text-white/70 transition hover:text-white"
                        >
                            <ArrowLeft size={18} />
                            Retour aux étudiants
                        </button>

                        <p className="text-sm text-white/70">
                            SmartNotes AI · Administration
                        </p>

                        <h1 className="mt-2 text-3xl font-extrabold">
                            Détails de l'étudiant
                        </h1>

                        <p className="mt-2 text-sm text-white/70">
                            Consultez les informations et l'activité de cet étudiant.
                        </p>
                    </div>

                    {/* Informations étudiant */}
                    <section className="rounded-2xl border border-line bg-white p-6 shadow-sm sm:p-8">
                        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
                            <div className="flex items-center gap-4">
                                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-soft text-brand">
                                    <UserRound size={32} />
                                </div>

                                <div>
                                    <h2 className="text-xl font-extrabold">
                                        {etudiant.name}
                                    </h2>
                                    <p className="mt-1 text-sm text-ink/50">
                                        Étudiant #{etudiant.id}
                                    </p>
                                    <span
                                        className={`mt-2 inline-flex rounded-full px-3 py-1 text-xs font-bold ${
                                            etudiant.is_active
                                                ? 'bg-brand-soft text-brand'
                                                : 'bg-berry-soft text-berry'
                                        }`}
                                    >
                                        {etudiant.is_active ? 'Compte actif' : 'Compte désactivé'}
                                    </span>
                                </div>
                            </div>

                            <div className="flex flex-wrap gap-3">
                                <button
                                    onClick={toggleStatus}
                                    className={`flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold transition hover:opacity-80 ${
                                        etudiant.is_active
                                            ? 'bg-sun-soft text-ink'
                                            : 'bg-brand text-white'
                                    }`}
                                >
                                    {etudiant.is_active ? (
                                        <><UserX size={17} /> Désactiver</>
                                    ) : (
                                        <><UserCheck size={17} /> Activer</>
                                    )}
                                </button>

                                <button
                                    onClick={deleteStudent}
                                    className="flex items-center justify-center gap-2 rounded-xl bg-berry-soft px-4 py-3 text-sm font-bold text-berry transition hover:opacity-80"
                                >
                                    <Trash2 size={17} />
                                    Supprimer
                                </button>
                            </div>
                        </div>

                        <div className="my-7 border-t border-line" />

                        <h3 className="mb-5 font-extrabold">
                            Informations personnelles
                        </h3>

                        <div className="grid gap-5 sm:grid-cols-2">
                            <div className="flex items-center gap-3 rounded-xl bg-canvas p-4">
                                <div className="rounded-lg bg-brand-soft p-3 text-brand">
                                    <UserRound size={20} />
                                </div>
                                <div>
                                    <p className="text-xs text-ink/50">Nom complet</p>
                                    <p className="mt-1 font-semibold">{etudiant.name}</p>
                                </div>
                            </div>

                            <div className="flex items-center gap-3 rounded-xl bg-canvas p-4">
                                <div className="rounded-lg bg-azure-soft p-3 text-azure">
                                    <Mail size={20} />
                                </div>
                                <div>
                                    <p className="text-xs text-ink/50">Adresse e-mail</p>
                                    <p className="mt-1 break-all font-semibold">{etudiant.email}</p>
                                </div>
                            </div>

                            <div className="flex items-center gap-3 rounded-xl bg-canvas p-4">
                                <div className="rounded-lg bg-tang-soft p-3 text-tang">
                                    <CalendarDays size={20} />
                                </div>
                                <div>
                                    <p className="text-xs text-ink/50">Date d'inscription</p>
                                    <p className="mt-1 font-semibold">
                                        {new Date(etudiant.created_at).toLocaleDateString('fr-FR')}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center gap-3 rounded-xl bg-canvas p-4">
                                <div className="rounded-lg bg-sun-soft p-3 text-ink">
                                    {etudiant.is_active ? (
                                        <CheckCircle2 size={20} />
                                    ) : (
                                        <XCircle size={20} />
                                    )}
                                </div>
                                <div>
                                    <p className="text-xs text-ink/50">État du compte</p>
                                    <p className="mt-1 font-semibold">
                                        {etudiant.is_active ? 'Actif' : 'Désactivé'}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Statistiques */}
                    <section>
                        <div className="mb-5">
                            <h2 className="text-xl font-extrabold">
                                Activité de l'étudiant
                            </h2>
                            <p className="mt-1 text-sm text-ink/60">
                                Résumé de son utilisation de SmartNotes AI.
                            </p>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                            {statistiques.map((stat) => {
                                const Icon = stat.icon;

                                return (
                                    <div
                                        key={stat.label}
                                        className="rounded-2xl border border-line bg-white p-6 shadow-sm"
                                    >
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <p className="text-sm text-ink/60">
                                                    {stat.label}
                                                </p>
                                                <p className="mt-2 text-3xl font-extrabold">
                                                    {stat.value}
                                                </p>
                                            </div>

                                            <div className={`rounded-xl p-3 ${stat.color}`}>
                                                <Icon size={24} />
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </section>
                </div>
            </div>
        </>
    );
}

EtudiantShow.layout = (page: React.ReactNode) => (
    <AdminSidebarLayout>{page}</AdminSidebarLayout>
);
