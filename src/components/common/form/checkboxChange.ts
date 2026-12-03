import type { ChangeEvent } from 'react'

/** チェックボックスの変更を値オブジェクトに反映するハンドラを作る */
export const checkboxChangeHandler =
  <T extends object>(value: T, onUpdate?: (value: T) => void) =>
  (e: ChangeEvent<HTMLInputElement>) => {
    onUpdate?.({ ...value, [e.target.name]: e.target.checked })
  }
