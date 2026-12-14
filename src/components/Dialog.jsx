import { useLayoutEffect, useRef } from 'react'
import { X } from 'lucide-react'

export default function Dialog({ name, className = '', close, children }) {
  const ref = useRef(null)
  useLayoutEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      dialog.close()
      document.body.style.overflow = previous
    }
  }, [])
  return <dialog aria-label={name} ref={ref} className={className}
    onCancel={e => { e.preventDefault(); close() }}
    onClick={e => { if (e.target === ref.current) close() }}>
    <div className="dialog-body">
      <button className="close icon" onClick={close} aria-label="Close"><X size={20} /></button>
      {children}
    </div>
  </dialog>
}
