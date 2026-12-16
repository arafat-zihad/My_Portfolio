'use client';

import type { ReactNode } from 'react';
import { Children, useState } from 'react';

export default function ProjectList({ children }: { children: ReactNode }) {
  const cards = Children.toArray(children);
  const [visibleCount, setVisibleCount] = useState(5);

  return (
    <>
      <div className="project-cards-container">{cards.slice(0, visibleCount)}</div>
      {visibleCount < cards.length && (
        <div>
          <div className="projects-actions">
            <button type="button" className="projects-load-more" onClick={() => setVisibleCount((count) => count + 2)}>
              Load More ({cards.length - visibleCount})
            </button>
            <a href="/projects" className="projects-view-all">View All</a>
          </div>
        </div>
      )}
    </>
  );
}
