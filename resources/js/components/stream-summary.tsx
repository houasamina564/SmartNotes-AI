import SummaryCards from '@/components/summary-cards';
import { useEffect, useRef, useState } from 'react';

export default function StreamSummary({ courseId }: { courseId: number }) {
    const [text, setText] = useState('');
    const [loading, setLoading] = useState(false);
    const source = useRef<EventSource | null>(null);

    useEffect(() => () => source.current?.close(), []);

    const stop = () => {
        source.current?.close();
        setLoading(false);
    };

    const start = () => {
        source.current?.close();
        setText('');
        setLoading(true);

        source.current = new EventSource(`/courses/${courseId}/stream-summary`);
        source.current.onmessage = (e) => {
            if (e.data === '[DONE]') return stop();
            const data = JSON.parse(e.data);
            if (data.type === 'text_delta') setText((t) => t + data.delta);
        };
        source.current.onerror = stop;
    };

    return (
        <div>
            <button type="button" onClick={start} disabled={loading}>
                {loading ? 'Génération...' : 'Résumé en direct'}
            </button>
            {text && <SummaryCards summary={text} />}
        </div>
    );
}
