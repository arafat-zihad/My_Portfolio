'use client';

import { useEffect, useState } from 'react';

export default function BackendStatus({ origin }: { origin: string }) {
  const [status, setStatus] = useState<'checking' | 'online' | 'unavailable'>('checking');

  useEffect(() => {
    const controller = new AbortController();
    const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(5000)]);

    async function check() {
      try {
        const response = await fetch(new URL('/health', origin), {
          signal,
          credentials: 'omit',
          redirect: 'error',
        });
        if (!response.ok) throw new Error('Health request failed');
        const result: unknown = await response.json();
        const healthy = typeof result === 'object' && result !== null &&
          'status' in result && result.status === 'ok';
        if (!controller.signal.aborted) setStatus(healthy ? 'online' : 'unavailable');
      } catch {
        if (!controller.signal.aborted) setStatus('unavailable');
      }
    }

    void check();
    return () => controller.abort();
  }, [origin]);

  const messages = {
    checking: 'Checking the backend…',
    online: 'Backend online.',
    unavailable: 'The backend could not be reached or returned an invalid response.',
  };

  return <p role="status">{messages[status]}</p>;
}
