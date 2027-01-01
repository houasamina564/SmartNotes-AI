
import { Head, Link } from '@inertiajs/react';
import {
    Users,
    BookOpen,
    GraduationCap,
    ClipboardList,
    ArrowUpRight,
    UserRound,
    Activity,
    CalendarDays,
    ArrowRight,
    ShieldCheck,
} from 'lucide-react';

import AdminSidebarLayout from '@/layouts/admin-sidebar-layout';

interface Props {
    totalEtudiants: number;
    totalMatieres: number;
    totalCours: number;
    totalQCM: number;
    derniersEtudiants: {
        id: number;
        name: string;
        email: string;
        created_at: string;
    }[];
}

export default function AdminDashboard({
    totalEtudiants,
    totalMatieres,
    totalCours,
    totalQCM,
    derniersEtudiants,
}: Props) {
    const stats = [
        {
            label: 'Étudiants',
            value: totalEtudiants,
            icon: Users,
            color: 'bg-azure-soft text-azure',
            description: 'Comptes inscrits',
        },
        {
            label: 'Matières',
            value: totalMatieres,
            icon: BookOpen,
            color: 'bg-brand-soft text-brand',
            description: 'Matières créées',
        },
        {
            label: 'Cours',
            value: totalCours,
            icon: GraduationCap,
            color: 'bg-tang-soft text-tang',
            description: 'Cours disponibles',
        },
        {
            label: 'QCM',
            value: totalQCM,
            icon: ClipboardList,
            color: 'bg-berry-soft text-berry',
            description: 'Tests générés',
        },
    ];

    const formatDate = (date: string) =>
        new Date(date).toLocaleDateString('fr-FR', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
        });

    const getInitials = (name: string) =>
        name
            .split(' ')
            .map((part) => part[0])
            .slice(0, 2)
            .join('')
            .toUpperCase();

    return (
        <>
            <Head title="Dashboard Admin" />

            <div className="min-h-screen bg-canvas p-4 text-ink sm:p-6 lg:p-8">
                <div className="mx-auto max-w-7xl space-y-8">

                    {/* Welcome */}
                    <section className="relative overflow-hidden rounded-3xl bg-brand-deep p-7 text-white shadow-lg sm:p-9">
                        <div className="relative z-10 max-w-2xl">
                            <div className="mb-5 flex items-center gap-2">
                                <span className="rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-white/90">
                                    <ShieldCheck className="mr-1 inline h-4 w-4" />
                                    Administration
                                </span>
                            </div>

                            <h1 className="text-3xl font-extrabold sm:text-4xl">
                                Bienvenue sur votre Dashboard
                            </h1>

                            <p className="mt-3 max-w-xl text-sm leading-6 text-white/70 sm:text-base">
                                Gérez votre plateforme SmartNotes AI et
                                suivez son activité depuis un seul espace.
                            </p>

                            <Link
                                href="/admin/etudiants"
                                className="mt-7 inline-flex items-center gap-2 rounded-xl bg-tang px-5 py-3 text-sm font-bold text-white transition hover:bg-orange-600"
                            >
                                Gérer les étudiants
                                <ArrowRight className="h-4 w-4" />
                            </Link>
                        </div>

                        <div className="pointer-events-none absolute -right-10 -top-20 h-72 w-72 rounded-full border-[35px] border-white/5" />
                        <div className="pointer-events-none absolute -bottom-28 right-40 h-64 w-64 rounded-full bg-brand/30 blur-2xl" />
                    </section>

                    {/* Statistics cards */}
                    <section>
                        <div className="mb-5 flex items-center justify-between">
                            <div>
                                <h2 className="text-xl font-extrabold">
                                    Vue d'ensemble
                                </h2>
                                <p className="mt-1 text-sm text-ink/55">
                                    Résumé général de votre plateforme
                                </p>
                            </div>
                            <Activity className="h-5 w-5 text-brand" />
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                            {stats.map((stat) => {
                                const Icon = stat.icon;

                                return (
                                    <div
                                        key={stat.label}
                                        className="group rounded-2xl border border-line bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-md"
                                    >
                                        <div className="flex items-center justify-between">
                                            <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${stat.color}`}>
                                                <Icon className="h-6 w-6" />
                                            </div>
                                            <ArrowUpRight className="h-5 w-5 text-ink/25 transition group-hover:text-brand" />
                                        </div>

                                        <p className="mt-5 text-sm font-medium text-ink/60">
                                            {stat.label}
                                        </p>

                                        <p className="mt-1 text-3xl font-extrabold tracking-tight text-brand-deep">
                                            {stat.value}
                                        </p>

                                        <p className="mt-2 text-xs text-ink/45">
                                            {stat.description}
                                        </p>
                                    </div>
                                );
                            })}
                        </div>
                    </section>

                    {/* Main content */}
                    <div className="grid gap-6 lg:grid-cols-3">

                        {/* Recent students */}
                        <section className="overflow-hidden rounded-2xl border border-line bg-white shadow-sm lg:col-span-2">
                            <div className="flex items-center justify-between border-b border-line p-5 sm:p-6">
                                <div>
                                    <h2 className="text-lg font-extrabold">
                                        Derniers étudiants inscrits
                                    </h2>
                                    <p className="mt-1 text-sm text-ink/50">
                                        Les inscriptions les plus récentes
                                    </p>
                                </div>

                                <Link
                                    href="/admin/etudiants"
                                    className="flex items-center gap-1 text-sm font-bold text-brand hover:text-brand-deep"
                                >
                                    Voir tout
                                    <ArrowRight className="h-4 w-4" />
                                </Link>
                            </div>

                            {derniersEtudiants.length === 0 ? (
                                <div className="flex flex-col items-center justify-center px-5 py-14 text-center">
                                    <div className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-soft text-brand">
                                        <Users className="h-7 w-7" />
                                    </div>
                                    <p className="mt-4 font-bold">
                                        Aucun étudiant inscrit
                                    </p>
                                    <p className="mt-1 text-sm text-ink/50">
                                        Les nouvelles inscriptions apparaîtront ici.
                                    </p>
                                </div>
                            ) : (
                                <div className="divide-y divide-line">
                                    {derniersEtudiants.map((student) => (
                                        <div
                                            key={student.id}
                                            className="flex flex-col gap-3 px-5 py-4 transition hover:bg-canvas/70 sm:flex-row sm:items-center sm:justify-between sm:px-6"
                                        >
                                            <div className="flex min-w-0 items-center gap-3">
                                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-soft text-sm font-extrabold text-brand">
                                                    {getInitials(student.name)}
                                                </div>

                                                <div className="min-w-0">
                                                    <p className="truncate font-bold text-ink">
                                                        {student.name}
                                                    </p>
                                                    <p className="truncate text-sm text-ink/50">
                                                        {student.email}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-2 pl-14 text-xs text-ink/50 sm:pl-0">
                                                <CalendarDays className="h-4 w-4" />
                                                {formatDate(student.created_at)}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </section>

                        {/* Quick actions */}
                        <section className="rounded-2xl border border-line bg-white p-5 shadow-sm sm:p-6">
                            <h2 className="text-lg font-extrabold">
                                Accès rapide
                            </h2>
                            <p className="mt-1 text-sm text-ink/50">
                                Gérez les principales fonctionnalités
                            </p>

                            <div className="mt-6 space-y-3">
                                <Link
                                    href="/admin/etudiants"
                                    className="flex items-center gap-3 rounded-xl border border-line p-4 transition hover:border-brand/30 hover:bg-brand-soft/50"
                                >
                                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-azure-soft text-azure">
                                        <UserRound className="h-5 w-5" />
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <p className="text-sm font-bold">
                                            Étudiants
                                        </p>
                                        <p className="text-xs text-ink/50">
                                            Gérer les comptes
                                        </p>
                                    </div>
                                    <ArrowRight className="h-4 w-4 text-ink/40" />
                                </Link>

                                <Link
                                    href="/admin/activites"
                                    className="flex items-center gap-3 rounded-xl border border-line p-4 transition hover:border-brand/30 hover:bg-brand-soft/50"
                                >
                                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-tang-soft text-tang">
                                        <Activity className="h-5 w-5" />
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <p className="text-sm font-bold">
                                            Activités
                                        </p>
                                        <p className="text-xs text-ink/50">
                                            Consulter les activités
                                        </p>
                                    </div>
                                    <ArrowRight className="h-4 w-4 text-ink/40" />
                                </Link>
                            </div>

                            <div className="mt-6 rounded-xl bg-brand-soft p-4">
                                <div className="flex items-center gap-2 text-brand">
                                    <ShieldCheck className="h-5 w-5" />
                                    <p className="text-sm font-bold">
                                        Espace sécurisé
                                    </p>
                                </div>
                                <p className="mt-2 text-xs leading-5 text-ink/60">
                                    Vous êtes connecté à l'espace
                                    d'administration de SmartNotes AI.
                                </p>
                            </div>
                        </section>
                    </div>

                    <p className="pb-2 text-center text-xs text-ink/40">
                        SmartNotes AI · Administration
                    </p>
                </div>
            </div>
        </>
    );
}

AdminDashboard.layout = (page: React.ReactNode) => (
    <AdminSidebarLayout>{page}</AdminSidebarLayout>
);
