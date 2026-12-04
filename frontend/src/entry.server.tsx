import { renderToReadableStream } from 'react-dom/server';
import { type EntryContext, ServerRouter } from 'react-router';
import { CSP_NONCE } from '@/app/csp-nonce';

/**
 * Renders HTML at build time only (`ssr: false`: the SPA shell and prerendered pages). Differs
 * from React Router's default entry in one way: the inline scripts it streams get the CSP nonce.
 */
export default async function handleRequest(
  request: Request,
  responseStatusCode: number,
  responseHeaders: Headers,
  routerContext: EntryContext,
) {
  const body = await renderToReadableStream(
    <ServerRouter context={routerContext} url={request.url} nonce={CSP_NONCE} />,
    {
      nonce: CSP_NONCE,
      onError(error: unknown) {
        responseStatusCode = 500;
        console.error(error);
      },
    },
  );
  // Static files: wait for everything instead of streaming.
  await body.allReady;

  responseHeaders.set('Content-Type', 'text/html');
  return new Response(body, { headers: responseHeaders, status: responseStatusCode });
}
