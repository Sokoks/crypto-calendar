import { useCallback, useEffect, useRef, useState } from 'react'
import { useConnect, useConnectors, useDisconnect } from 'wagmi'

function findWalletConnectConnector(connectors: ReturnType<typeof useConnectors>) {
  return connectors.find(
    (connector) =>
      connector.id === 'walletConnect' ||
      connector.type === 'walletConnect' ||
      connector.name.toLowerCase().includes('walletconnect')
  )
}

export function useWalletConnectUri() {
  const [uri, setUri] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const connectors = useConnectors()
  const { connectAsync } = useConnect()
  const { disconnectAsync } = useDisconnect()
  const uriRef = useRef<string | null>(null)
  const handlerRef = useRef<((wcUri: string) => void) | null>(null)
  const timeoutRef = useRef<number | null>(null)

  const connector = findWalletConnectConnector(connectors)
  const ready = Boolean(connector)

  const clearTimeoutRef = useCallback(() => {
    if (timeoutRef.current) {
      window.clearTimeout(timeoutRef.current)
      timeoutRef.current = null
    }
  }, [])

  const reset = useCallback(() => {
    clearTimeoutRef()
    uriRef.current = null
    handlerRef.current = null
    setUri(null)
    setError(null)
    setLoading(false)
  }, [clearTimeoutRef])

  const start = useCallback(async () => {
    if (!connector) {
      setError('WalletConnect connector not found')
      setLoading(false)
      return
    }

    clearTimeoutRef()
    setLoading(true)
    setError(null)
    setUri(null)
    uriRef.current = null

    try {
      if (connector.id === 'walletConnect') {
        try {
          await disconnectAsync({ connector })
        } catch {
          // ignore — may not be connected yet
        }
      }

      const provider = (await connector.getProvider()) as {
        on?: (event: string, cb: (wcUri: string) => void) => void
        off?: (event: string, cb: (wcUri: string) => void) => void
      }

      const onUri = (wcUri: string) => {
        uriRef.current = wcUri
        setUri(wcUri)
        setLoading(false)
        clearTimeoutRef()
      }

      if (handlerRef.current) {
        provider?.off?.('display_uri', handlerRef.current)
      }

      handlerRef.current = onUri
      provider?.on?.('display_uri', onUri)

      void connectAsync({ connector }).catch((err: Error) => {
        if (!uriRef.current) {
          setError(err?.message || 'Connection failed')
          setLoading(false)
        }
      })

      timeoutRef.current = window.setTimeout(() => {
        if (!uriRef.current) {
          setError('QR timeout — check network or retry')
          setLoading(false)
        }
      }, 25000)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to start WalletConnect')
      setLoading(false)
    }
  }, [connector, connectAsync, disconnectAsync, clearTimeoutRef])

  useEffect(() => {
    return () => {
      clearTimeoutRef()
      const handler = handlerRef.current
      const wcConnector = findWalletConnectConnector(connectors)
      if (!handler || !wcConnector) return
      void wcConnector.getProvider().then((provider) => {
        const p = provider as { off?: (event: string, cb: (wcUri: string) => void) => void }
        p?.off?.('display_uri', handler)
      })
    }
  }, [connectors, clearTimeoutRef])

  return { uri, error, loading, ready, start, reset }
}
