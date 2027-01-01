
import { AlertTriangle, Trash2, Power, X } from 'lucide-react';

interface Props {
    open: boolean;
    type: 'delete' | 'status';
    title: string;
    description: string;
    confirmText: string;
    onConfirm: () => void;
    onClose: () => void;
}

export default function ConfirmDialog({
    open,
    type,
    title,
    description,
    confirmText,
    onConfirm,
    onClose,
}: Props) {
    if (!open) return null;

    const isDelete = type === 'delete';

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-ink/50 p-4 backdrop-blur-sm">
            <div className="w-full max-w-md animate-in fade-in zoom-in-95 rounded-3xl bg-white p-7 shadow-2xl">
                <div className="flex items-start justify-between">
                    <div className={`flex h-14 w-14 items-center justify-center rounded-2xl ${
                        isDelete ? 'bg-berry-soft text-berry' : 'bg-sun-soft text-ink'
                    }`}>
                        {isDelete ? <Trash2 size={27} /> : <Power size={27} />}
                    </div>

                    <button
                        onClick={onClose}
                        className="rounded-xl p-2 text-ink/40 transition hover:bg-canvas hover:text-ink"
                    >
                        <X size={20} />
                    </button>
                </div>

                <h2 className="mt-5 text-xl font-extrabold text-ink">
                    {title}
                </h2>

                <p className="mt-3 text-sm leading-6 text-ink/60">
                    {description}
                </p>

                {isDelete && (
                    <div className="mt-4 flex gap-2 rounded-xl bg-berry-soft p-3 text-sm text-berry">
                        <AlertTriangle size={19} className="shrink-0" />
                        <span>Cette action est définitive et ne peut pas être annulée.</span>
                    </div>
                )}

                <div className="mt-7 flex gap-3">
                    <button
                        onClick={onClose}
                        className="flex-1 rounded-xl border border-line px-4 py-3 text-sm font-bold text-ink transition hover:bg-canvas"
                    >
                        Annuler
                    </button>

                    <button
                        onClick={onConfirm}
                        className={`flex-1 rounded-xl px-4 py-3 text-sm font-bold text-white transition hover:opacity-90 ${
                            isDelete ? 'bg-berry' : 'bg-brand'
                        }`}
                    >
                        {confirmText}
                    </button>
                </div>
            </div>
        </div>
    );
}
