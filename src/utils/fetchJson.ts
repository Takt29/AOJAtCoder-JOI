export class HttpError extends Error {
  readonly status: number

  constructor(url: string, status: number) {
    super(`HTTP ${status}: ${url}`)
    this.name = 'HttpError'
    this.status = status
  }
}

interface FetchJsonOptions {
  /** クエリパラメータ */
  params?: Record<string, string | number>
  /** タイムアウト(ms) */
  timeout?: number
}

/**
 * JSON を取得する。
 * 2xx 以外のレスポンスは HttpError、タイムアウトは TimeoutError (DOMException) で reject する。
 */
export const fetchJson = async <T>(
  url: string,
  { params, timeout }: FetchJsonOptions = {},
): Promise<T> => {
  const query = new URLSearchParams(
    Object.entries(params ?? {}).map(([key, value]) => [key, String(value)]),
  ).toString()
  const requestUrl = query ? `${url}?${query}` : url

  const res = await fetch(requestUrl, {
    signal: timeout ? AbortSignal.timeout(timeout) : undefined,
  })

  if (!res.ok) {
    throw new HttpError(requestUrl, res.status)
  }

  return (await res.json()) as T
}
