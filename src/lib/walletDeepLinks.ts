const WALLET_OPEN_LINKS: Record<string, { universal: string; native: string }> = {
  'Trust Wallet': {
    universal: 'https://link.trustwallet.com/wc',
    native: 'trust://wc',
  },
  MetaMask: {
    universal: 'https://metamask.app.link/wc',
    native: 'metamask://wc',
  },
  Rainbow: {
    universal: 'https://rnbwapp.com/wc',
    native: 'rainbow://wc',
  },
  'Coinbase Wallet': {
    universal: 'https://go.cb-w.com/wc',
    native: 'cbwallet://wc',
  },
  WalletConnect: {
    universal: 'https://walletconnect.com/wc',
    native: 'wc://',
  },
}

export function getWalletOpenLink(walletName: string, uri: string) {
  const links = WALLET_OPEN_LINKS[walletName] ?? WALLET_OPEN_LINKS['WalletConnect']
  return {
    universal: `${links.universal}?uri=${encodeURIComponent(uri)}`,
    native: `${links.native}?uri=${encodeURIComponent(uri)}`,
  }
}

export function openWalletWithUri(walletName: string, uri: string) {
  const { universal, native } = getWalletOpenLink(walletName, uri)
  const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent)

  if (isMobile) {
    window.location.href = universal
    window.setTimeout(() => {
      window.location.href = native
    }, 1200)
    return
  }

  window.open(universal, '_blank', 'noopener,noreferrer')
}
