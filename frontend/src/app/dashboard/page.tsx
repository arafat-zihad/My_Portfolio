import type { Metadata } from 'next';
import { backendOrigin } from '../../lib/backend';
import AnalyticsDashboard from './AnalyticsDashboard';
import { AdminBrand } from './AdminBrand';
import './dashboard.css';

export const metadata: Metadata = {
  title: 'Portfolio Admin | Arafat Zihad',
  robots: { index: false, follow: false },
};

export default function DashboardPage() {
  const origin = backendOrigin(process.env.NODE_ENV === 'development' ? 'http://127.0.0.1:8787' : undefined);

  return (
    <main className="admin-root" id="admin-main">
      {origin ? <AnalyticsDashboard /> : (
        <div className="admin-auth">
          <section className="admin-auth-card">
            <AdminBrand />
            <h1>Backend connection needed</h1>
            <p>Set BACKEND_URL for this deployment to use the admin panel.</p>
            <a className="admin-button" href="/">Return to portfolio</a>
          </section>
        </div>
      )}
    </main>
  );
}
