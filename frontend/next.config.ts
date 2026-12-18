import type { NextConfig } from 'next';
import { PHASE_DEVELOPMENT_SERVER } from 'next/constants';
import { backendOrigin } from './src/lib/backend';

export default function configure(phase: string): NextConfig {
  if (phase === PHASE_DEVELOPMENT_SERVER) {
    const origin = backendOrigin('http://127.0.0.1:8787');
    return {
      poweredByHeader: false,
      async rewrites() {
        return [{ source: '/api/admin/:path*', destination: `${origin}/api/admin/:path*` }];
      },
    };
  }
  return { output: 'export', poweredByHeader: false };
}
