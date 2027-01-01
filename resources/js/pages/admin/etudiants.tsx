
import { Head, router } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import ConfirmDialog from '@/components/confirm-dialog';
import {
    Search,
    Users,
    Mail,
    CalendarDays,
    Eye,
    UserCheck,
    UserX,
    Trash2,
} from 'lucide-react';
import AdminSidebarLayout from '@/layouts/admin-sidebar-layout';

interface Etudiant {
    id: number;
    name: string;
    email: string;
    created_at: string;
    is_active: boolean;
}

interface Props {
    etudiants: {
        data: Etudiant[];
        current_page: number;
        last_page: number;
        total: number;
    };
    filters: {
        search: string | null;
    };
}

export default function Etudiants({ etudiants, filters }: Props) {
    const [search, setSearch] = useState(filters.search ?? '');

    const [confirmation, setConfirmation] = useState<{
        type: 'delete' | 'status';
        student: Etudiant;
    } | null>(null);

    useEffect(() => {
        const timeout = setTimeout(() => {
            router.get(
                '/admin/etudiants',
                { search },
                {
                    preserveState: true,
                    replace: true,
                    preserveScroll: true,
                },
            );
        }, 400);

        return () => clearTimeout(timeout);
    }, [search]);

    const toggleStatus = (student: Etudiant) => {
        setConfirmation({ type: 'status', student });
    };

    const deleteStudent = (student: Etudiant) => {
        setConfirmation({ type: 'delete', student });
    };

    const confirmAction = () => {
        if (!confirmation) return;

        const { student, type } = confirmation;

        setConfirmation(null);

        if (type === 'delete') {
            router.delete(`/admin/etudiants/${student.id}`, {
                preserveScroll: true,
            });
        } else {
            router.patch(`/admin/etudiants/${student.id}/status`, {}, {
                preserveScroll: true,
            });
        }
    };

    return (
        <>
            <Head title="Gestion des étudiants" />

            <div className="min-h-screen bg-canvas p-6 text-ink sm:p-10">
                <div className="mx-auto max-w-7xl space-y-8">

                    {/* En-tête */}
                    <div className="rounded-3xl bg-brand-deep p-8 text-white">
                        <p className="text-sm text-white/70">
                            SmartNotes AI · Administration
                        </p>

                        <h1 className="mt-2 text-3xl font-extrabold">
                            Gestion des étudiants
                        </h1>

                        <p className="mt-2 text-sm text-white/70">
                            Consultez et gérez les comptes des étudiants.
                        </p>
                    </div>

                    {/* Statistiques */}
                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="rounded-2xl border border-line bg-white p-6 shadow-sm">
                            <div className="flex items-center gap-3">
                                <div className="rounded-xl bg-brand-soft p-3 text-brand">
                                    <Users size={22} />
                                </div>

                                <div>
                                    <p className="text-sm text-ink/60">
                                        Total étudiants
                                    </p>
                                    <p className="text-2xl font-extrabold">
                                        {etudiants.total}
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="rounded-2xl border border-line bg-white p-6 shadow-sm">
                            <div className="flex items-center gap-3">
                                <div className="rounded-xl bg-tang-soft p-3 text-tang">
                                    <Users size={22} />
                                </div>

                                <div>
                                    <p className="text-sm text-ink/60">
                                        Étudiants affichés
                                    </p>
                                    <p className="text-2xl font-extrabold">
                                        {etudiants.data.length}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Liste */}
                    <section className="rounded-2xl border border-line bg-white p-6 shadow-sm">
                        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                            <div>
                                <h2 className="text-lg font-extrabold">
                                    Liste des étudiants
                                </h2>

                                <p className="mt-1 text-sm text-ink/60">
                                    Recherchez et gérez les comptes étudiants.
                                </p>
                            </div>

                            <div className="relative w-full sm:max-w-sm">
                                <Search
                                    className="absolute top-1/2 left-3 -translate-y-1/2 text-ink/40"
                                    size={18}
                                />

                                <input
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Rechercher un étudiant..."
                                    className="w-full rounded-xl border border-line bg-canvas py-3 pr-4 pl-10 text-sm outline-none focus:border-brand"
                                />
                            </div>
                        </div>

                        {etudiants.data.length === 0 ? (
                            <div className="py-12 text-center">
                                <Users
                                    className="mx-auto mb-3 text-ink/30"
                                    size={36}
                                />

                                <p className="font-semibold">
                                    Aucun étudiant trouvé
                                </p>

                                <p className="mt-1 text-sm text-ink/50">
                                    Essayez un autre nom ou e-mail.
                                </p>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left">
                                    <thead>
                                        <tr className="border-b border-line text-sm text-ink/50">
                                            <th className="px-4 py-3 font-semibold">
                                                Étudiant
                                            </th>
                                            <th className="px-4 py-3 font-semibold">
                                                E-mail
                                            </th>
                                            <th className="px-4 py-3 font-semibold">
                                                Inscription
                                            </th>
                                            <th className="px-4 py-3 font-semibold">
                                                Statut
                                            </th>
                                            <th className="px-4 py-3 text-center font-semibold">
                                                Actions
                                            </th>
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y divide-line">
                                        {etudiants.data.map((student) => (
                                            <tr
                                                key={student.id}
                                                className="transition hover:bg-canvas/70"
                                            >
                                                <td className="px-4 py-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-soft font-bold text-brand">
                                                            {student.name.charAt(0).toUpperCase()}
                                                        </div>

                                                        <span className="font-semibold">
                                                            {student.name}
                                                        </span>
                                                    </div>
                                                </td>

                                                <td className="px-4 py-4 text-sm text-ink/70">
                                                    <span className="flex items-center gap-2">
                                                        <Mail size={15} />
                                                        {student.email}
                                                    </span>
                                                </td>

                                                <td className="px-4 py-4 text-sm text-ink/70">
                                                    <span className="flex items-center gap-2">
                                                        <CalendarDays size={15} />
                                                        {new Date(student.created_at).toLocaleDateString('fr-FR')}
                                                    </span>
                                                </td>

                                                <td className="px-4 py-4">
                                                    <span
                                                        className={`rounded-full px-3 py-1 text-xs font-bold ${
                                                            student.is_active
                                                                ? 'bg-brand-soft text-brand'
                                                                : 'bg-berry-soft text-berry'
                                                        }`}
                                                    >
                                                        {student.is_active ? 'Actif' : 'Désactivé'}
                                                    </span>
                                                </td>

                                                <td className="px-4 py-4">
                                                    <div className="flex items-center justify-center gap-2">
                                                        <button
                                                            title="Voir"
                                                            onClick={() => router.visit(`/admin/etudiants/${student.id}`)}
                                                            className="rounded-lg bg-azure-soft p-2 text-azure transition hover:opacity-70"
                                                        >
                                                            <Eye size={17} />
                                                        </button>

                                                        <button
                                                            title={student.is_active ? 'Désactiver' : 'Activer'}
                                                            onClick={() => toggleStatus(student)}
                                                            className={`rounded-lg p-2 transition hover:opacity-70 ${
                                                                student.is_active
                                                                    ? 'bg-sun-soft text-ink'
                                                                    : 'bg-brand-soft text-brand'
                                                            }`}
                                                        >
                                                            {student.is_active
                                                                ? <UserX size={17} />
                                                                : <UserCheck size={17} />
                                                            }
                                                        </button>

                                                        <button
                                                            title="Supprimer"
                                                            onClick={() => deleteStudent(student)}
                                                            className="rounded-lg bg-berry-soft p-2 text-berry transition hover:opacity-70"
                                                        >
                                                            <Trash2 size={17} />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}

                        {/* Pagination */}
                        <div className="mt-6 flex items-center justify-between border-t border-line pt-4">
                            <p className="text-sm text-ink/50">
                                Page {etudiants.current_page} sur {etudiants.last_page}
                            </p>

                            <div className="flex gap-2">
                                <button
                                    disabled={etudiants.current_page <= 1}
                                    onClick={() => router.get(
                                        '/admin/etudiants',
                                        {
                                            search,
                                            page: etudiants.current_page - 1,
                                        },
                                        { preserveState: true },
                                    )}
                                    className="rounded-lg border border-line px-4 py-2 text-sm font-semibold disabled:opacity-40"
                                >
                                    Précédent
                                </button>

                                <button
                                    disabled={etudiants.current_page >= etudiants.last_page}
                                    onClick={() => router.get(
                                        '/admin/etudiants',
                                        {
                                            search,
                                            page: etudiants.current_page + 1,
                                        },
                                        { preserveState: true },
                                    )}
                                    className="rounded-lg border border-line px-4 py-2 text-sm font-semibold disabled:opacity-40"
                                >
                                    Suivant
                                </button>
                            </div>
                        </div>
                    </section>
                </div>
            </div>

            {/* Popup de confirmation */}
            <ConfirmDialog
                open={confirmation !== null}
                type={confirmation?.type ?? 'status'}
                title={
                    confirmation?.type === 'delete'
                        ? 'Supprimer cet étudiant ?'
                        : confirmation?.student.is_active
                            ? 'Désactiver ce compte ?'
                            : 'Activer ce compte ?'
                }
                description={
                    confirmation?.type === 'delete'
                        ? `Voulez-vous vraiment supprimer définitivement le compte de ${confirmation.student.name} ? Ses matières, cours, QCM et résultats associés seront également supprimés.`
                        : confirmation?.student.is_active
                            ? `Le compte de ${confirmation?.student.name} ne pourra plus se connecter à SmartNotes AI.`
                            : `Le compte de ${confirmation?.student.name} pourra de nouveau accéder à SmartNotes AI.`
                }
                confirmText={
                    confirmation?.type === 'delete'
                        ? 'Oui, supprimer'
                        : confirmation?.student.is_active
                            ? 'Désactiver'
                            : 'Activer'
                }
                onClose={() => setConfirmation(null)}
                onConfirm={confirmAction}
            />
        </>
    );
}

Etudiants.layout = (page: React.ReactNode) => (
    <AdminSidebarLayout>{page}</AdminSidebarLayout>
);
