'use client';

import { useEffect, useState } from 'react';

export default function ArticleVisits({ origin, slug }: { origin: string; slug: string }) {
  const [visits, setVisits] = useState<number | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const url = new URL(`/api/writing/${encodeURIComponent(slug)}/visits`, origin);
    void fetch(url, {
      credentials: 'omit',
      signal: AbortSignal.any([controller.signal, AbortSignal.timeout(5000)]),
    }).then(async (response) => {
      if (!response.ok) return;
      const { visits } = await response.json();
      if (!controller.signal.aborted && Number.isSafeInteger(visits) && visits >= 0) setVisits(visits);
    }).catch(() => {});
    return () => controller.abort();
  }, [origin, slug]);

  return visits === null ? null : <span>{visits.toLocaleString('en')} {visits === 1 ? 'visit' : 'visits'}</span>;
}
