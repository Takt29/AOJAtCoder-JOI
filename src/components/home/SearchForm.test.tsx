import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { describe, expect, test, vi } from 'vitest'
import LocationDisplay from '../../test/LocationDisplay'
import type { SearchInput } from '../../types'
import { DEFAULT_PARAMS, parseParams } from '../../utils/Params'
import SearchForm from './SearchForm'

const renderForm = (url = '/') => {
  const onSubmit = vi.fn<(input: SearchInput) => void>()
  render(
    <MemoryRouter initialEntries={[url]}>
      <SearchForm onSubmit={onSubmit} />
      <LocationDisplay />
    </MemoryRouter>,
  )
  return { onSubmit, user: userEvent.setup() }
}

const currentSearch = () =>
  screen.getByTestId('location').textContent?.replace(/^\//, '') ?? ''

describe('SearchForm', () => {
  test('クエリが無ければデフォルト値で検索し、URL は変えない', () => {
    const { onSubmit } = renderForm()

    expect(onSubmit).toHaveBeenCalledTimes(1)
    expect(onSubmit).toHaveBeenCalledWith(DEFAULT_PARAMS)
    expect(currentSearch()).toBe('')
  })

  test('クエリの検索条件をフォームに反映して検索する', () => {
    const { onSubmit } = renderForm(
      '/?atcoder_id=alice&rival_aoj_id=bob&outputOnly=true&hideNotExistTask=true&begin=2010',
    )

    expect(screen.getByPlaceholderText('自分のAtCoder ID')).toHaveValue('alice')
    expect(screen.getByPlaceholderText('ライバルのAOJ ID')).toHaveValue('bob')
    expect(screen.getByLabelText('OutputOnly')).toBeChecked()
    expect(screen.getByLabelText('Judge未存在問題を非表示')).toBeChecked()
    expect(screen.getByLabelText('開始年度')).toHaveValue('2010')

    expect(onSubmit).toHaveBeenCalledTimes(1)
    const input = onSubmit.mock.calls[0][0]
    expect(input.myAccount).toEqual({ atcoder: 'alice', aoj: '' })
    expect(input.taskType?.outputOnly).toBe(true)
    expect(input.hideFilter?.hideNotExistTask).toBe(true)
  })

  test('入力して「表示」を押すと検索して URL に保存する', async () => {
    const { onSubmit, user } = renderForm()

    await user.type(
      screen.getByPlaceholderText('ライバルのAtCoder ID'),
      'b o b',
    )
    await user.click(screen.getByLabelText('Open'))
    await user.selectOptions(screen.getByLabelText('終了年度'), '2015')
    await user.click(screen.getByRole('button', { name: '表示' }))

    expect(onSubmit).toHaveBeenCalledTimes(2)
    const input = onSubmit.mock.calls[1][0]
    expect(input.rivalAccount).toEqual({ atcoder: 'bob', aoj: '' })
    expect(input.contestType?.open).toBe(true)
    expect(input.year).toEqual({ begin: '2007', end: '2015' })

    expect(parseParams(currentSearch())).toEqual(input)
  })

  test('難易度の範囲を選んで検索し、URL に保存する', async () => {
    const { onSubmit, user } = renderForm()

    expect(screen.getByLabelText('難易度の下限')).toHaveValue('')
    expect(screen.getByLabelText('難易度の上限')).toHaveValue('')

    await user.selectOptions(screen.getByLabelText('難易度の下限'), '4')
    await user.click(screen.getByRole('button', { name: '表示' }))

    const input = onSubmit.mock.calls[1][0]
    expect(input.level).toEqual({ min: '4', max: '' })
    expect(currentSearch()).toContain('minLevel=4')
    expect(currentSearch()).not.toContain('maxLevel')
  })

  test('クエリの難易度の範囲をフォームに反映する', () => {
    renderForm('/?minLevel=2&maxLevel=9')

    expect(screen.getByLabelText('難易度の下限')).toHaveValue('2')
    expect(screen.getByLabelText('難易度の上限')).toHaveValue('9')
  })

  test('ID の入力欄で Enter を押すと検索する', async () => {
    const { onSubmit, user } = renderForm()

    await user.type(screen.getByPlaceholderText('自分のAOJ ID'), 'alice{Enter}')

    expect(onSubmit).toHaveBeenCalledTimes(2)
    expect(onSubmit.mock.calls[1][0].myAccount).toEqual({
      atcoder: '',
      aoj: 'alice',
    })
    expect(currentSearch()).toContain('aoj_id=alice')
  })

  test('busy の間はボタンを押せない', () => {
    render(
      <MemoryRouter>
        <SearchForm busy />
      </MemoryRouter>,
    )
    expect(screen.getByRole('button', { name: '表示' })).toBeDisabled()
  })
})
