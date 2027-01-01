import { Head, Link, router, useForm } from '@inertiajs/react';
import { useEffect } from 'react';
import { Btn, Page, fieldClass } from '@/components/campus';

type Person = { id: number; name: string };
type Msg = { id: number; sender_id: number; body: string };

export default function Messages({ users, selected, messages }: { users: Person[]; selected: Person | null; messages: Msg[] }) {
    const form = useForm({ body: '' });

    useEffect(() => {
        if (!selected) return;
        const id = setInterval(() => router.reload({ only: ['messages'] }), 3000);
        return () => clearInterval(id);
    }, [selected?.id]);

    const send = (e: React.FormEvent) => {
        e.preventDefault();
        form.post(`/messages/${selected!.id}`, { preserveScroll: true, onSuccess: () => form.reset() });
    };

    return (
        <>
            <Head title="Messages" />
            <Page title="Messages" note="Discutez avec l’administrateur ou un autre candidat.">
                <div className="grid gap-4 md:grid-cols-[220px_1fr]">
                    <ul className="space-y-2">
                        {users.map((u) => (
                            <li key={u.id}>
                                <Link href={`/messages/${u.id}`} className={`block rounded-xl p-3 ring-1 ring-line ${selected?.id === u.id ? 'bg-ink text-white' : 'bg-white'}`}>
                                    {u.name}
                                </Link>
                            </li>
                        ))}
                    </ul>

                    <div className="rounded-2xl bg-white p-4 ring-1 ring-line">
                        {!selected ? (
                            <p>Choisissez une personne.</p>
                        ) : (
                            <>
                                <div className="flex max-h-96 flex-col gap-2 overflow-y-auto">
                                    {messages.map((m) => (
                                        <p key={m.id} className={`max-w-[75%] rounded-2xl px-4 py-2 whitespace-pre-wrap ${m.sender_id === selected.id ? 'self-start bg-slate-100 text-slate-800' : 'self-end bg-sky-600 text-white'}`}>
                                            {m.body}
                                        </p>
                                    ))}
                                </div>
                                <form onSubmit={send} className="mt-4 flex gap-2">
                                    <input value={form.data.body} onChange={(e) => form.setData('body', e.target.value)} placeholder="Votre message" className={fieldClass} />
                                    <Btn type="submit" disabled={form.processing || !form.data.body.trim()}>Envoyer</Btn>
                                </form>
                            </>
                        )}
                    </div>
                </div>
            </Page>
        </>
    );
}
