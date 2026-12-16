export function backendOrigin(defaultOrigin?: string) {
  const value = process.env.BACKEND_URL ??
    defaultOrigin;
  if (!value) return undefined;

  const url = new URL(value);
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
  const allowedProtocol = url.protocol === 'https:' || (local && url.protocol === 'http:');
  if (!allowedProtocol || url.href !== `${url.origin}/`) {
    throw new Error('BACKEND_URL must be an HTTPS origin or a local HTTP origin.');
  }

  return url.origin;
}
