import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, test } from 'vitest'
import { tasks } from '../../test/fixtures'
import type { HideFilter, TaskRecord } from '../../types'
import DifficultyList from './DifficultyList'

const renderList = ({
  hideFilter,
  isSolved = {},
  isSolvedByRival = {},
  score = {},
}: {
  hideFilter?: Partial<HideFilter>
  isSolved?: TaskRecord<boolean>
  isSolvedByRival?: TaskRecord<boolean>
  score?: TaskRecord<number>
} = {}) =>
  render(
    <DifficultyList
      myAccount={{ atcoder: 'alice', aoj: '' }}
      rivalAccount={{ atcoder: 'bob', aoj: '' }}
      tasks={tasks}
      score={score}
      isSolved={isSolved}
      isSolvedByRival={isSolvedByRival}
      filter={{
        hideFilter: {
          hideACTask: false,
          hideNotExistTask: false,
          hideLevel: false,
          ...hideFilter,
        },
      }}
    />,
  )

const bodyRows = () =>
  within(screen.getAllByRole('rowgroup')[1]).getAllByRole('row')

const rowOf = (name: string) => {
  const row = screen.getByText(name).closest('tr')
  if (!row) throw new Error(`row ${name} not found`)
  return row
}

const levels = () =>
  bodyRows().map((row) => within(row).getAllByRole('cell')[0].textContent)

const sources = () =>
  bodyRows().map((row) => within(row).getAllByRole('cell')[3].textContent)

describe('DifficultyList', () => {
  test('アカウントを表示する', () => {
    renderList()
    expect(screen.getByText('alice /')).toBeInTheDocument()
    expect(screen.getByText('両方')).toBeInTheDocument()
  })

  test('正答状況で行の色を変える', () => {
    renderList({
      isSolved: { '072101': true, '083103': true },
      isSolvedByRival: { '072101': true, '215103': true },
    })

    expect(rowOf('カードゲーム').className).toMatch(/solvedByBoth/)
    expect(rowOf('通信の問題').className).toMatch(/solved/)
    expect(rowOf('通信の問題').className).not.toMatch(/Rival|Both/)
    expect(rowOf('JOIGの問題').className).toMatch(/solvedByRival/)
    expect(rowOf('ジャッジ無し').className).toMatch(/notExist/)
    expect(rowOf('一次予選の問題').className).toBe('')
  })

  test('問題名と AOJ へのリンクを表示する', () => {
    renderList()
    expect(screen.getByRole('link', { name: 'カードゲーム' })).toHaveAttribute(
      'href',
      'https://atcoder.jp/contests/joi2007yo/tasks/joi2007yo_a',
    )
    const aojLinks = within(rowOf('カードゲーム')).getAllByRole('link')
    expect(aojLinks[1]).toHaveAttribute(
      'href',
      'https://onlinejudge.u-aizu.ac.jp/challenges/sources/JOI/Prelim/0500',
    )
  })

  test('OutputOnly は得点の割合だけ背景を塗る', () => {
    renderList({ score: { '084403': 42.4 } })
    expect(rowOf('Packing').getAttribute('style')).toContain('42%')
  })

  test('初期状態は難易度の昇順で、見出しクリックで降順になる', async () => {
    const user = userEvent.setup()
    renderList()

    expect(levels()).toEqual(['?', '1', '2', '3', '5', '8', '10', '11', '12'])

    await user.click(screen.getByRole('columnheader', { name: /難易度/ }))
    expect(levels()).toEqual(['12', '11', '10', '8', '5', '3', '2', '1', '?'])

    await user.click(screen.getByRole('columnheader', { name: /難易度/ }))
    expect(levels()[0]).toBe('?')
  })

  test('出典の見出しクリックで問題 ID 順になる', async () => {
    const user = userEvent.setup()
    renderList()

    await user.click(screen.getByRole('columnheader', { name: /出典/ }))
    expect(sources()).toEqual([
      '07予選1',
      '08本選3',
      '08春合宿4-3',
      '09本選2',
      '13Open1',
      '21一次予選1-1',
      '21JOIG3',
      '24春トレ2-3',
      '24JOIG春トレ1-2',
    ])
  })

  test('難易度を非表示にできる', () => {
    renderList({ hideFilter: { hideLevel: true } })
    expect(new Set(levels())).toEqual(new Set(['?']))
  })

  test('AC した問題と Judge が無い問題を非表示にできる', () => {
    renderList({
      hideFilter: { hideACTask: true, hideNotExistTask: true },
      isSolved: { '072101': true },
    })
    expect(screen.queryByText('カードゲーム')).not.toBeInTheDocument()
    expect(screen.queryByText('ジャッジ無し')).not.toBeInTheDocument()
    expect(bodyRows()).toHaveLength(tasks.length - 2)
  })
})
