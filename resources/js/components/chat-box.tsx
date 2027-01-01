import { MessageSquare, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Btn, fieldClass } from '@/components/campus';

type Person = { id: number; name: string; admin: boolean; unread: number };
type Msg = { id: number; sender_id: number; body: string };

const getJson = (url: string) => fetch(url, { headers: { Accept: 'application/json' } }).then((r) => (r.ok ? r.json() : Promise.reject()));

export default function ChatBox() {
    const [open, setOpen] = useState(false);
    const [users, setUsers] = useState<Person[]>([]);
    const [selected, setSelected] = useState<Person | null>(null);
    const [messages, setMessages] = useState<Msg[]>([]);
    const [body, setBody] = useState('');

    useEffect(() => {
        const load = () => getJson('/chat').then(setUsers).catch(() => {});
        load();
        const id = setInterval(load, 5000);
        return () => clearInterval(id);
    }, [open]);

    const unread = users.reduce((n, u) => n + (open && u.id === selected?.id ? 0 : u.unread), 0);

    useEffect(() => {
        setMessages([]);
        if (!open || !selected) return;
        let active = true;
        const load = () => getJson(`/chat/${selected.id}`).then((m) => { if (!active) return; setMessages(m); window.dispatchEvent(new Event('messages-read')); }).catch(() => {});
        load();
        const id = setInterval(load, 3000);
        return () => { active = false; clearInterval(id); };
    }, [open, selected]);

    useEffect(() => {
        const openChat = (e: Event) => {
            const user = users.find((u) => u.id === (e as CustomEvent<number>).detail);
            if (user) { setSelected(user); setOpen(true); }
        };
        window.addEventListener('open-chat', openChat);
        return () => window.removeEventListener('open-chat', openChat);
    }, [users]);

    const send = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selected || !body.trim()) return;
        const token = decodeURIComponent(document.cookie.match(/XSRF-TOKEN=([^;]+)/)?.[1] ?? '');
        const res = await fetch(`/chat/${selected.id}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json', 'X-XSRF-TOKEN': token },
            body: JSON.stringify({ body }),
        });
        if (!res.ok) return alert('Message non envoyé');
        const msg = await res.json();
        setMessages((list) => [...list, msg]);
        setBody('');
    };

    return (
        <div className="mr-2 ml-auto">
            <button
                type="button"
                onClick={() => setOpen(!open)}
                aria-label="Messages"
                aria-expanded={open}
                title="Messages"
                className={`relative flex size-10 items-center justify-center rounded-full transition ${open ? 'bg-brand-soft text-brand-deep' : 'text-ink hover:bg-brand-soft hover:text-brand-deep'}`}
            >
                <MessageSquare className="size-5" />
                {unread > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-xs font-bold text-white">
                        {unread}
                    </span>
                )}
            </button>

            {open && (
                <div className="fixed top-[4.5rem] right-3 z-50 w-[22rem] max-w-[calc(100vw-1.5rem)] overflow-hidden rounded-2xl bg-white text-ink shadow-xl ring-1 ring-line">
                    <div className="flex items-center justify-between bg-brand-soft px-4 py-3">
                        <p className="flex items-center gap-2 text-sm font-bold text-brand-deep">
                            <MessageSquare size={16} />
                            Messages
                        </p>
                        <button type="button" onClick={() => setOpen(false)} aria-label="Fermer" className="rounded-full p-1 text-brand-deep hover:bg-white">
                            <X size={16} />
                        </button>
                    </div>

                    <div className="space-y-3 p-3">
                        {selected ? (
                            <button type="button" onClick={() => setSelected(null)} className="flex w-full items-center gap-2 text-sm font-bold text-brand-deep">
                                ← {selected.name}
                            </button>
                        ) : (
                            <ul className="max-h-80 space-y-1 overflow-y-auto">
                                {[...users].sort((a, b) => b.unread - a.unread).map((u) => (
                                    <li key={u.id}>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setSelected(u);
                                                setUsers((list) => list.map((x) => (x.id === u.id ? { ...x, unread: 0 } : x)));
                                            }}
                                            className="flex w-full items-center gap-3 rounded-xl p-2 text-left text-sm hover:bg-brand-soft"
                                        >
                                            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand-soft font-bold text-brand-deep">
                                                {u.name.charAt(0).toUpperCase()}
                                            </span>
                                            <span className="min-w-0 flex-1 truncate font-semibold">{u.name}{u.admin ? ' (Admin)' : ''}</span>
                                            {u.unread > 0 && (
                                                <span className="rounded-full bg-red-600 px-2 text-xs font-bold text-white">{u.unread}</span>
                                            )}
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        )}

                        {selected ? (
                            <>
                                <div className="flex h-64 flex-col gap-2 overflow-y-auto py-1">
                                    {messages.length === 0 && <p className="m-auto text-sm text-ink/55">Aucun message pour le moment.</p>}
                                    {messages.map((m) => (
                                        <p
                                            key={m.id}
                                            className={`max-w-[80%] rounded-2xl px-3.5 py-2 text-sm leading-6 break-words ${m.sender_id === selected.id ? 'self-start rounded-bl-md bg-brand-soft text-ink' : 'self-end rounded-br-md bg-brand text-white'}`}
                                        >
                                            {m.body}
                                        </p>
                                    ))}
                                </div>
                                <form onSubmit={send} className="flex gap-2 border-t border-line pt-3">
                                    <input value={body} onChange={(e) => setBody(e.target.value)} placeholder="Votre message" className={`${fieldClass} min-w-0 flex-1`} />
                                    <Btn type="submit" disabled={!body.trim()}>Envoyer</Btn>
                                </form>
                            </>
                        ) : (
                            null
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
