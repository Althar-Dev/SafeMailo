'use client';

import { Search, Bell, User, HelpCircle, Settings, SlidersHorizontal } from 'lucide-react';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { Button } from '@/components/ui/button';

export function MailHeader() {
  return (
    <header className="sticky top-0 z-30 flex h-14 w-full shrink-0 items-center justify-between px-4 border-b border-border bg-background/80 backdrop-blur-md">
      <div className="flex items-center flex-1 max-w-2xl gap-2 md:gap-4">
        <SidebarTrigger className="md:hidden h-8 w-8 text-muted-foreground" />
        <div className="flex-1 relative group">
          <div className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground flex items-center justify-center group-focus-within:text-primary transition-colors">
            <Search className="h-3.5 w-3.5 md:h-4 md:w-4" />
          </div>
          <input
            type="text"
            placeholder="Search mail..."
            className="w-full bg-slate-100 dark:bg-slate-900 border-none pl-9 md:pl-10 focus-visible:ring-1 focus:outline-none h-9 md:h-10 rounded-full text-xs md:text-sm"
          />
          <div className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground cursor-pointer hover:text-primary transition-colors hidden sm:block">
            <SlidersHorizontal className="h-3.5 w-3.5 md:h-4 md:w-4" />
          </div>
        </div>
      </div>

      <div className="flex items-center gap-1 md:gap-2 ml-2">
        <div className="hidden md:flex items-center gap-1">
          <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full">
            <HelpCircle className="h-4 w-4 text-muted-foreground" />
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full">
            <Bell className="h-4 w-4 text-muted-foreground" />
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full">
            <Settings className="h-4 w-4 text-muted-foreground" />
          </Button>
        </div>

        <div className="h-8 w-8 md:h-9 md:w-9 rounded-full bg-slate-100 dark:bg-slate-800 border border-border shadow-sm flex items-center justify-center cursor-pointer hover:border-primary/20 transition-all ml-1">
          <User className="h-4 w-4 md:h-5 md:w-5 text-muted-foreground" />
        </div>
      </div>
    </header>
  );
}
