
"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarFooter,
  SidebarTrigger,
  SidebarInset,
  SidebarGroup,
  SidebarGroupLabel,
} from "@/components/ui/sidebar";
import {
  LayoutDashboard,
  DollarSign,
  BarChart3,
  Package,
  Folder,
  Truck,
  Store,
  Settings,
  PlusCircle,
  ShoppingCart,
  Boxes,
  ArrowRightLeft,
  LogOut,
} from "lucide-react";
import { PointZenithLogo } from "./icons";
import { Button } from "./ui/button";
import { useAuth } from "@/hooks/use-auth";
import { useRouter } from "next/navigation";

const menuItems = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/sales", label: "Sales", icon: DollarSign },
  { href: "/new-sale", label: "New Sale", icon: PlusCircle },
  { href: "/purchases", label: "Purchases", icon: ShoppingCart },
  { href: "/reports", label: "Reports", icon: BarChart3 },
];

const managementMenuItems = [
    { href: "/products", label: "Products", icon: Package },
    { href: "/inventory", label: "Inventory", icon: Boxes },
    { href: "/categories", label: "Categories", icon: Folder },
    { href: "/suppliers", label: "Suppliers", icon: Truck },
    { href: "/stores", label: "Stores", icon: Store },
    { href: "/transfers", label: "Transfers", icon: ArrowRightLeft },
]

export function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { logout } = useAuth();
  const router = useRouter();

  const handleLogout = async () => {
    await logout();
    router.push('/login');
  };

  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader>
          <div className="flex items-center gap-2">
            <PointZenithLogo className="size-8 text-primary" />
            <span className="text-lg font-semibold font-headline">PointZenith</span>
          </div>
        </SidebarHeader>
        <SidebarContent>
          <SidebarMenu>
            {menuItems.map((item) => (
              <SidebarMenuItem key={item.href}>
                <Button
                  asChild
                  variant={pathname === item.href ? "secondary" : "ghost"}
                  className="w-full justify-start"
                >
                  <Link href={item.href}>
                    <item.icon className="mr-2 size-4" />
                    {item.label}
                  </Link>
                </Button>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>

          <SidebarGroup>
            <SidebarGroupLabel>Management</SidebarGroupLabel>
            <SidebarMenu>
            {managementMenuItems.map((item) => (
              <SidebarMenuItem key={item.href}>
                 <Button
                  asChild
                  variant={pathname.startsWith(item.href) ? "secondary" : "ghost"}
                  className="w-full justify-start"
                >
                  <Link href={item.href}>
                    <item.icon className="mr-2 size-4" />
                    {item.label}
                  </Link>
                </Button>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
          </SidebarGroup>
          
        </SidebarContent>
        <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem>
                <Button onClick={handleLogout} variant="ghost" className="w-full justify-start">
                    <LogOut className="mr-2 size-4" />
                    Logout
                </Button>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <header className="flex h-14 items-center gap-4 border-b bg-background/95 backdrop-blur-sm px-4 lg:h-[60px] lg:px-6 sticky top-0 z-30">
            <SidebarTrigger className="md:hidden"/>
            <div className="flex-1">
                {/* Optional: Add search bar or other header elements here */}
            </div>
        </header>
        {children}
      </SidebarInset>
    </SidebarProvider>
  );
}
