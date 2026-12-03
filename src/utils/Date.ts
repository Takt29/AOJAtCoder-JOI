const pad2 = (value: number): string => String(value).padStart(2, '0')

const formatDate = (timestamp?: number | null): string => {
  if (!timestamp) return ''

  const date = new Date(timestamp)
  const YYYY = date.getFullYear()
  const MM = pad2(date.getMonth() + 1)
  const DD = pad2(date.getDate())

  return `${YYYY}/${MM}/${DD}`
}

const formatDateTime = (timestamp?: number | null): string => {
  if (!timestamp) return ''

  const date = new Date(timestamp)
  const hh = pad2(date.getHours())
  const mm = pad2(date.getMinutes())

  return `${formatDate(timestamp)} ${hh}:${mm}`
}

const FIRST_YEAR = 2006

/** 年度の選択肢。次の年度が開始する頃(9月)からは翌年も含める */
const getSelectableYears = (now: Date = new Date()): number[] => {
  const currentYear = now.getFullYear()
  const maximumYear = now.getMonth() + 1 >= 9 ? currentYear + 1 : currentYear

  return Array.from(
    { length: maximumYear - FIRST_YEAR + 1 },
    (_, i) => FIRST_YEAR + i,
  )
}

export { formatDate, formatDateTime, getSelectableYears }
