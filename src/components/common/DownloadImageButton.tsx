import { useRef, type RefObject } from 'react'
import { Button } from 'react-bootstrap'
import { captureElement } from './captureImage'

interface Props {
  targetRef: RefObject<HTMLElement | null>
  filename: string
  title?: string
}

const DownloadImageButton = ({ targetRef, filename, title }: Props) => {
  const linkRef = useRef<HTMLAnchorElement>(null)

  const saveToImage = async () => {
    const target = targetRef.current
    const link = linkRef.current
    if (!target || !link) return

    const canvas = await captureElement(target)

    link.href = canvas.toDataURL()
    link.download = filename
    link.click()
  }

  return (
    <>
      <Button size='sm' variant='link' onClick={saveToImage}>
        {title || '画像ダウンロード'}
      </Button>
      <a ref={linkRef} hidden />
    </>
  )
}

export default DownloadImageButton
