"use client";

import { useEffect } from 'react';

export default function LogoutOnUnload() {
  useEffect(() => {
    const handleUnload = () => {
      // Use sendBeacon for reliable delivery during page unload
      navigator.sendBeacon('/api/auth/logout');
    };

    window.addEventListener('beforeunload', handleUnload);
    
    return () => {
      window.removeEventListener('beforeunload', handleUnload);
    };
  }, []);

  return null;
}
