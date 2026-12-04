'use client';

import { SidebarProvider, SidebarInset } from '@/components/ui/sidebar';
import { MailSidebar } from '@/components/mail/mail-sidebar';
import { MailHeader } from '@/components/mail/mail-header';

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SidebarProvider>
      <div className="flex h-screen w-full overflow-hidden bg-background">
        <MailSidebar />

        <SidebarInset className="flex flex-col flex-1 min-w-0 h-screen max-h-screen overflow-hidden relative bg-background !min-h-0">
          <MailHeader />

          {/* Only this content area scrolls, keeping MailHeader pinned at the top */}
          <div className="flex-1 min-h-0 overflow-y-auto relative scrollbar-thin">
            {children}
          </div>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
