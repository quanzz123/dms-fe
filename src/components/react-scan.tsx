import { useEffect } from 'react';

export function ReactScan() {
  useEffect(() => {
    if (!import.meta.env.DEV) return;

    void import('react-scan').then(({ scan }) => {
      scan({
        enabled: true,
        showToolbar: true
      });
    });
  }, []);

  return null;
}
