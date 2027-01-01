import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowRight, Check, GraduationCap } from 'lucide-react';
import { Empty, Page, colorFor } from '@/components/campus';

interface Matiere {
    id: number;
    name: string;
    description: string | null;
    courses_count: number;
}

interface DashboardProps {
    matieres: Matiere[];
    totalMatieres: number;
    totalCours: number;
    totalTests: number;
}

export default function Dashboard({ matieres = [], totalMatieres, totalCours, totalTests }: DashboardProps) {
    const { auth } = usePage().props as any;
    const firstName = auth?.user?.name?.split(' ')[0];

    const counters = [
        { label: 'Matières', value: totalMatieres, href: '/matieres', style: 'bg-tang text-ink' },
        { label: 'Cours', value: totalCours, href: '/cours', style: 'bg-sun text-ink' },
        { label: 'QCM', value: totalTests, href: '/tests', style: 'bg-white text-ink' },
    ];

    const steps = [
        { title: 'Créer une matière', text: 'Pour ranger vos cours.', href: '/matieres', done: totalMatieres > 0 },
        { title: 'Ajouter un cours', text: 'En texte ou en document.', href: '/cours', done: totalCours > 0 },
        { title: 'Générer un QCM', text: 'Cinq questions corrigées.', href: '/tests', done: totalTests > 0 },
    ];
    const nextStep = steps.findIndex((s) => !s.done);

    return (
        <>
            <Head title="Tableau de bord" />

            <Page
                title={firstName ? `Salut ${firstName}, on révise ?` : 'On révise ?'}
                note="Ajoutez un cours, lisez son résumé, puis testez-vous avec un QCM."
                stats={
                    <nav aria-label="Accès rapide" className="mt-8 grid gap-3 sm:grid-cols-3">
                        {counters.map((c) => (
                            <Link
                                key={c.label}
                                href={c.href}
                                className={`group flex items-center justify-between rounded-2xl px-5 py-4 transition hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${c.style}`}
                            >
                                <span>
                                    <span className="block text-4xl leading-none font-extrabold">{c.value}</span>
                                    <span className="mt-1.5 block text-sm font-semibold">{c.label}</span>
                                </span>
                                <ArrowRight className="transition group-hover:translate-x-1" size={20} />
                            </Link>
                        ))}
                    </nav>
                }
            >
                <div className="grid gap-10 lg:grid-cols-3">
                    {/* Matières */}
                    <section className="lg:col-span-2">
                        <div className="mb-4 flex items-baseline justify-between">
                            <h2 className="text-xl font-bold">Tes matières</h2>
                            <Link href="/matieres" className="text-sm font-semibold text-brand hover:underline">
                                Tout voir
                            </Link>
                        </div>

                        {matieres.length === 0 ? (
                            <Empty
                                icon={GraduationCap}
                                title="Aucune matière"
                                text="Créez votre première matière pour y ranger vos cours."
                            />
                        ) : (
                            <div className="grid gap-4 sm:grid-cols-2">
                                {matieres.slice(0, 4).map((m) => {
                                    const c = colorFor(m.id);
                                    return (
                                        <Link
                                            key={m.id}
                                            href="/cours"
                                            className={`flex items-center gap-4 rounded-[24px] p-5 transition hover:-translate-y-0.5 ${c.soft}`}
                                        >
                                            <span
                                                className={`flex size-12 shrink-0 items-center justify-center rounded-2xl text-lg font-extrabold ${c.solid}`}
                                            >
                                                {m.name.charAt(0).toUpperCase()}
                                            </span>
                                            <span className="min-w-0">
                                                <span className="block truncate font-bold">{m.name}</span>
                                                <span className={`text-sm font-semibold ${c.text}`}>
                                                    {m.courses_count} cours
                                                </span>
                                            </span>
                                        </Link>
                                    );
                                })}
                            </div>
                        )}
                    </section>

                    {/* Démarrage : une vraie séquence, donc numérotée */}
                    <section>
                        <h2 className="mb-4 text-xl font-bold">Pour bien démarrer</h2>
                        <ol className="space-y-3">
                            {steps.map((s, i) => (
                                <li key={s.title}>
                                    <Link
                                        href={s.href}
                                        className={`flex items-center gap-4 rounded-2xl bg-white p-4 ring-1 transition hover:ring-brand ${
                                            i === nextStep ? 'ring-2 ring-tang' : 'ring-line'
                                        }`}
                                    >
                                        <span
                                            className={`flex size-9 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                                                s.done ? 'bg-brand text-white' : i === nextStep ? 'bg-tang text-ink' : 'bg-ink/8 text-ink/60'
                                            }`}
                                        >
                                            {s.done ? <Check size={17} strokeWidth={3} /> : i + 1}
                                        </span>
                                        <span>
                                            <span className={`block text-sm font-bold ${s.done ? 'text-ink/50 line-through' : ''}`}>
                                                {s.title}
                                            </span>
                                            <span className="text-xs text-ink/60">{s.text}</span>
                                        </span>
                                    </Link>
                                </li>
                            ))}
                        </ol>
                    </section>
                </div>
            </Page>
        </>
    );
}
