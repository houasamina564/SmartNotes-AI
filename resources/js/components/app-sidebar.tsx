import { Link, router } from '@inertiajs/react';
import { BookOpen, ClipboardList, GraduationCap, LayoutGrid, LogOut, Settings, User } from 'lucide-react';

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

import { dashboard } from '@/routes';
import type { NavItem } from '@/types';

// Ordre : d'abord le travail (matières → cours → QCM), puis le compte
const mainNavItems: NavItem[] = [
    { title: 'Tableau de bord', href: dashboard(), icon: LayoutGrid },
    { title: 'Matières', href: '/matieres', icon: GraduationCap },
    { title: 'Cours', href: '/cours', icon: BookOpen },
    { title: 'QCM', href: '/tests', icon: ClipboardList },
    { title: 'Profil', href: '/profil', icon: User },
    { title: 'Paramètres', href: '/settings/profile', icon: Settings },
];

export function AppSidebar() {
    // Déconnexion = action POST (pas un lien GET)
    const handleLogout = () => {
        router.post('/logout');
    };

    return (
        // "sidebar" (plat) au lieu de "inset" : les bandeaux des pages touchent les bords sans coins coupés
        <Sidebar collapsible="icon" variant="sidebar">
            <SidebarHeader className="pt-4 pb-2">
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href={dashboard()} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain items={mainNavItems} />

                {/* Déconnexion séparée */}
                <SidebarGroup className="mt-auto border-t border-sidebar-border px-2 py-2">
                    <SidebarMenu>
                        <SidebarMenuItem>
                            <SidebarMenuButton
                                onClick={handleLogout}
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