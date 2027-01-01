import { Head, Link, usePage } from '@inertiajs/react';
import { Check, Sparkles } from 'lucide-react';
import { dashboard, login, register } from '@/routes';

export default function Welcome() {
    const { auth } = usePage().props as any;

    const primary =
        'inline-flex items-center rounded-full bg-tang px-6 py-3 text-sm font-semibold text-ink transition hover:bg-tang/85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand';
    const secondary =
        'inline-flex items-center rounded-full bg-white px-6 py-3 text-sm font-semibold text-ink ring-1 ring-ink/20 transition hover:ring-ink/50';

    return (
        <>
            <Head title="SmartNotes AI" />

            <div className="min-h-screen bg-canvas font-sans text-ink">
                <div className="mx-auto max-w-6xl px-5 py-6 sm:px-8">
                    <header className="flex items-center justify-between">
                        <span className="flex items-center gap-2 text-lg font-extrabold">
                            <span className="flex size-9 items-center justify-center rounded-xl bg-tang">
                                <Sparkles size={18} />
                            </span>
                            SmartNotes AI
                        </span>

                        <nav className="flex items-center gap-2">
                            {auth?.user ? (
                                <Link href={dashboard()} className={secondary}>
                                    Mon espace
                                </Link>
                            ) : (
                                <>
                                    <Link href={login()} className="rounded-full px-4 py-2 text-sm font-semibold hover:bg-brand-soft">
                                        Se connecter
                                    </Link>
                                    <Link href={register()} className={secondary}>
                                        Créer un compte
                                    </Link>
                                </>
                            )}
                        </nav>
                    </header>

                    <main className="grid items-center gap-14 pt-16 pb-20 lg:grid-cols-2 lg:pt-24">
                        <div>
                            <h1 className="text-5xl leading-[1.05] font-extrabold tracking-tight sm:text-6xl">
                                Résume tes cours. Teste-toi. Réussis.
                            </h1>
                            <p className="mt-6 max-w-lg text-lg leading-8 text-ink/70">
                                Importe un cours en PDF, Word ou texte. L’IA en fait un résumé clair, puis un QCM corrigé pour
                                vérifier que tu as compris.
                            </p>

                            <div className="mt-9 flex flex-wrap gap-3">
                                {auth?.user ? (
                                    <Link href={dashboard()} className={primary}>
                                        Ouvrir mon espace
                                    </Link>
                                ) : (
                                    <>
                                        <Link href={register()} className={primary}>
                                            Commencer gratuitement
                                        </Link>
                                        <Link href={login()} className={secondary}>
                                            J’ai déjà un compte
                                        </Link>
                                    </>
                                )}
                            </div>
                        </div>

                        {/* Aperçu du produit */}
                        <div className="relative mx-auto h-[26rem] w-full max-w-md" aria-hidden>
                            <div className="absolute top-0 left-0 w-[78%] -rotate-3 rounded-[28px] bg-brand p-6 text-white">
                                <p className="text-xs font-semibold text-white/70">Résumé</p>
                                <p className="mt-2 text-lg leading-snug font-bold">Les réseaux de neurones apprennent en ajustant leurs poids.</p>
                                <div className="mt-4 space-y-2">
                                    <span className="block h-2 w-full rounded-full bg-white/25" />
                                    <span className="block h-2 w-4/5 rounded-full bg-white/25" />
                                    <span className="block h-2 w-3/5 rounded-full bg-white/25" />
                                </div>
                            </div>

                            <div className="absolute top-32 right-0 w-[72%] rotate-2 rounded-[28px] bg-white p-5 ring-1 ring-line">
                                <p className="text-xs font-semibold text-ink/55">Question 2 sur 5</p>
                                <p className="mt-1 font-bold">Quel est le rôle d’une fonction d’activation ?</p>
                                <div className="mt-3 space-y-2 text-sm font-medium">
                                    <span className="flex items-center gap-3 rounded-xl bg-ink/5 px-3 py-2">
                                        <b className="flex size-6 items-center justify-center rounded-lg bg-tang-soft text-[#b84300]">A</b>
                                        Stocker les données
                                    </span>
                                    <span className="flex items-center gap-3 rounded-xl bg-brand-soft px-3 py-2 text-brand-deep">
                                        <b className="flex size-6 items-center justify-center rounded-lg bg-brand text-white">
                                            <Check size={14} strokeWidth={3} />
                                        </b>
                                        Introduire de la non-linéarité
                                    </span>
                                </div>
                            </div>

                            <div className="absolute bottom-0 left-6 flex items-center gap-4 rounded-[28px] bg-sun p-5">
                                <span className="text-5xl leading-none font-extrabold">16</span>
                                <span className="text-sm leading-5 font-semibold">
                                    sur 20
                                    <br />
                                    au dernier QCM
                                </span>
                            </div>
                        </div>
                    </main>
                </div>
            </div>
        </>
    );
}