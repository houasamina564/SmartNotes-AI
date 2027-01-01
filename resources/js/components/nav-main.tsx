
import { Link } from '@inertiajs/react';

import {
    SidebarGroup,
    SidebarGroupLabel,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';

import { useCurrentUrl } from '@/hooks/use-current-url';
import type { NavItem } from '@/types';

export function NavMain({ items }: { items: NavItem[] }) {
    const { isCurrentUrl } = useCurrentUrl();

    return (
        <SidebarGroup className="px-3 py-3">
            <SidebarGroupLabel className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Espace d'apprentissage
            </SidebarGroupLabel>

            <SidebarMenu className="gap-1.5">
                {items.map((item) => (
                    <SidebarMenuItem key={item.title}>
                        <SidebarMenuButton
                            asChild
                            isActive={isCurrentUrl(item.href)}
                            tooltip={{ children: item.title }}
                            className="
                                h-11 rounded-xl px-3
                                text-sm font-medium
                                transition-all duration-200
                                hover:bg-indigo-50 hover:text-indigo-700
                                dark:hover:bg-indigo-950/40
                                data-[active=true]:bg-indigo-600
                                data-[active=true]:text-white
                                data-[active=true]:shadow-md
                                data-[active=true]:hover:bg-indigo-600
                                data-[active=true]:hover:text-white
                            "
                        >
                            <Link href={item.href} prefetch>
                                {item.icon && (
                                    <item.icon className="mr-1 size-[18px]" />
                                )}
                                <span>{item.title}</span>
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                ))}
            </SidebarMenu>
        </SidebarGroup>
    );
}
