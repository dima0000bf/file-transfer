import { useEffect, useRef, useState } from 'react'
import { FileItem, type FileItemHandle } from './components/FileItem/FileItem'
import styles from './App.module.scss'
import WifiSvg from './assets/wifi.svg'
import './assets/karmatic-arcade.regular.ttf'
import { Button } from './components/Button/Button'
import { openFileDialog } from './util/openFileDialog'

function App() {
  const [files, setFiles] = useState<File[]>([])
  const fileItemRefs = useRef<(FileItemHandle | null)[]>([])

  useEffect(() => {
    if (fileItemRefs.current.every(h => h !== null)) {
      setTimeout(() => {
        fileItemRefs.current.forEach(h => h?.upload())
      }, 100);
    }
  }, [files])
  
  const handleFileSelect = async () => {
    const newFiles = await openFileDialog({ multiple: true })
    if (newFiles.length > 0) {
      setFiles(newFiles)
      fileItemRefs.current = newFiles.map(() => null)
    }
  }

  const setFileItemRef = (idx: number) => (ref: FileItemHandle | null) => {
    fileItemRefs.current[idx] = ref
  }

  return (
    <>
      <header>
        <h1>
          <img src={WifiSvg} className={styles.wifiIcon} />
          Transfer files ⚡
        </h1>
      </header>

      {!files.length && (
        <div className={styles.selectFiles}>
          <Button design='corners' onClick={handleFileSelect}>
            _upload ⬆
          </Button>

        </div>
      )}

      {files.length > 0 && (
        <div className={styles.fileList}>
          {files.map((file, idx) => (
            <FileItem
              key={idx}
              file={file}
              handlerRef={setFileItemRef(idx)}
            />
          ))}
        </div>
      )}
    </>
  )
}

export default App
