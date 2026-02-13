import styles from './Button.module.scss'

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  design?:
    | 'corners'
    | '3d'
    | 'flat'
  cornerSize?: string
  cornerThick?: string
}

export function Button({ children, className, design = '3d', cornerSize = '14px', cornerThick = '2px', ...props }: ButtonProps) {
  const style = {
    '--corner-size': cornerSize,
    '--corner-thick': cornerThick,
  } as React.CSSProperties

  return (
    <button data-design={design} className={`${styles.button} ${className || ''}`} style={style} {...props}>
      <div className={styles.basement} />
      <div className={styles.borderLayer}>{children}</div>
    </button>
  )
}
