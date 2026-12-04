'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { navigation, type NavItem } from '@/lib/navigation'
import { cn } from '@/lib/cn'
import { MOBILE_NAV_ID, useMobileNav } from './MobileNav'

function NavGroup({ item }: { item: NavItem }) {
  const pathname = usePathname()
  const isActive = item.href === pathname
  const isChildActive = item.children?.some((c) => c.href === pathname)
  const [open, setOpen] = useState(isActive || !!isChildActive)

  if (!item.children) {
    return (
      <Link
        href={item.href}
        className={cn(
          'block px-3 py-1.5 text-sm rounded-lg transition-colors',
          isActive
            ? 'bg-[var(--fds-color-primary-subtle)] text-[var(--fds-color-text-primary-blue)] font-medium'
            : 'text-[var(--fds-color-text-secondary)] hover:text-[var(--fds-color-text-primary)] hover:bg-[var(--fds-color-bg-elevated)]'
        )}
      >
        {item.title}
      </Link>
    )
  }

  return (
    <div>
      <button
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className={cn(
          'w-full flex items-center justify-between px-3 py-1.5 text-sm rounded-lg transition-colors',
          isChildActive || isActive
            ? 'text-[var(--fds-color-text-primary)] font-semibold'
            : 'text-[var(--fds-color-text-secondary)] hover:text-[var(--fds-color-text-primary)] hover:bg-[var(--fds-color-bg-elevated)]'
        )}
      >
        <span>{item.title}</span>
        <svg
          aria-hidden="true"
          className={cn('w-4 h-4 transition-transform', open ? 'rotate-90' : '')}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </button>
      {open && (
        <div className="ml-3 mt-1 border-l border-[var(--fds-color-border)] pl-3 space-y-0.5">
          {item.children.map((child) => (
            <NavGroup key={child.href} item={child} />
          ))}
        </div>
      )}
    </div>
  )
}

export function Sidebar() {
  const { open, setOpen, triggerRef } = useMobileNav()
  const pathname = usePathname()

  // 페이지 이동 시 모바일 드로어를 닫는다.
  useEffect(() => {
    setOpen(false)
  }, [pathname, setOpen])

  // 드로어가 열려 있을 때 ESC로 닫고 배경 스크롤을 막는다.
  // ESC로 닫으면 숨겨진 링크에 포커스가 남지 않도록 햄버거 버튼으로 되돌린다.
  useEffect(() => {
    if (!open) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      triggerRef.current?.focus()
    }
    document.addEventListener('keydown', onKeyDown)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = ''
    }
  }, [open, setOpen, triggerRef])

  return (
    <>
      {/* 모바일 드로어 배경 */}
      <div
        className={cn(
          'fixed inset-0 top-[var(--header-height)] bg-black/40 transition-opacity lg:hidden',
          open ? 'opacity-100' : 'opacity-0 pointer-events-none'
        )}
        style={{ zIndex: 15 }}
        onClick={() => setOpen(false)}
        aria-hidden="true"
      />
      <aside
        id={MOBILE_NAV_ID}
        aria-label="문서 탐색"
        className={cn(
          'fixed left-0 top-[var(--header-height)] h-[calc(100vh-var(--header-height))] w-[var(--sidebar-width)] max-w-[85vw]',
          'border-r border-[var(--fds-color-border)] bg-[var(--fds-color-bg-base)] overflow-y-auto',
          'transition-transform duration-200 lg:translate-x-0',
          open ? 'translate-x-0' : '-translate-x-full invisible lg:visible'
        )}
        style={{ zIndex: 16 }}
      >
        <nav aria-label="문서 메뉴" className="px-4 py-6 space-y-1">
          {navigation.map((item) => (
            <NavGroup key={item.href} item={item} />
          ))}
        </nav>
      </aside>
    </>
  )
}
