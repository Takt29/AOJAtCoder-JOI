import { vi } from 'vitest'

export const jsonResponse = (body: unknown, init?: ResponseInit): Response =>
  new Response(JSON.stringify(body), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
    ...init,
  })

/** fetch をモックする。handler はリクエストごとに新しい Response を返すこと */
export const mockFetch = (
  handler: (url: URL) => Response | Promise<Response>,
) =>
  vi
    .spyOn(globalThis, 'fetch')
    .mockImplementation(async (input) =>
      handler(new URL(String(input), window.location.href)),
    )

export type FetchMock = ReturnType<typeof mockFetch>

/** モックした fetch に渡された URL の一覧 */
export const requestedUrls = (fetchMock: FetchMock): URL[] =>
  fetchMock.mock.calls.map(
    ([input]) => new URL(String(input), window.location.href),
  )
