import { cn } from '@/lib/utils'
import { useIsMobile } from '@/hooks/useMediaQuery'
import { Header, MobileHeader } from './Header'

interface PageShellProps {
  title: string
  subtitle?: string
  children: React.ReactNode
  onSearch?: (q: string) => void
  mobileSettings?: boolean
  className?: string
  /** Fit content in viewport without page scroll (for calendar) */
  viewport?: boolean
}

export function PageShell({ title, subtitle, children, onSearch, mobileSettings, className, viewport }: PageShellProps) {
  const isMobile = useIsMobile()

  return (
    <>
      {isMobile ? (
        <MobileHeader
          title={title}
          subtitle={subtitle}
          onSettingsClick={mobileSettings ? () => { window.location.href = '/settings' } : undefined}
        />
      ) : (
        <Header title={title} subtitle={subtitle} onSearch={onSearch} />
      )}
      <div className={cn(
        !viewport && 'animate-fade-up',
        viewport
          ? isMobile ? 'page-viewport-mobile' : 'page-viewport'
          : isMobile ? 'page-content-mobile safe-bottom' : 'page-content',
        className
      )}>
        {children}
      </div>
    </>
  )
}
