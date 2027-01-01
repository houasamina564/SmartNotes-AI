// resources/js/components/campus.tsx
import { X } from 'lucide-react';
import { useEffect, type ButtonHTMLAttributes, type ElementType, type ReactNode } from 'react';

/* ---------- Une couleur par matière (réutilisée partout) ---------- */

export const palette = [
    { solid: 'bg-tang text-ink', soft: 'bg-tang-soft', text: 'text-[#b84300]', bar: 'bg-tang' },
    { solid: 'bg-brand text-white', soft: 'bg-brand-soft', text: 'text-brand-deep', bar: 'bg-brand' },
    { solid: 'bg-sun text-ink', soft: 'bg-sun-soft', text: 'text-[#7a5a00]', bar: 'bg-sun' },
    { solid: 'bg-berry text-white', soft: 'bg-berry-soft', text: 'text-berry', bar: 'bg-berry' },
    { solid: 'bg-azure text-white', soft: 'bg-azure-soft', text: 'text-azure', bar: 'bg-azure' },
];

export const colorFor = (id: number) => palette[Math.abs(id) % palette.length];

/* ---------- Page : bandeau teal + contenu ---------- */

export function Page({
    title,
    note,
    action,
    stats,
    children,
}: {
    title: string;
    note?: string;
    action?: ReactNode;
    stats?: ReactNode;
    children: ReactNode;
}) {
    return (
        <div className="min-h-screen bg-canvas font-sans text-ink">
            <header className="rounded-b-[2.5rem] bg-brand-deep text-white">
                <div className="mx-auto max-w-6xl px-5 pt-10 pb-12 sm:px-8">
                    <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
                        <div>
                            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{title}</h1>
                            {note && <p className="mt-2 max-w-xl text-base leading-7 text-white/75">{note}</p>}
                        </div>
                        {action}
                    </div>
                    {stats}
                </div>
            </header>

            <main className="mx-auto max-w-6xl px-5 py-10 sm:px-8">{children}</main>
        </div>
    );
}

/* ---------- Boutons (pilules) ---------- */

type Variant = 'primary' | 'secondary' | 'ghost' | 'onDark' | 'danger' | 'quiet';

const base =
    'inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:cursor-not-allowed disabled:opacity-50';

const variants: Record<Variant, string> = {
    primary: 'bg-tang text-ink hover:bg-tang/85',
    secondary: 'bg-brand text-white hover:bg-brand-deep',
    ghost: 'bg-white text-ink ring-1 ring-ink/20 hover:ring-ink/50',
    onDark: 'bg-white/10 text-white ring-1 ring-white/30 hover:bg-white/20',
    danger: 'bg-berry text-white hover:bg-berry/90',
    quiet: 'text-brand hover:bg-brand-soft',
};

export function Btn({
    variant = 'primary',
    className = '',
    ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
    return <button type="button" className={`${base} ${variants[variant]} ${className}`} {...props} />;
}

export function IconBtn({
    label,
    danger,
    className = '',
    ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { label: string; danger?: boolean }) {
    return (
        <button
            type="button"
            aria-label={label}
            title={label}
            className={`rounded-full bg-white p-2 text-ink/65 ring-1 ring-ink/15 transition focus-visible:outline-2 focus-visible:outline-brand ${
                danger ? 'hover:text-berry hover:ring-berry' : 'hover:text-brand hover:ring-brand'
            } ${className}`}
            {...props}
        />
    );
}

/* ---------- Étiquettes ---------- */

const tones = {
    brand: 'bg-brand-soft text-brand-deep',
    tang: 'bg-tang-soft text-[#b84300]',
    sun: 'bg-sun-soft text-[#7a5a00]',
    berry: 'bg-berry-soft text-berry',
    azure: 'bg-azure-soft text-azure',
    ink: 'bg-ink/8 text-ink/75',
};

export function Chip({ tone = 'ink', children }: { tone?: keyof typeof tones; children: ReactNode }) {
    return (
        <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${tones[tone]}`}>
            {children}
        </span>
    );
}

/* ---------- Formulaires ---------- */

export const fieldClass =
    'w-full rounded-xl border border-line bg-white px-4 py-3 text-sm outline-none transition focus:border-brand focus:ring-4 focus:ring-brand/15';

export function Field({
    label,
    error,
    hint,
    children,
}: {
    label: string;
    error?: string;
    hint?: string;
    children: ReactNode;
}) {
    return (
        <div>
            <label className="mb-1.5 block text-sm font-semibold">{label}</label>
            {children}
            {hint && !error && <p className="mt-1.5 text-xs text-ink/55">{hint}</p>}
            {error && <p className="mt-1.5 text-sm font-medium text-berry">{error}</p>}
        </div>
    );
}

/* ---------- Modale (feuille en bas sur mobile) ---------- */

export function Modal({
    open,
    onClose,
    title,
    children,
    wide,
}: {
    open: boolean;
    onClose: () => void;
    title: string;
    children: ReactNode;
    wide?: boolean;
}) {
    useEffect(() => {
        if (!open) return;
        const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [open, onClose]);

    if (!open) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/60 sm:items-center sm:p-4" onClick={onClose}>
            <div
                role="dialog"
                aria-modal="true"
                aria-label={title}
                onClick={(e) => e.stopPropagation()}
                className={`max-h-[92vh] w-full overflow-y-auto rounded-t-[28px] bg-white p-6 sm:rounded-[28px] ${
                    wide ? 'sm:max-w-xl' : 'sm:max-w-md'
                }`}
            >
                <div className="mb-5 flex items-center justify-between gap-4">
                    <h2 className="text-xl font-bold">{title}</h2>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Fermer"
                        className="rounded-full p-2 text-ink/50 hover:bg-ink/8 hover:text-ink"
                    >
                        <X size={20} />
                    </button>
                </div>
                {children}
            </div>
        </div>
    );
}

export function Confirm({
    open,
    title,
    text,
    busy,
    confirmLabel = 'Supprimer',
    onCancel,
    onConfirm,
}: {
    open: boolean;
    title: string;
    text: string;
    busy?: boolean;
    confirmLabel?: string;
    onCancel: () => void;
    onConfirm: () => void;
}) {
    return (
        <Modal open={open} onClose={onCancel} title={title}>
            <p className="text-sm leading-6 text-ink/75">{text}</p>
            <div className="mt-6 flex justify-end gap-3">
                <Btn variant="ghost" onClick={onCancel} disabled={busy}>
                    Annuler
                </Btn>
                <Btn variant="danger" onClick={onConfirm} disabled={busy}>
                    {busy ? 'Suppression…' : confirmLabel}
                </Btn>
            </div>
        </Modal>
    );
}

/* ---------- État vide ---------- */

export function Empty({
    icon: Icon,
    title,
    text,
    action,
}: {
    icon: ElementType;
    title: string;
    text: string;
    action?: ReactNode;
}) {
    return (
        <div className="rounded-[28px] border-2 border-dashed border-line bg-white px-6 py-14 text-center">
            <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-tang-soft text-[#b84300]">
                <Icon size={26} />
            </div>
            <h3 className="mt-4 text-lg font-bold">{title}</h3>
            <p className="mx-auto mt-1.5 max-w-sm text-sm leading-6 text-ink/65">{text}</p>
            {action && <div className="mt-6">{action}</div>}
        </div>
    );
}