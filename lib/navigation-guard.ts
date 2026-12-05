'use client';

import { useEffect } from 'react';

interface NavigationGuardProps {
  showBlock: boolean;
  message?: string;
}

export default function NavigationGuard({ 
  showBlock, 
  message = "You have unsaved changes. Are you sure you want to leave?" 
}: NavigationGuardProps) {

  useEffect(() => {
    if (!showBlock) return;

    //? Handle Hard Exit (Reload / Tab Close)
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
      return '';
    };

    //? Handle Soft Exit (Next.js Internal Client Links)
    const handleClientNavigation = (e: MouseEvent) => {
      //? Find if the clicked element is an anchor tag link
      const target = e.target as HTMLElement;
      const anchor = target.closest('a');

      if (anchor && anchor.href) {
        const targetUrl = new URL(anchor.href);
        const currentUrl = new URL(window.location.href);

        //? Only block if navigating to a completely different internal route
        if (targetUrl.pathname !== currentUrl.pathname) {
          const confirmLeave = window.confirm(message);
          if (!confirmLeave) {
            e.preventDefault();
            e.stopPropagation();
          }
        }
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    window.document.addEventListener('click', handleClientNavigation, true);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      window.document.removeEventListener('click', handleClientNavigation, true);
    };
  }, [showBlock, message]);

  return null;
}
