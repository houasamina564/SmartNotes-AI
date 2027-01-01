import { Sparkles } from 'lucide-react';

export default function AppLogo() {
    return (
        <>
            <div className="flex aspect-square size-9 items-center justify-center rounded-xl bg-tang text-ink">
                <Sparkles className="size-[18px]" />
            </div>
            <div className="ml-1 grid flex-1 text-left text-sm">
                <span className="truncate leading-tight font-extrabold text-white">SmartNotes AI</span>
            </div>
        </>
    );
}