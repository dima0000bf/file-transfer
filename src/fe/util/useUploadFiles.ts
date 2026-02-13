import { useState, useRef, useEffect } from 'react'
import { xhr } from './xhr'

interface FileUploadControl {
  file: File
  progress: number
  uploading: boolean
  uploaded: boolean
  error: string | null
  abort: () => void
}

interface UseUploadFilesResult {
  upload: (files: File[]) => void
  controls: FileUploadControl[]
}

export function useUploadFiles(): UseUploadFilesResult {
  const [controls, setControls] = useState<FileUploadControl[]>([])
  const abortRefs = useRef<(() => void)[]>([])

  useEffect(() => {
    return () => {
      abortRefs.current.forEach(abort => abort?.())
      abortRefs.current = []
    }
  }, [])

  const upload = (files: File[]) => {
    abortRefs.current.forEach(abort => abort?.())
    abortRefs.current = []

    const newControls: FileUploadControl[] = files.map((file, idx) => ({
      file,
      progress: 0,
      uploading: true,
      uploaded: false,
      error: null,
      abort: () => abortRefs.current[idx]?.()
    }))

    setControls(newControls)

    files.forEach((file, idx) => {
      const formData = new FormData()
      formData.append('files', file)

      const { promise, abort } = xhr({
        method: 'POST',
        url: '/api/upload',
        data: formData,
        onUploadProgress: (e) => {
          if (e.lengthComputable) {
            const p = Math.round((e.loaded / e.total) * 100)
            setControls(prev => {
              const newControls = [...prev]
              newControls[idx] = { ...newControls[idx], progress: p }
              return newControls
            })
          }
        },
      })

      abortRefs.current[idx] = abort

      promise
        .then(() => {
          setControls(prev => {
            const newControls = [...prev]
            newControls[idx] = { ...newControls[idx], uploading: false, uploaded: true, abort: () => {} }
            return newControls
          })
        })
        .catch((error) => {
          setControls(prev => {
            const newControls = [...prev]
            newControls[idx] = { ...newControls[idx], uploading: false, error: error.message, abort: () => {} }
            return newControls
          })
        })
    })
  }

  return { upload, controls }
}
