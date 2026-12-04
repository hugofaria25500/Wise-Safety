/**
 * Placeholder put on every inline script of the built HTML. nginx replaces it with a fresh random
 * value on each request and sends the same value in the CSP header, so only these scripts run
 * (infra/nginx/default.conf.template, ADR 0014).
 */
export const CSP_NONCE = 'CSP_NONCE_PLACEHOLDER';
