
import { Head, useForm, usePage } from '@inertiajs/react';
import { FormEvent } from 'react';
import { UserRound, Mail, Lock, ShieldCheck, Save } from 'lucide-react';
import AdminSidebarLayout from '@/layouts/admin-sidebar-layout';

interface Props {
    admin: {
        id: number;
        name: string;
        email: string;
    };
}

export default function Profil({ admin }: Props) {
    const { flash } = usePage<any>().props;

    const profileForm = useForm({
        name: admin.name,
        email: admin.email,
    });

    const passwordForm = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    const submitProfile = (e: FormEvent) => {
        e.preventDefault();
        profileForm.put('/admin/profil');
    };

    const submitPassword = (e: FormEvent) => {
        e.preventDefault();
        passwordForm.put('/admin/profil/password', {
            onSuccess: () => passwordForm.reset(),
        });
    };

    const inputClass =
        'w-full rounded-xl border border-line bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/10';

    return (
        <>
            <Head title="Mon profil Admin" />

            <div className="min-h-screen bg-canvas p-6 md:p-8">
                <div className="mx-auto max-w-5xl space-y-7">

                    <div>
                        <div className="flex items-center gap-3">
                            <div className="rounded-2xl bg-brand-soft p-3 text-brand">
                                <UserRound size={25} />
                            </div>
                            <div>
                                <h1 className="text-2xl font-bold text-ink">
                                    Mon profil
                                </h1>
                                <p className="mt-1 text-sm text-gray-500">
                                    Gérez vos informations personnelles et votre sécurité.
                                </p>
                            </div>
                        </div>
                    </div>

                    {flash?.success && (
                        <div className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
                            {flash.success}
                        </div>
                    )}

                    <div className="grid gap-6 md:grid-cols-[1fr_2fr]">

                        <div className="rounded-2xl border border-line bg-white p-6 shadow-sm">
                            <div className="flex flex-col items-center text-center">
                                <div className="flex h-24 w-24 items-center justify-center rounded-full bg-brand text-3xl font-bold text-white">
                                    {admin.name.charAt(0).toUpperCase()}
                                </div>

                                <h2 className="mt-4 text-lg font-bold text-ink">
                                    {admin.name}
                                </h2>

                                <p className="mt-1 text-sm text-gray-500">
                                    {admin.email}
                                </p>

                                <span className="mt-4 inline-flex items-center gap-2 rounded-full bg-brand-soft px-4 py-2 text-xs font-semibold text-brand">
                                    <ShieldCheck size={15} />
                                    Administrateur
                                </span>
                            </div>
                        </div>

                        <div className="space-y-6">

                            <form onSubmit={submitProfile}
                                className="rounded-2xl border border-line bg-white p-6 shadow-sm">
                                <div className="mb-6">
                                    <h2 className="text-lg font-bold text-ink">
                                        Informations personnelles
                                    </h2>
                                    <p className="mt-1 text-sm text-gray-500">
                                        Modifiez votre nom et votre adresse email.
                                    </p>
                                </div>

                                <div className="space-y-5">
                                    <div>
                                        <label className="mb-2 block text-sm font-semibold text-ink">
                                            Nom complet
                                        </label>
                                        <div className="relative">
                                            <UserRound className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                                            <input
                                                className={`${inputClass} pl-11`}
                                                value={profileForm.data.name}
                                                onChange={e => profileForm.setData('name', e.target.value)}
                                            />
                                        </div>
                                        {profileForm.errors.name && (
                                            <p className="mt-1 text-sm text-red-500">{profileForm.errors.name}</p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="mb-2 block text-sm font-semibold text-ink">
                                            Adresse email
                                        </label>
                                        <div className="relative">
                                            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                                            <input
                                                type="email"
                                                className={`${inputClass} pl-11`}
                                                value={profileForm.data.email}
                                                onChange={e => profileForm.setData('email', e.target.value)}
                                            />
                                        </div>
                                        {profileForm.errors.email && (
                                            <p className="mt-1 text-sm text-red-500">{profileForm.errors.email}</p>
                                        )}
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    disabled={profileForm.processing}
                                    className="mt-6 inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-deep disabled:opacity-50"
                                >
                                    <Save size={17} />
                                    Enregistrer les modifications
                                </button>
                            </form>

                            <form onSubmit={submitPassword}
                                className="rounded-2xl border border-line bg-white p-6 shadow-sm">
                                <div className="mb-6">
                                    <h2 className="text-lg font-bold text-ink">
                                        Modifier le mot de passe
                                    </h2>
                                    <p className="mt-1 text-sm text-gray-500">
                                        Choisissez un nouveau mot de passe sécurisé.
                                    </p>
                                </div>

                                <div className="space-y-5">
                                    <div>
                                        <label className="mb-2 block text-sm font-semibold text-ink">
                                            Mot de passe actuel
                                        </label>
                                        <div className="relative">
                                            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                                            <input
                                                type="password"
                                                className={`${inputClass} pl-11`}
                                                value={passwordForm.data.current_password}
                                                onChange={e => passwordForm.setData('current_password', e.target.value)}
                                            />
                                        </div>
                                        {passwordForm.errors.current_password && (
                                            <p className="mt-1 text-sm text-red-500">{passwordForm.errors.current_password}</p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="mb-2 block text-sm font-semibold text-ink">
                                            Nouveau mot de passe
                                        </label>
                                        <input
                                            type="password"
                                            className={inputClass}
                                            value={passwordForm.data.password}
                                            onChange={e => passwordForm.setData('password', e.target.value)}
                                        />
                                        {passwordForm.errors.password && (
                                            <p className="mt-1 text-sm text-red-500">{passwordForm.errors.password}</p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="mb-2 block text-sm font-semibold text-ink">
                                            Confirmer le nouveau mot de passe
                                        </label>
                                        <input
                                            type="password"
                                            className={inputClass}
                                            value={passwordForm.data.password_confirmation}
                                            onChange={e => passwordForm.setData('password_confirmation', e.target.value)}
                                        />
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    disabled={passwordForm.processing}
                                    className="mt-6 inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-deep disabled:opacity-50"
                                >
                                    <Lock size={17} />
                                    Modifier le mot de passe
                                </button>
                            </form>

                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}

Profil.layout = (page: React.ReactNode) => (
    <AdminSidebarLayout>{page}</AdminSidebarLayout>
);
