type Props = {
    summary: string | null;
    keyPoints?: string[] | null;
    concepts?: { name: string; definition: string }[] | null;
    unclear?: string[] | null;
};

const card = 'rounded-2xl border p-5 shadow-sm';

export default function SummaryCards({ summary, keyPoints, concepts, unclear }: Props) {
    const lines = (summary ?? '').replace(/\*\*/g, '').split('\n').map((l) => l.trim()).filter(Boolean);

    return (
        <div className="mt-4 space-y-4 leading-7">
            <section className={`${card} border-sky-200 bg-sky-50 text-slate-800`}>
                <h3 className="mb-2 text-lg font-semibold">📘 Résumé</h3>
                {lines.map((line, i) => {
                    if (line.startsWith('#')) return <h4 key={i} className="mt-4 font-semibold text-sky-800">{line.replace(/^#+\s*/, '')}</h4>;
                    if (/^[*-]\s/.test(line)) return <p key={i} className="pl-4">• {line.slice(2)}</p>;
                    return <p key={i} className="mt-2">{line}</p>;
                })}
            </section>

            {!!keyPoints?.length && (
                <section>
                    <h3 className="mb-2 text-lg font-semibold">✅ Points essentiels</h3>
                    <div className="grid gap-3 sm:grid-cols-2">
                        {keyPoints.map((p, i) => (
                            <div key={i} className={`${card} border-emerald-200 bg-emerald-50 text-slate-800`}>{p}</div>
                        ))}
                    </div>
                </section>
            )}

            {!!concepts?.length && (
                <section>
                    <h3 className="mb-2 text-lg font-semibold">💡 Concepts importants</h3>
                    <div className="grid gap-3 sm:grid-cols-2">
                        {concepts.map((c, i) => (
                            <div key={i} className={`${card} border-violet-200 bg-violet-50 text-slate-800`}>
                                <p className="font-semibold text-violet-800">{c.name}</p>
                                <p>{c.definition}</p>
                            </div>
                        ))}
                    </div>
                </section>
            )}

            {!!unclear?.length && (
                <section className={`${card} border-amber-200 bg-amber-50 text-slate-800`}>
                    <h3 className="mb-2 text-lg font-semibold">⚠️ Points à clarifier</h3>
                    {unclear.map((p, i) => <p key={i}>• {p}</p>)}
                </section>
            )}
        </div>
    );
}
