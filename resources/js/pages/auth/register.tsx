
import { Form, Head } from '@inertiajs/react';
import {
    BrainCircuit,
    User,
    Mail,
    LockKeyhole,
    ArrowRight,
} from 'lucide-react';

import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { login } from '@/routes';
import { store } from '@/routes/register';

type Props = {
    passwordRules: string;
};

const inputClass =
    'h-12 rounded-xl border-line bg-white pl-11 text-sm text-ink shadow-none transition-all placeholder:text-ink/40 focus-visible:border-brand focus-visible:ring-4 focus-visible:ring-brand/15';

export default function Register({ passwordRules }: Props) {
    return (
        <>
            <Head title="Inscription - SmartNotes AI" />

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

                    {/* Registration form */}
                    <section className="overflow-hidden rounded-[28px] border border-line bg-white shadow-sm">

                        <div className="bg-brand-deep px-6 py-7 text-white sm:px-8">
                            <div className="mb-3 inline-flex items-center rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-white/85">
                                Bienvenue sur SmartNotes AI
                            </div>

                            <h2 className="text-2xl font-extrabold tracking-tight">
                                Créer votre compte
                            </h2>

                            <p className="mt-2 text-sm leading-6 text-white/70">
                                Rejoignez votre espace de révision et préparez
                                vos examens intelligemment.
                            </p>
                        </div>

                        <div className="p-6 sm:p-8">
                            <Form
                                {...store.form()}
                                resetOnSuccess={['password', 'password_confirmation']}
                                disableWhileProcessing
                                className="flex flex-col gap-5"
                            >
                                {({ processing, errors }) => (
                                    <>
                                        {/* Name */}
                                        <div className="grid gap-2">
                                            <Label htmlFor="name" className="font-semibold text-ink">
                                                Nom complet
                                            </Label>

                                            <div className="relative">
                                                <User className="pointer-events-none absolute left-3.5 top-1/2 size-[18px] -translate-y-1/2 text-brand" />
                                                <Input
                                                    id="name"
                                                    type="text"
                                                    name="name"
                                                    required
                                                    autoFocus
                                                    autoComplete="name"
                                                    placeholder="Votre nom complet"
                                                    className={inputClass}
                                                />
                                            </div>

                                            <InputError message={errors.name} />
                                        </div>

                                        {/* Email */}
                                        <div className="grid gap-2">
                                            <Label htmlFor="email" className="font-semibold text-ink">
                                                Adresse e-mail
                                            </Label>

                                            <div className="relative">
                                                <Mail className="pointer-events-none absolute left-3.5 top-1/2 size-[18px] -translate-y-1/2 text-brand" />
                                                <Input
                                                    id="email"
                                                    type="email"
                                                    name="email"
                                                    required
                                                    autoComplete="email"
                                                    placeholder="email@example.com"
                                                    className={inputClass}
                                                />
                                            </div>

                                            <InputError message={errors.email} />
                                        </div>

                                        {/* Password */}
                                        <div className="grid gap-2">
                                            <Label htmlFor="password" className="font-semibold text-ink">
                                                Mot de passe
                                            </Label>

                                            <div className="relative">
                                                <LockKeyhole className="pointer-events-none absolute left-3.5 top-1/2 z-10 size-[18px] -translate-y-1/2 text-brand" />
                                                <PasswordInput
                                                    id="password"
                                                    name="password"
                                                    required
                                                    autoComplete="new-password"
                                                    placeholder="Créer un mot de passe"
                                                    passwordrules={passwordRules}
                                                    className={inputClass}
                                                />
                                            </div>

                                            <InputError message={errors.password} />
                                        </div>

                                        {/* Confirm password */}
                                        <div className="grid gap-2">
                                            <Label htmlFor="password_confirmation" className="font-semibold text-ink">
                                                Confirmer le mot de passe
                                            </Label>

                                            <div className="relative">
                                                <LockKeyhole className="pointer-events-none absolute left-3.5 top-1/2 z-10 size-[18px] -translate-y-1/2 text-brand" />
                                                <PasswordInput
                                                    id="password_confirmation"
                                                    name="password_confirmation"
                                                    required
                                                    autoComplete="new-password"
                                                    placeholder="Confirmer votre mot de passe"
                                                    passwordrules={passwordRules}
                                                    className={inputClass}
                                                />
                                            </div>

                                            <InputError message={errors.password_confirmation} />
                                        </div>

                                        {/* Submit */}
                                        <Button
                                            type="submit"
                                            disabled={processing}
                                            className="mt-2 h-12 w-full rounded-xl bg-tang font-bold text-ink shadow-sm transition hover:bg-tang/85"
                                        >
                                            {processing ? (
                                                <>
                                                    <Spinner />
                                                    Création en cours...
                                                </>
                                            ) : (
                                                <>
                                                    Créer mon compte
                                                    <ArrowRight className="ml-2 size-4" />
                                                </>
                                            )}
                                        </Button>
                                    </>
                                )}
                            </Form>

                            <div className="my-6 flex items-center gap-3">
                                <div className="h-px flex-1 bg-line" />
                                <span className="text-xs font-medium text-ink/40">
                                    OU
                                </span>
                                <div className="h-px flex-1 bg-line" />
                            </div>

                            <div className="text-center text-sm text-ink/65">
                                Vous avez déjà un compte ?{' '}
                                <TextLink
                                    href={login()}
                                    className="font-bold text-brand hover:text-tang hover:underline"
                                >
                                    Se connecter
                                </TextLink>
                            </div>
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

Register.layout = {
    title: 'Créer un compte',
    description: 'Créez votre compte SmartNotes AI',
};
