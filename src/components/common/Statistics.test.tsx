import { render, screen, within } from '@testing-library/react'
import { describe, expect, test } from 'vitest'
import { tasks } from '../../test/fixtures'
import Statistics from './Statistics'

describe('Statistics', () => {
  test('難易度ごとの AC 数・問題数・割合を表示する', () => {
    render(
      <Statistics
        tasks={tasks}
        isSolved={{ '072101': true, '211101': true }}
      />,
    )

    const headers = screen
      .getAllByRole('columnheader')
      .map((th) => th.textContent)
    expect(headers).toEqual([
      ...Array.from({ length: 12 }, (_, i) => String(i + 1)),
      '?',
      'ALL',
    ])

    const [counts, ratios] = within(
      screen.getAllByRole('rowgroup')[1],
    ).getAllByRole('row')
    const countCells = within(counts)
      .getAllByRole('cell')
      .map((td) => td.textContent)
    const ratioCells = within(ratios)
      .getAllByRole('cell')
      .map((td) => td.textContent)

    // 難易度1: 1問中1問, 難易度4: 問題なし, ALL: 7問中2問
    expect(countCells[0]).toBe('1 / 1')
    expect(countCells[3]).toBe('0 / 0')
    expect(countCells[13]).toBe('2 / 7')
    expect(ratioCells[0]).toBe('100％')
    expect(ratioCells[3]).toBe('--％')
    expect(ratioCells[13]).toBe('28％')
  })
})
