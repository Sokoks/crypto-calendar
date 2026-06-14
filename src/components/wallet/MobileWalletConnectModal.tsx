import { Modal } from '@/components/ui/Modal'
import { WalletConnectAssist } from '@/components/wallet/WalletConnectAssist'

interface MobileWalletConnectModalProps {
  open: boolean
  walletName: string
  lang: string
  onOpenChange: (open: boolean) => void
}

export function MobileWalletConnectModal({
  open,
  walletName,
  lang,
  onOpenChange,
}: MobileWalletConnectModalProps) {
  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title={walletName}
      className="modal-shell--stacked"
    >
      <WalletConnectAssist
        walletName={walletName}
        lang={lang}
        onCancel={() => onOpenChange(false)}
      />
    </Modal>
  )
}
