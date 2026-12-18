'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import AdminSignIn from './AdminSignIn';
import AdminWorkspace from './AdminWorkspace';
import type { AnalyticsData } from './AnalyticsPanels';

type Action = 'restore' | 'login' | 'logout' | 'refresh' | 'sync';
type Credentials = { email: string; password: string };

export default function AnalyticsDashboard() {
  const request = useRef<AbortController | null>(null);
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [busy, setBusy] = useState<Action | null>('restore');
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  const run = useCallback(async (action: Action, credentials?: Credentials) => {
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    setBusy(action);
    setError('');
    setNotice('');

    const options: RequestInit = {
      credentials: 'same-origin',
      redirect: 'error',
      cache: 'no-store',
      signal: AbortSignal.any([controller.signal, AbortSignal.timeout(action === 'sync' ? 20000 : 8000)]),
    };

    try {
      if (action === 'login' || action === 'logout' || action === 'sync') {
        const endpoint = action === 'sync' ? '/api/admin/analytics/sync' : `/api/admin/auth/${action}`;
        const response = await fetch(endpoint, {
          ...options,
          method: 'POST',
          ...(credentials ? { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(credentials) } : {}),
        });
        if (controller.signal.aborted) return;
        if (response.status === 429) throw new Error('Too many attempts. Try again in a minute.');
        if (response.status === 401) {
          setData(null);
          throw new Error(action === 'login' ? 'Email or password is incorrect.' : 'Your session expired. Sign in again.');
        }
        if (response.status === 503 && action === 'login') throw new Error('The Worker needs its OWNER_PASSWORD setting.');
        if (!response.ok) throw new Error(action === 'sync' ? 'Sync failed. Saved totals are still available.' : 'Could not complete the request. Try again.');
        if (action === 'logout') {
          setData(null);
          return;
        }
      }

      const response = await fetch('/api/admin/analytics', options);
      if (controller.signal.aborted) return;
      if (response.status === 401) {
        setData(null);
        if (action !== 'restore') setError('Your session expired. Sign in again.');
        return;
      }

      if (response.status === 503) throw new Error('Owner sign-in is not configured on the Worker.');
      if (!response.ok) throw new Error('Could not load the dashboard. Check the connection and try again.');
      const result: AnalyticsData = await response.json();
      if (controller.signal.aborted) return;
      setData(result);
      if (action === 'sync') setNotice('Visit totals synced.');
    } catch (err) {
      if (!controller.signal.aborted) {
        setError(err instanceof TypeError ? 'Could not connect to the Worker.' :
          err instanceof Error && err.name !== 'TimeoutError' ? err.message : 'The request timed out. Try again.');
      }
    } finally {
      if (!controller.signal.aborted) setBusy(null);
    }
  }, []);

  useEffect(() => {
    void run('restore');
    return () => request.current?.abort();
  }, [run]);

  if (data === null) return <AdminSignIn onSubmit={(credentials) => void run('login', credentials)} busy={busy !== null} error={error} />;

  return <AdminWorkspace data={data} busy={busy} notice={notice} error={error} onAction={(action) => void run(action)} />;
}
