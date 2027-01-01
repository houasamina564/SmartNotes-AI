import { usePage } from '@inertiajs/react';
import { Bell } from 'lucide-react';
import { useEffect, useState } from 'react';

type Alerts = { messages: { id: number; text: string }[]; users: { id: number; name: string }[] };

export default function NotificationBell() {
    const { auth } = usePage().props as any;
    const key = `seen-user-${auth.user.id}`;
    const [data, setData] = useState<Alerts>({ messages: [], users: [] });
    const [seen, setSeen] = useState(() => Number(localStorage.getItem(key) ?? 0));
    const [open, setOpen] = useState(false);

    useEffect(() => {
        const load = () =>
            fetch('/alerts', { headers: { Accept: 'application/json' } })
                .then((r) => (r.ok ? r.json() : Promise.reject()))
                .then(setData)
                .catch(() => {});
        load();
        const id = setInterval(load, 5000);
        window.addEventListener('messages-read', load);
        return () => { clearInterval(id); window.removeEventListener('messages-read', load); };
    }, []);

    const count = data.messages.length + data.users.filter((u) => u.id > seen).length;

    const toggle = () => {
        if (open && data.users.length) {
            const last = data.users[0].id;
            localStorage.setItem(key, String(last));
            setSeen(last);
        }
        setOpen(!open);
    };

    return (
        <div className="mr-2">
            <button type="button" onClick={toggle} aria-label="Notifications" className="relative flex size-10 items-center justify-center rounded-full text-ink hover:bg-brand-soft hover:text-brand-deep">
                <Bell className="size-5" />
                {count > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-xs font-bold text-white">{count}</span>
                )}
            </button>

            {open && (
                <div className="fixed top-[4.5rem] right-3 z-50 w-80 max-w-[calc(100vw-1.5rem)] rounded-2xl bg-white p-3 text-sm text-ink shadow-xl ring-1 ring-line">
                    <p className="mb-2 font-bold text-brand-deep">Notifications</p>
                    {data.messages.map((m) => <button type="button" key={`m${m.id}`} onClick={() => { setOpen(false); window.dispatchEvent(new CustomEvent('open-chat', { detail: m.id })); }} className="block w-full rounded-xl p-2 text-left hover:bg-brand-soft">💬 {m.text}</button>)}
                    {data.users.map((u) => <p key={`u${u.id}`} className="rounded-xl p-2 hover:bg-brand-soft">👤 Nouveau candidat : {u.name}</p>)}
                    {!data.messages.length && !data.users.length && <p className="text-ink/55">Aucune notification.</p>}
                </div>
            )}
        </div>
    );
}
