import styles from './ProgressBar.module.scss'

interface ProgressBarProps {
  progress: number
  className?: string
}

export function ProgressBar({ progress, className }: ProgressBarProps) {
  return (
    <div className={`${styles.progressBar} ${className || ''}`}>
      <div className={styles.progressFill} style={{ width: `${progress}%` }} />
    </div>
  )
}
