
import { Link, router } from '@inertiajs/react';
import {
    Activity,
    BarChart3,
    LayoutGrid,
    LogOut,
    Settings,
    User,
    Users,
} from 'lucide-react';

import AppLogo from '@/components/app-logo';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import type { NavItem } from '@/types';

const items: NavItem[] = [
    { title: 'Dashboard', href: '/admin/dashboard', icon: LayoutGrid },
    { title: 'Étudiants', href: '/admin/etudiants', icon: Users },
    { title: 'Activités', href: '/admin/activites', icon: Activity },
    
    { title: 'Mon profil', href: '/admin/profil', icon: User },
    { title: 'Paramètres', href: '/settings/profile', icon: Settings },
];

export function AdminSidebar() {
    return (
        <Sidebar collapsible="icon" variant="sidebar">
            <SidebarHeader className="pt-4 pb-2">
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href="/admin/dashboard">
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain items={items} />
                <SidebarGroup className="mt-auto border-t border-sidebar-border px-2 py-2">
                    <SidebarMenu>
                        <SidebarMenuItem>
                            <SidebarMenuButton
                                onClick={() => router.post('/logout')}
                                tooltip={{ children: 'Déconnexion' }}
                                className="text-[#ffb3c7] hover:bg-berry/40 hover:text-white"
                            >
                                <LogOut />
                                <span>Déconnexion</span>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                    </SidebarMenu>
                </SidebarGroup>
            </SidebarContent>

            <SidebarFooter>
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
