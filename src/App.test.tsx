import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { beforeEach, describe, expect, test, vi } from 'vitest'
import App from './App'
import { rawContests, rawTasks } from './test/fixtures'
import { jsonResponse, mockFetch } from './test/mockFetch'
import type { AtCoderSubmission } from './types'
import { fetchAllAtCoderSubmissionsUsingCache } from './utils/AtCoderSubmissions'

vi.mock('./utils/AtCoderSubmissions', () => ({
  fetchAllAtCoderSubmissionsUsingCache: vi.fn(),
}))

const atcoderSubmission = (
  problem_id: string,
  epoch_second: number,
): AtCoderSubmission => ({
  id: epoch_second,
  epoch_second,
  problem_id,
  contest_id: 'contest',
  user_id: 'alice',
  language: 'C++',
  point: 100,
  length: 100,
  result: 'AC',
  execution_time: 10,
})

beforeEach(() => {
  mockFetch((url) => {
    if (url.pathname === '/data/tasks.json') return jsonResponse(rawTasks)
    if (url.pathname === '/data/contests.json') return jsonResponse(rawContests)
    throw new Error(`unexpected request: ${url}`)
  })
  vi.mocked(fetchAllAtCoderSubmissionsUsingCache).mockResolvedValue([
    // 2007/01/01 に 07予選1 を AC
    atcoderSubmission('joi2007yo_a', new Date(2007, 0, 1).getTime() / 1000),
  ])
})

const renderApp = (url: string) =>
  render(
    <MemoryRouter initialEntries={[url]}>
      <App />
    </MemoryRouter>,
  )

describe('App', () => {
  test('ナビゲーションを表示し、検索条件を引き継いでページを移動できる', () => {
    renderApp('/link?atcoder_id=alice')

    expect(
      screen.getByRole('heading', { name: 'リンク集' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'History' })).toHaveAttribute(
      'href',
      '/history?atcoder_id=alice',
    )
    expect(screen.getByRole('link', { name: 'Link' })).toHaveAttribute(
      'href',
      '/link',
    )
  })

  test('難易度表に問題と正答状況を表示する', async () => {
    renderApp('/?atcoder_id=alice')

    const row = (await screen.findByText('カードゲーム')).closest('tr')
    await vi.waitFor(() => expect(row?.className).toMatch(/solved/))

    expect(fetchAllAtCoderSubmissionsUsingCache).toHaveBeenCalledWith('alice')
    expect(screen.getByRole('button', { name: '表示' })).toBeEnabled()
    // デフォルトでは OutputOnly と Open は表示しない
    expect(screen.queryByText('Packing')).not.toBeInTheDocument()
    expect(screen.queryByText('Openの問題')).not.toBeInTheDocument()
  })

  test('過去の記録にコンテストごとの統計を表示する', async () => {
    renderApp('/history?atcoder_id=alice')

    expect(
      await screen.findByRole('heading', { name: /現在/ }),
    ).toBeInTheDocument()
    expect(
      await screen.findByRole('heading', { name: /08本選/ }),
    ).toBeInTheDocument()
    // 表示対象大会のデフォルトでは JOIG は表示しない
    expect(screen.queryByRole('heading', { name: /21JOIG/ })).toBeNull()

    const current = screen.getByRole('heading', { name: /現在/ }).parentElement
    if (!current) throw new Error('not found')
    expect(within(current).getAllByRole('cell')[0]).toHaveTextContent('1 / 1')
  })
})
