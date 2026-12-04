'use client';

import * as React from 'react';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from '@/components/ui/sidebar';
import { NavMain } from './nav-main';
import { ArrowLeft, LogOut } from 'lucide-react';
import Link from 'next/link';
import { AppIcon } from '@/components/app-icon';

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  return (
    <Sidebar collapsible="icon" className="border-r border-border" {...props}>
      <SidebarHeader className="h-14 shrink-0 flex items-center justify-center border-b border-border p-0 px-4">
        <Link href="/dashboard" className="flex items-center gap-3 w-full">
          <AppIcon size={24} className="rounded shadow-sm" />
          <div className="flex flex-col gap-0.5 leading-none group-data-[collapsible=icon]:hidden truncate">
            <span className="font-headline font-bold text-base tracking-tight">
              Safe<span className="text-primary">Mailo</span>
            </span>
            <span className="text-[10px] text-muted-foreground">Admin Panel</span>
          </div>
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <NavMain />
      </SidebarContent>
      <SidebarFooter className="border-t border-border p-2">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild tooltip="Back to Webmail">
              <Link href="/app">
                <ArrowLeft className="size-4" />
                <span className="text-xs">Back to Webmail</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton asChild tooltip="Sign Out">
              <Link href="/login">
                <LogOut className="size-4" />
                <span className="text-xs">Sign Out</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
