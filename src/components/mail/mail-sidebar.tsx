
'use client';

import * as React from 'react';
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarFooter,
} from '@/components/ui/sidebar';
import {
  Inbox,
  Send,
  FileText,
  Star,
  AlertCircle,
  Trash2,
  Archive,
  Plus,
  Settings,
  Code,
  Circle,
  Globe,
} from 'lucide-react';
import Link from 'next/link';
import {usePathname} from 'next/navigation';
import {Button} from '@/components/ui/button';
import { AppIcon } from '@/components/app-icon';

const mainNavigation = [
  {title: 'Domains', icon: Globe, url: '/app', color: 'text-primary'},
];

const folders = [
  {title: 'Inbox', icon: Inbox, url: '/app/inbox', color: 'text-blue-500'},
  {title: 'Starred', icon: Star, url: '/app/starred', color: 'text-yellow-500'},
  {title: 'Sent', icon: Send, url: '/app/sent', color: 'text-green-500'},
  {title: 'Drafts', icon: FileText, url: '/app/drafts', color: 'text-orange-500'},
  {title: 'Spam', icon: AlertCircle, url: '/app/spam', color: 'text-red-500'},
  {title: 'Trash', icon: Trash2, url: '/app/trash', color: 'text-slate-500'},
  {title: 'Archive', icon: Archive, url: '/app/archive', color: 'text-indigo-500'},
];

const labels = [
  {title: 'Work', color: 'bg-blue-400'},
  {title: 'Personal', color: 'bg-green-400'},
  {title: 'Travel', color: 'bg-yellow-400'},
];

export function MailSidebar() {
  const pathname = usePathname();

  return (
    <Sidebar
      collapsible="icon"
      className="border-r border-border bg-slate-50/50 dark:bg-slate-900/50"
    >
      <SidebarHeader className="h-14 shrink-0 flex items-center justify-center border-b border-border p-0 px-4">
        <div className="flex items-center justify-center gap-3 w-full">
          <AppIcon size={24} className="rounded shadow-sm" />
          <span className="font-headline font-bold text-lg tracking-tight group-data-[collapsible=icon]:hidden truncate">
            Safe<span className="text-primary">Mailo</span>
          </span>
        </div>
      </SidebarHeader>

      <SidebarContent className="px-2">
        <div className="px-2 py-4">
          <Button className="w-full justify-start gap-2 shadow-sm group-data-[collapsible=icon]:px-0 group-data-[collapsible=icon]:justify-center h-9">
            <Plus className="h-4 w-4" />
            <span className="group-data-[collapsible=icon]:hidden text-xs font-bold uppercase tracking-wider">Compose</span>
          </Button>
        </div>

        <SidebarMenu>
          {mainNavigation.map(item => (
            <SidebarMenuItem key={item.title}>
              <SidebarMenuButton
                asChild
                isActive={pathname === item.url}
                tooltip={item.title}
                className={
                  pathname === item.url
                    ? 'bg-slate-100 dark:bg-slate-800'
                    : ''
                }
              >
                <Link href={item.url}>
                  <item.icon className={`h-4 w-4 ${item.color}`} />
                  <span className="text-xs font-bold uppercase tracking-wider">{item.title}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
          
          <div className="mt-4 mb-2 px-2 group-data-[collapsible=icon]:hidden">
            <h3 className="text-[9px] font-bold text-muted-foreground uppercase tracking-[0.2em]">Mailbox</h3>
          </div>

          {folders.map(folder => (
            <SidebarMenuItem key={folder.title}>
              <SidebarMenuButton
                asChild
                isActive={pathname === folder.url}
                tooltip={folder.title}
                className={
                  pathname === folder.url
                    ? 'bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400'
                    : ''
                }
              >
                <Link href={folder.url}>
                  <folder.icon className={`h-4 w-4 ${folder.color}`} />
                  <span className="text-xs font-medium">{folder.title}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>

        <div className="mt-8 px-4 group-data-[collapsible=icon]:hidden">
          <h3 className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-3">
            Labels
          </h3>
          <div className="space-y-1">
            {labels.map(label => (
              <div
                key={label.title}
                className="flex items-center gap-3 px-2 py-1.5 rounded-md text-xs hover:bg-secondary cursor-pointer transition-colors"
              >
                <Circle className={`h-1.5 w-1.5 fill-current ${label.color} text-transparent`} />
                <span className="text-[11px] font-medium text-slate-600">{label.title}</span>
              </div>
            ))}
          </div>
        </div>
      </SidebarContent>

      <SidebarFooter className="p-2 border-t border-border">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild tooltip="Developer Hub">
              <Link href="/developer">
                <Code className="h-4 w-4" />
                <span className="text-xs font-bold uppercase tracking-wider">API Platform</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton asChild tooltip="Settings">
              <Link href="/settings">
                <Settings className="h-4 w-4" />
                <span className="text-xs font-bold uppercase tracking-wider">Settings</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
