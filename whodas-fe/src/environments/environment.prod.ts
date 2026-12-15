export const environment = {
  production: true,
  // In produzione il reverse proxy (stesso dominio) inoltra /api al gateway
  // su HTTPS. Il token viaggia solo su canale cifrato (TLS).
  baseUrl: '/api',
  apiVersion: 'v1',
  useHttps: true
};