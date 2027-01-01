
import { useState } from 'react';
import { Form, Head } from '@inertiajs/react';
import {
    BrainCircuit,
    Mail,
    LockKeyhole,
    ArrowRight,
    GraduationCap,
    ShieldCheck,
} from 'lucide-react';

import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
import TextLink from '@/components/text-link';
import PasskeyVerify from '@/components/passkey-verify';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { register } from '@/routes';
import { store } from '@/routes/login';
import { request } from '@/routes/password';

type Props = {
    status?: string;
    canResetPassword: boolean;
};

type LoginSpace = 'candidat' | 'admin';

const inputClass =
    'h-12 rounded-xl border-line bg-white pl-11 text-sm text-ink shadow-none transition-all placeholder:text-ink/40 focus-visible:border-brand focus-visible:ring-4 focus-visible:ring-brand/15';

export default function Login({ status, canResetPassword }: Props) {
    const [space, setSpace] = useState<LoginSpace>('candidat');

    const isCandidat = space === 'candidat';

    return (
        <>
            <Head title="Connexion - SmartNotes AI" />

            <main className="min-h-screen bg-canvas px-4 py-10 font-sans text-ink sm:py-14">
                <div className="mx-auto w-full max-w-[520px]">

                    {/* Application identity */}
                    <div className="mb-8 text-center">
                        <div className="mx-auto mb-4 flex size-16 items-center justify-center rounded-2xl bg-tang text-ink shadow-lg shadow-tang/20">
                            <BrainCircuit className="size-8" strokeWidth={2} />
                        </div>

                        <h1 className="text-3xl font-extrabold tracking-tight text-brand-deep">
                            SmartNotes <span className="text-tang">AI</span>
                        </h1>

                        <p className="mt-2 text-sm text-ink/60">
                            Votre espace intelligent d'apprentissage
                        </p>
                    </div>

                    {/* Login form */}
                    <section className="overflow-hidden rounded-[28px] border border-line bg-white shadow-sm">

                        <div className="bg-brand-deep px-6 py-7 text-white sm:px-8">
                            <div className="mb-3 inline-flex items-center rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-white/85">
                                Heureux de vous revoir !
                            </div>

                            <h2 className="text-2xl font-extrabold tracking-tight">
                                Connexion
                            </h2>

                            <p className="mt-2 text-sm leading-6 text-white/70">
                                Connectez-vous à votre espace et continuez
                                votre préparation aux examens.
                            </p>
                        </div>

                        <div className="p-6 sm:p-8">

                            {/* Choix de l'espace */}
                            <div className="mb-6">
                                <Label className="mb-3 block font-semibold text-ink">
                                    Choisissez votre espace
                                </Label>

                                <div className="grid grid-cols-2 gap-3">
                                    <button
                                        type="button"
                                        onClick={() => setSpace('candidat')}
                                        aria-pressed={isCandidat}
                                        className={`flex h-14 items-center justify-center gap-2 rounded-xl border text-sm font-bold transition-all ${
                                            isCandidat
                                                ? 'border-brand bg-brand-soft text-brand-deep shadow-sm'
                                                : 'border-line bg-white text-ink/60 hover:border-brand/40'
                                        }`}
                                    >
                                        <GraduationCap className="size-5" />
                                        Candidat
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => setSpace('admin')}
                                        aria-pressed={!isCandidat}
                                        className={`flex h-14 items-center justify-center gap-2 rounded-xl border text-sm font-bold transition-all ${
                                            !isCandidat
                                                ? 'border-tang bg-tang/10 text-brand-deep shadow-sm'
                                                : 'border-line bg-white text-ink/60 hover:border-tang/40'
                                        }`}
                                    >
                                        <ShieldCheck className="size-5" />
                                        Administrateur
                                    </button>
                                </div>

                                <p className="mt-3 text-center text-xs text-ink/50">
                                    {isCandidat
                                        ? 'Connectez-vous pour accéder à vos cours et QCM.'
                                        : 'Accès réservé à l’administrateur de la plateforme.'}
                                </p>
                            </div>

                            <Form
                                {...store.form()}
                                resetOnSuccess={['password']}
                                className="flex flex-col gap-5"
                            >
                                {({ processing, errors }) => (
                                    <>
                                        <input
                                            type="hidden"
                                            name="account_type"
                                            value={space}
                                        />

                                        {/* Email */}
                                        <div className="grid gap-2">
                                            <Label
                                                htmlFor="email"
                                                className="font-semibold text-ink"
                                            >
                                                Adresse e-mail
                                            </Label>

                                            <div className="relative">
                                                <Mail className="pointer-events-none absolute left-3.5 top-1/2 size-[18px] -translate-y-1/2 text-brand" />
                                                <Input
                                                    id="email"
                                                    type="email"
                                                    name="email"
                                                    required
                                                    autoFocus
                                                    autoComplete="email"
                                                    placeholder="email@example.com"
                                                    className={inputClass}
                                                />
                                            </div>

                                            <InputError message={errors.email} />
                                        </div>

                                        {/* Password */}
                                        <div className="grid gap-2">
                                            <div className="flex items-center justify-between gap-2">
                                                <Label
                                                    htmlFor="password"
                                                    className="font-semibold text-ink"
                                                >
                                                    Mot de passe
                                                </Label>

                                                {canResetPassword && (
                                                    <TextLink
                                                        href={request()}
                                                        className="text-xs font-bold text-brand hover:text-tang hover:underline"
                                                    >
                                                        Mot de passe oublié ?
                                                    </TextLink>
                                                )}
                                            </div>

                                            <div className="relative">
                                                <LockKeyhole className="pointer-events-none absolute left-3.5 top-1/2 z-10 size-[18px] -translate-y-1/2 text-brand" />
                                                <PasswordInput
                                                    id="password"
                                                    name="password"
                                                    required
                                                    autoComplete="current-password"
                                                    placeholder="Votre mot de passe"
                                                    className={inputClass}
                                                />
                                            </div>

                                            <InputError message={errors.password} />
                                        </div>

                                        {/* Remember me */}
                                        <div className="flex items-center gap-2.5">
                                            <Checkbox
                                                id="remember"
                                                name="remember"
                                                className="border-line data-[state=checked]:border-brand data-[state=checked]:bg-brand"
                                            />
                                            <Label
                                                htmlFor="remember"
                                                className="cursor-pointer text-sm font-medium text-ink/65"
                                            >
                                                Se souvenir de moi
                                            </Label>
                                        </div>

                                        {/* Submit */}
                                        <Button
                                            type="submit"
                                            disabled={processing}
                                            className="mt-1 h-12 w-full rounded-xl bg-tang font-bold text-ink shadow-sm transition hover:bg-tang/85"
                                        >
                                            {processing ? (
                                                <>
                                                    <Spinner />
                                                    Connexion en cours...
                                                </>
                                            ) : (
                                                <>
                                                    Se connecter
                                                    <ArrowRight className="ml-2 size-4" />
                                                </>
                                            )}
                                        </Button>
                                    </>
                                )}
                            </Form>

                            {/* Status message */}
                            {status && (
                                <div className="mt-5 rounded-xl border border-brand/20 bg-brand-soft p-3 text-center text-sm font-medium text-brand-deep">
                                    {status}
                                </div>
                            )}

                            {/* Passkey */}
                            <div className="my-6 flex items-center gap-3">
                                <div className="h-px flex-1 bg-line" />
                                <span className="text-xs font-medium text-ink/40">
                                    OU
                                </span>
                                <div className="h-px flex-1 bg-line" />
                            </div>

                            <PasskeyVerify />

                            {/* Register link - Candidat seulement */}
                            {isCandidat ? (
                                <div className="mt-6 border-t border-line pt-5 text-center text-sm text-ink/65">
                                    Vous n'avez pas de compte ?{' '}
                                    <TextLink
                                        href={register()}
                                        className="font-bold text-brand hover:text-tang hover:underline"
                                    >
                                        Créer un compte
                                    </TextLink>
                                </div>
                            ) : (
                                <div className="mt-6 border-t border-line pt-5 text-center text-xs font-medium text-ink/50">
                                    Espace administrateur · Inscription non disponible
                                </div>
                            )}
                        </div>
                    </section>

                    <p className="mt-6 text-center text-xs text-ink/40">
                        © 2026 SmartNotes AI. Tous droits réservés.
                    </p>
                </div>
            </main>
        </>
    );
}

Login.layout = {
    title: 'Connexion à votre compte',
    description: 'Accédez à votre espace SmartNotes AI',
};
