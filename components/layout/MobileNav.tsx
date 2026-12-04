'use client'

import { createContext, useContext, useRef, useState, type ReactNode, type RefObject } from 'react'

interface MobileNavContextValue {
  open: boolean
  setOpen: (open: boolean) => void
  toggle: () => void
  /** 드로어를 여닫는 햄버거 버튼. 닫을 때 포커스를 되돌릴 대상 */
  triggerRef: RefObject<HTMLButtonElement | null>
}

const MobileNavContext = createContext<MobileNavContextValue | null>(null)

export const MOBILE_NAV_ID = 'site-sidebar'

export function MobileNavProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const triggerRef = useRef<HTMLButtonElement>(null)
  return (
    <MobileNavContext.Provider value={{ open, setOpen, toggle: () => setOpen((v) => !v), triggerRef }}>
      {children}
    </MobileNavContext.Provider>
  )
}

export function useMobileNav() {
  const ctx = useContext(MobileNavContext)
  if (!ctx) throw new Error('useMobileNav must be used within MobileNavProvider')
  return ctx
}
