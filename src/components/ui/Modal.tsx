import * as Dialog from '@radix-ui/react-dialog'
import { X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useIsMobile } from '@/hooks/useMediaQuery'
import { IconButton } from './Button'

interface ModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  subtitle?: React.ReactNode
  children: React.ReactNode
  footer?: React.ReactNode
  className?: string
}

export function Modal({ open, onOpenChange, title, subtitle, children, footer, className }: ModalProps) {
  const isMobile = useIsMobile()
  const hasFooter = Boolean(footer)
  const stacked = className?.includes('modal-shell--stacked')

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className={cn('modal-overlay', stacked && 'modal-overlay--stacked')} />
        <Dialog.Content
          className={cn(
            'modal-shell',
            hasFooter && 'modal-shell--with-footer',
            isMobile ? 'modal-shell--mobile bottom-sheet' : 'modal-shell--desktop',
            className
          )}
        >
          {isMobile && <div className="drag-handle" />}

          <div className="modal-header">
            <div className="modal-header-text">
              <Dialog.Title className="modal-title">{title}</Dialog.Title>
              {subtitle && <div className="modal-subtitle">{subtitle}</div>}
            </div>
            <Dialog.Close asChild>
              <IconButton aria-label="Close"><X size={16} /></IconButton>
            </Dialog.Close>
          </div>

          <div className="modal-body">{children}</div>

          {footer && <div className="modal-footer">{footer}</div>}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
