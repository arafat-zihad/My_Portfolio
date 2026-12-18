const backend = process.env.BACKEND_URL ? new URL(process.env.BACKEND_URL) : undefined;
if (backend && (backend.protocol !== 'https:' || backend.href !== `${backend.origin}/`)) {
  throw new Error('BACKEND_URL must be an HTTPS origin for a Vercel deployment.');
}

export const config = {
  "cleanUrls": true,
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        {
          "key": "Content-Security-Policy",
          "value": "frame-ancestors 'none'"
        },
        {
          "key": "X-Content-Type-Options",
          "value": "nosniff"
        },
        {
          "key": "Referrer-Policy",
          "value": "strict-origin-when-cross-origin"
        },
        {
          "key": "Permissions-Policy",
          "value": "camera=(), microphone=(), geolocation=()"
        }
      ]
    },
    {
      "source": "/_next/static/(.*)",
      "headers": [
        {
          "key": "Cache-Control",
          "value": "public, max-age=31536000, immutable"
        }
      ]
    }
  ],
  "framework": null,
  "buildCommand": "npm run build",
  "outputDirectory": "out",
  ...(backend ? {
    rewrites: [{ source: '/api/admin/:path*', destination: `${backend.origin}/api/admin/:path*` }],
  } : {}),

}
