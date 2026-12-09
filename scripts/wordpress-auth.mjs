/** @param {{ NEXILO_WP_USER?: string, NEXILO_WP_APP_PASSWORD?: string }} env */
export function wordpressAuthHeader(env = process.env) {
  const user = env.NEXILO_WP_USER?.trim();
  const password = env.NEXILO_WP_APP_PASSWORD?.trim();

  if (!user || !password) {
    throw new Error('NEXILO_WP_USER and NEXILO_WP_APP_PASSWORD are required');
  }

  return `Basic ${Buffer.from(`${user}:${password}`).toString('base64')}`;
}
