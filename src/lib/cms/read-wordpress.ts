// Only use for read-only REST calls and GraphQL queries. Reuse the caller's
// abort signal so the retry stays within the original time budget.
export async function readWordPress(url: URL | string, init: RequestInit) {
  const response = await fetch(url, init);
  if (![500, 502, 503, 504].includes(response.status) || init.signal?.aborted)
    return response;
  await response.body?.cancel();
  await new Promise((resolve) =>
    setTimeout(resolve, 350 + Math.random() * 400),
  );
  return fetch(url, init);
}
