
import { usePage } from '@inertiajs/react';
import { BrainCircuit } from 'lucide-react';

import NotificationBell from '@/components/notification-bell';
import ChatBox from '@/components/chat-box';
import { Breadcrumbs } from '@/components/breadcrumbs';
import { SidebarTrigger } from '@/components/ui/sidebar';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { UserMenuContent } from '@/components/user-menu-content';
import { useInitials } from '@/hooks/use-initials';
import type { BreadcrumbItem as BreadcrumbItemType } from '@/types';

export function AppSidebarHeader({
    breadcrumbs = [],
}: {
    breadcrumbs?: BreadcrumbItemType[];
}) {
    const { auth } = usePage().props;
    const getInitials = useInitials();

    return (
        <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between border-b border-line bg-white px-4 md:px-6">
            <div className="flex min-w-0 items-center gap-4">
                <SidebarTrigger className="rounded-lg text-ink hover:bg-brand-soft hover:text-brand-deep" />

                <div className="hidden h-6 w-px bg-line sm:block" />

                <div className="min-w-0">
                    {breadcrumbs.length > 0 ? (
                        <Breadcrumbs breadcrumbs={breadcrumbs} />
                    ) : (
                        <div className="flex items-center gap-2">
                            <BrainCircuit className="size-6 text-brand" />
                            <h1 className="truncate text-base font-extrabold tracking-tight text-ink">
                                SmartNotes <span className="text-tang">AI</span>
                            </h1>
                        </div>
                    )}
                </div>
            </div>

            <ChatBox />
            <NotificationBell />

            {auth.user && (
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button
                            variant="ghost"
                            className="size-10 rounded-full p-1 transition hover:bg-brand-soft"
                        >
                            <Avatar className="size-8">
                                <AvatarImage
                                    src={auth.user.avatar}
                                    alt={auth.user.name}
                                />
                                <AvatarFallback className="bg-brand-soft font-bold text-brand-deep">
                                    {getInitials(auth.user.name)}
                                </AvatarFallback>
                            </Avatar>
                        </Button>
                    </DropdownMenuTrigger>

                    <DropdownMenuContent
                        className="w-60 rounded-xl border border-line bg-white p-2 shadow-lg"
                        align="end"
                        side="bottom"
                        sideOffset={8}
                    >
                        <UserMenuContent user={auth.user} />
                    </DropdownMenuContent>
                </DropdownMenu>
            )}
        </header>
    );
}
