'use client';

import { useEffect, useState } from 'react';
import { defaultContent, type SiteContent } from '../../content/site-content';

export type Snapshot = { content: SiteContent; revision: number; updatedAt: number | null; canPublish: boolean };
export type UpdateContent = <K extends keyof SiteContent>(key: K, value: SiteContent[K]) => void;

export function useSiteEditor() {
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null);
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState<'save' | 'publish' | null>(null);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    void fetch('/api/admin/content', { cache: 'no-store', signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error(response.status === 401 ? 'Sign in again to edit content.' : 'Could not load site content.');
        const data: Snapshot = await response.json();
        if (!controller.signal.aborted) setSnapshot({ ...data, content: { ...defaultContent, ...data.content } });
      })
      .catch((err: Error) => { if (!controller.signal.aborted) setError(err.message); });
    return () => controller.abort();
  }, [attempt]);

  useEffect(() => {
    if (!dirty) return;
    const preventLoss = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener('beforeunload', preventLoss);
    return () => window.removeEventListener('beforeunload', preventLoss);
  }, [dirty]);

  const update: UpdateContent = (key, value) => {
    setSnapshot((current) => current && { ...current, content: { ...current.content, [key]: value } });
    setDirty(true);
    setNotice('');
  };

  async function submit(action: 'save' | 'publish') {
    if (!snapshot || busy) return;
    setBusy(action);
    setNotice('');
    setError('');
    try {
      const response = await fetch(action === 'save' ? '/api/admin/content' : '/api/admin/content/publish', {
        method: action === 'save' ? 'PUT' : 'POST',
        ...(action === 'save' ? {
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ content: snapshot.content, revision: snapshot.revision }),
        } : {}),
      });
      if (response.status === 401) throw new Error('Your session expired. Sign in again to continue.');
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not complete the request.');
      if (action === 'save') {
        setSnapshot({ ...data, content: { ...defaultContent, ...data.content } });
        setDirty(false);
        setNotice('Changes saved to D1. Reload your local portfolio to preview them.');
      } else {
        setNotice('Deployment requested. You can follow its progress in Vercel.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not complete the request.');
    } finally {
      setBusy(null);
    }
  }

  function retry() {
    setError('');
    setAttempt((value) => value + 1);
  }

  return { snapshot, dirty, busy, notice, error, retry, update, submit };
}
