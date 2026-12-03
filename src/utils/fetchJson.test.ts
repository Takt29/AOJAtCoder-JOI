import { describe, expect, test, vi } from 'vitest'
import { jsonResponse, mockFetch } from '../test/mockFetch'
import { HttpError, fetchJson } from './fetchJson'

describe('fetchJson', () => {
  test('JSON を取得する', async () => {
    const fetchMock = mockFetch(() => jsonResponse([{ id: 1 }]))

    await expect(fetchJson('/data/tasks.json')).resolves.toEqual([{ id: 1 }])
    expect(fetchMock).toHaveBeenCalledWith('/data/tasks.json', {
      signal: undefined,
    })
  })

  test('クエリパラメータを付ける', async () => {
    const fetchMock = mockFetch(() => jsonResponse([]))

    await fetchJson('https://example.com/api', {
      params: { user: 'a b&c', from_second: 0 },
    })

    expect(fetchMock.mock.calls[0][0]).toBe(
      'https://example.com/api?user=a+b%26c&from_second=0',
    )
  })

  test('2xx 以外は HttpError', async () => {
    mockFetch(() => new Response('not found', { status: 404 }))

    const error = await fetchJson('/missing.json').catch((e: unknown) => e)
    expect(error).toBeInstanceOf(HttpError)
    expect(error).toMatchObject({ status: 404 })
  })

  test('タイムアウトしたら中断する', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(
      (_, init) =>
        new Promise((_, reject) => {
          init?.signal?.addEventListener('abort', () =>
            reject(init.signal?.reason),
          )
        }),
    )

    await expect(
      fetchJson('/slow.json', { timeout: 10 }),
    ).rejects.toMatchObject({ name: 'TimeoutError' })
  })
})
