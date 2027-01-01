/**
 * @file Small functions that run inside CloudFront, so the web app needs no server of its own.
 * They're JavaScript source because CloudFront runs them, not Node.
 */

/**
 * Sends the app's page addresses, such as /homes/123, to index.html. File names have a dot in
 * their last part, and keep their own address so that a missing file is an error.
 */
export const pageRouter = `
function handler(event) {
  var request = event.request;
  if (request.uri.split('/').pop().indexOf('.') === -1) request.uri = '/index.html';
  return request;
}`;

/**
 * Writes a function that answers with a fixed JSON document. Serving config.json this way means it
 * always changes together with the security policy built from it.
 *
 * @param value - The document.
 * @returns The function's source.
 */
export const jsonResponder = (value: unknown): string => `
function handler() {
  return {
    statusCode: 200,
    statusDescription: 'OK',
    headers: { 'content-type': { value: 'application/json' }, 'cache-control': { value: 'no-cache' } },
    body: ${JSON.stringify(JSON.stringify(value))}
  };
}`;
