
import { Head, router } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { Activity, Search, UserRound, CalendarDays } from 'lucide-react';
import AdminSidebarLayout from '@/layouts/admin-sidebar-layout';

interface Activite {
    id: number;
    action: string;
    description: string;
    type: string;
    created_at: string;
    user: {
        id: number;
        name: string;
        email: string;
    } | null;
}

interface Props {
    activites: {
        data: Activite[];
        current_page: number;
        last_page: number;
        total: number;
    };
    filters: {
        search?: string;
    };
}

export default function Activites({ activites, filters }: Props) {
    const [search, setSearch] = useState(filters.search || '');

    useEffect(() => {
        const timer = setTimeout(() => {
            router.get('/admin/activites', { search }, {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            });
        }, 400);

        return () => clearTimeout(timer);
    }, [search]);

    return (
        <>
            <Head title="Activités" />

            <div className="min-h-screen bg-canvas p-6 md:p-8">
                <div className="mx-auto max-w-7xl space-y-7">

                    <div>
                        <div className="flex items-center gap-3">
                            <div className="rounded-2xl bg-brand-soft p-3 text-brand">
                                <Activity size={25} />
                            </div>
                            <div>
                                <h1 className="text-2xl font-bold text-ink">
                                    Activités
                                </h1>
                                <p className="mt-1 text-sm text-gray-500">
                                    Suivez les activités des étudiants sur la plateforme.
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="rounded-2xl border border-line bg-white p-5 shadow-sm">
                        <div className="flex items-center gap-3">
                            <div className="rounded-xl bg-brand-soft p-3 text-brand">
                                <Activity size={22} />
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">
                                    Total des activités
                                </p>
                                <p className="text-2xl font-bold text-ink">
                                    {activites.total}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="rounded-2xl border border-line bg-white p-5 shadow-sm">
                        <div className="relative">
                            <Search
                                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                                size={19}
                            />
                            <input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Rechercher une activité ou un étudiant..."
                                className="w-full rounded-xl border border-line bg-canvas py-3 pl-12 pr-4 text-sm outline-none focus:border-brand"
                            />
                        </div>

                        <div className="mt-5 overflow-x-auto">
                            <table className="w-full text-left">
                                <thead>
                                    <tr className="border-b border-line text-xs uppercase text-gray-400">
                                        <th className="px-4 py-4">Étudiant</th>
                                        <th className="px-4 py-4">Activité</th>
                                        <th className="px-4 py-4">Type</th>
                                        <th className="px-4 py-4">Date</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {activites.data.length > 0 ? (
                                        activites.data.map((item) => (
                                            <tr key={item.id} className="border-b border-line last:border-0">
                                                <td className="px-4 py-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className="rounded-full bg-brand-soft p-2 text-brand">
                                                            <UserRound size={18} />
                                                        </div>
                                                        <div>
                                                            <p className="font-semibold text-ink">
                                                                {item.user?.name || 'Utilisateur supprimé'}
                                                            </p>
                                                            <p className="text-xs text-gray-400">
                                                                {item.user?.email || '—'}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </td>

                                                <td className="px-4 py-4">
                                                    <p className="font-semibold text-ink">
                                                        {item.action}
                                                    </p>
                                                    <p className="mt-1 text-xs text-gray-500">
                                                        {item.description}
                                                    </p>
                                                </td>

                                                <td className="px-4 py-4">
                                                    <span className="rounded-full bg-brand-soft px-3 py-1 text-xs font-semibold text-brand">
                                                        {item.type}
                                                    </span>
                                                </td>

                                                <td className="px-4 py-4 text-sm text-gray-500">
                                                    <div className="flex items-center gap-2">
                                                        <CalendarDays size={15} />
                                                        {new Date(item.created_at).toLocaleString('fr-FR')}
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan={4} className="py-12 text-center text-sm text-gray-400">
                                                Aucune activité pour le moment.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {activites.last_page > 1 && (
                            <div className="mt-5 flex items-center justify-between border-t border-line pt-4">
                                <p className="text-sm text-gray-500">
                                    Page {activites.current_page} sur {activites.last_page}
                                </p>
                                <div className="flex gap-2">
                                    <button
                                        disabled={activites.current_page === 1}
                                        onClick={() => router.get('/admin/activites', {
                                            search,
                                            page: activites.current_page - 1,
                                        })}
                                        className="rounded-lg border border-line px-4 py-2 text-sm disabled:opacity-40"
                                    >
                                        Précédent
                                    </button>
                                    <button
                                        disabled={activites.current_page === activites.last_page}
                                        onClick={() => router.get('/admin/activites', {
                                            search,
                                            page: activites.current_page + 1,
                                        })}
                                        className="rounded-lg border border-line px-4 py-2 text-sm disabled:opacity-40"
                                    >
                                        Suivant
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}

Activites.layout = (page: React.ReactNode) => (
    <AdminSidebarLayout>{page}</AdminSidebarLayout>
);
