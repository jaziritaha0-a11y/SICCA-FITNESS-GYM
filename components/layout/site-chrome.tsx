'use client';

import {usePathname} from '@/i18n/navigation';
import {Header} from './header';
import {Footer} from './footer';
import {Chatbot} from '@/components/chatbot/chatbot';

export function SiteChrome({
  children,
  skipLabel
}: {
  children: React.ReactNode;
  skipLabel: string;
}) {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith('/admin');

  if (isAdmin) {
    return <>{children}</>;
  }

  return (
    <>
      <a
        href="#main-content"
        className="sr-only z-[100] rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground focus:not-sr-only focus:fixed focus:start-4 focus:top-4"
      >
        {skipLabel}
      </a>
      <div className="flex min-h-screen flex-col">
        <Header />
        <main id="main-content" className="flex-1 pt-20">
          {children}
        </main>
        <Footer />
        <Chatbot />
      </div>
    </>
  );
}
