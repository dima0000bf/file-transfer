import { useState, useEffect, useRef } from 'react'
import { xhr } from '../util/xhr'
import './App.css'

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
        onProgress: (p) => setProgress(p),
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
    <div className="container">
      <h1>WiFi LAN File Transfer</h1>

      <form onSubmit={(e) => { e.preventDefault(); handleUpload(); }}>
        <label htmlFor="files" className="file-label">
          Choose files to upload
        </label>
        <input
          id="files"
          type="file"
          name="files"
          multiple
          onChange={handleFileChange}
          disabled={uploading}
          className="file-input"
        />

        {files && files.length > 0 && (
          <div className="file-list">
            <ul>
              {Array.from(files).map((file, idx) => (
                <li key={idx}>{file.name}</li>
              ))}
            </ul>
            {uploading ? (
              <button
                type="button"
                onClick={() => abortRef.current?.()}
                className="button button-cancel"
              >
                Cancel
              </button>
            ) : (
              <button
                type="submit"
                className="button button-upload"
              >
                Upload
              </button>
            )}
          </div>
        )}
      </form>

      {uploading && (
        <div className="progress-container">
          <div className="progress-bar">
            <div
              className="progress-fill"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="progress-text">{progress}%</p>
        </div>
      )}

      {message && (
        <div className={`message message-${message.type}`}>
          {message.text}
        </div>
      )}
    </div>
  )
}

export default App
