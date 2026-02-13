import { useImperativeHandle, useState, useRef, useEffect } from 'react'
import { ProgressBar } from '../ProgressBar/ProgressBar'
import styles from './FileItem.module.scss'
import { xhr } from '../../util/xhr'
import { Button } from '../Button/Button'

export interface FileItemHandle {
  upload: () => void
  abort: () => void
}

interface FileItemProps {
  file: File
  handlerRef?: React.Ref<FileItemHandle>
}

export const FileItem = ({
  file,
  handlerRef,
}: FileItemProps) => {
  const [progress, setProgress] = useState(0)
  const [uploading, setUploading] = useState(false)
  const abortRef = useRef<(() => void) | null>(null)

  useEffect(() => {
    return () => {
      abortRef.current?.()
    }
  }, [])

  useEffect(() => {
    abortRef.current?.()
    // eslint-disable-next-line react-hooks/set-state-in-effect -- ok in this case
    setProgress(0)
    setUploading(false)
    abortRef.current = null
  }, [file])

  // Experimenting with useImperativeHandle use scenario
  useImperativeHandle(handlerRef, () => ({
    upload: () => {
      if (uploading) return

      setUploading(true)
      setProgress(0)

      const formData = new FormData()
      formData.append('files', file)

      const { promise, abort } = xhr({
        method: 'POST',
        url: '/api/upload',
        data: formData,
        onUploadProgress: (e) => {
          if (e.lengthComputable) {
            const p = Math.round((e.loaded / e.total) * 100)
            setProgress(p)
          }
        },
      })

      abortRef.current = abort

      promise
        .finally(() => {
          setUploading(false)
          abortRef.current = null
        })
    },
    abort: () => {
      abortRef.current?.()
    }
  }), [file, uploading])

  return (
    <div className={styles.fileItem}>
      <div className={styles.content}>
        <div className={styles.fileName}>{file.name}</div>
        <ProgressBar progress={50} />
      </div>
      {true && (
        <Button
          design='corners'
          cornerSize='4px'

          onClick={() => abortRef.current?.()}
          className={styles.cancelButton}
        >
          x
        </Button>
      )}
    </div>
  )
}
