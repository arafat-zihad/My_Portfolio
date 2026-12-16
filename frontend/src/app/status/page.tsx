import type { Metadata } from 'next';
import { backendOrigin } from '../../lib/backend';
import BackendStatus from './BackendStatus';

export const metadata: Metadata = {
  title: 'Backend Status | Arafat Zihad',
  robots: { index: false, follow: true },
};

export default function StatusPage() {
  const origin = backendOrigin(process.env.NODE_ENV === 'development' ? 'http://localhost:8787' : undefined);

  return (
    <main className="section-container projects-section" data-backend-origin={origin}>
      <div className="projects-container">
        <a href="/" className="projects-view-all">Back to portfolio</a>
        <h1 className="project-card-title mt-8">Backend status</h1>
        {origin ? <BackendStatus origin={origin} /> : <p>The backend URL has not been configured.</p>}
      </div>
    </main>
  );
}
