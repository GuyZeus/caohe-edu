import { useContext } from 'react'
import { JwxtContext } from '@/context/jwxt-context'

export function useJwxt() {
  const context = useContext(JwxtContext)
  if (!context) {
    throw new Error('useJwxt 必须在 <JwxtProvider> 内使用')
  }
  return context
}