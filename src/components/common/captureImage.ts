/**
 * 要素を画像化する。ボタンは画像に含めない。
 * html2canvas は大きいので使うときに読み込む。
 */
export const captureElement = async (
  target: HTMLElement,
): Promise<HTMLCanvasElement> => {
  const { default: html2canvas } = await import('html2canvas')
  return html2canvas(target, {
    ignoreElements: (elem) => elem.tagName === 'BUTTON',
    windowWidth: 10000,
  })
}

export const canvasToPngBlob = (canvas: HTMLCanvasElement): Promise<Blob> =>
  new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob)
      else reject(new Error('画像の生成に失敗しました'))
    }, 'image/png')
  })
