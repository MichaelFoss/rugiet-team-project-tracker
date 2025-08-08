/**
 * Gets the full API path used to hit the server
 * (no slash at end of domain name).
 * @param path The optional path to append at the end (include leading slash - e.g. "/login").
 */
export const apiUrl = (path = '') =>
  [
    'http://localhost:',
    import.meta.env.VITE_SERVER_PORT,
    import.meta.env.VITE_API_BASE_PATH,
    path,
  ].join('');
