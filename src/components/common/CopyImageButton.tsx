import { useEffect, useRef, useState, type RefObject } from 'react'
import { Button, Overlay, Tooltip } from 'react-bootstrap'
import { canvasToPngBlob, captureElement } from './captureImage'

interface Props {
  targetRef: RefObject<HTMLElement | null>
  title?: string
}

const COPIED_MESSAGE_MS = 3000

const CopyImageButton = ({ targetRef, title }: Props) => {
  const buttonRef = useRef<HTMLButtonElement>(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), COPIED_MESSAGE_MS)
    return () => clearTimeout(timer)
  }, [copied])

  const copyToClipboard = async () => {
    const target = targetRef.current
    if (!target) return

    try {
      await navigator.clipboard.write([
        new ClipboardItem({
          'image/png': captureElement(target).then(canvasToPngBlob),
        }),
      ])
      setCopied(true)
    } catch (e) {
      window.alert(`統計画像のクリップボードへのコピーに失敗しました(${e})`)
      console.error(e)
    }
  }

  return (
    <>
      <Button
        ref={buttonRef}
        size='sm'
        variant='link'
        onClick={copyToClipboard}
      >
        {title || '画像コピー'}
      </Button>
      <Overlay target={buttonRef} show={copied} placement='top'>
        {(props) => (
          <Tooltip id='copied' {...props}>
            クリップボードに保存しました
          </Tooltip>
        )}
      </Overlay>
    </>
  )
}

export default CopyImageButton
