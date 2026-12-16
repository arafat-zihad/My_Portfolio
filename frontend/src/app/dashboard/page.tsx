import type { Metadata } from 'next';
import PortfolioLayout from '../../components/PortfolioLayout';
import SectionHeader from '../../components/SectionHeader';
import { backendOrigin } from '../../lib/backend';
import AnalyticsDashboard from './AnalyticsDashboard';
import './dashboard.css';

export const metadata: Metadata = {
  title: 'Analytics Dashboard | Arafat Zihad',
  robots: { index: false, follow: false },
};

export default function DashboardPage() {
  const origin = backendOrigin(process.env.NODE_ENV === 'development' ? 'http://127.0.0.1:8787' : undefined);

  return (
    <PortfolioLayout path="/dashboard" backendOrigin={origin}>
      <section className="section-container dashboard-shell" aria-labelledby="dashboard-heading">
        <SectionHeader title="dashboard" description="Portfolio writing analytics" link="" linkText="" headingLevel={1} />
        {origin ? <AnalyticsDashboard origin={origin} /> : (
          <p className="dashboard-panel">The dashboard needs a backend URL before it can connect.</p>
        )}
      </section>
    </PortfolioLayout>
  );
}
