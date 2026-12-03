const getAtCoderUrl = (contest?: string, id?: string): string | undefined => {
  if (!contest || !id) return undefined
  return `https://atcoder.jp/contests/${contest}/tasks/${id}`
}

const getAOJUrl = (
  contest?: string,
  classification?: string,
  id?: string,
): string | undefined => {
  if (!id) return undefined
  return `https://onlinejudge.u-aizu.ac.jp/challenges/sources/${contest || 'XXX'}/${classification || 'XXX'}/${id}`
}

export { getAtCoderUrl, getAOJUrl }
