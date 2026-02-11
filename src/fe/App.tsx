import { useState, useEffect, useRef } from 'react'
import { xhr } from '../util/xhr'
import { ProgressBar } from './components/ProgressBar/ProgressBar'
import styles from './App.module.css'

function App() {
  const [files, setFiles] = useState<FileList | null>(null)
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null)
  const abortRef = useRef<(() => void) | null>(null)

  useEffect(() => {
    return () => {
      if (abortRef.current) {
        abortRef.current()
      }
    }
  }, [])

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFiles(e.target.files)
    setMessage(null)
  }

  const handleUpload = async () => {
    if (!files || files.length === 0) return

    setUploading(true)
    setProgress(0)
    setMessage(null)

    const formData = new FormData()
    for (let i = 0; i < files.length; i++) {
      formData.append('files', files[i])
    }

    try {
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
        onLoad: () => {
          setMessage({ type: 'success', text: 'Upload successful!' })
        },
        onError: (error) => {
          setMessage({ type: 'error', text: `Upload failed: ${error}` })
        }
      })
      abortRef.current = abort
      await promise
    } catch {
      setMessage({ type: 'error', text: 'Upload failed' })
    } finally {
      setUploading(false)
      abortRef.current = null
    }
  }

  return (
    <div className={styles.container}>
      <h1>WiFi LAN File Transfer</h1>

      <form onSubmit={(e) => { e.preventDefault(); handleUpload(); }}>
        <label htmlFor="files" className={styles.fileLabel}>
          Choose files to upload
        </label>
        <input
          id="files"
          type="file"
          name="files"
          multiple
          onChange={handleFileChange}
          disabled={uploading}
          className={styles.fileInput}
        />

        {files && files.length > 0 && (
          <div className={styles.fileList}>
            <ul>
              {Array.from(files).map((file, idx) => (
                <li key={idx}>{file.name}</li>
              ))}
            </ul>
            {uploading ? (
              <button
                type="button"
                onClick={() => abortRef.current?.()}
                className={`${styles.button} ${styles.buttonCancel}`}
              >
                Cancel
              </button>
            ) : (
              <button
                type="submit"
                className={`${styles.button} ${styles.buttonUpload}`}
              >
                Upload
              </button>
            )}
          </div>
        )}
      </form>

      {uploading && (
        <div className={styles.progressContainer}>
          <ProgressBar progress={progress} />
          <p className={styles.progressText}>{progress}%</p>
        </div>
      )}

      {message && (
        <div className={`${styles.message} ${message.type === 'success' ? styles.messageSuccess : styles.messageError}`}>
          {message.text}
        </div>
      )}
    </div>
  )
}

export default App
