'use client'

import { useState, useEffect, useRef, useCallback, useId } from 'react'
import { useRouter } from 'next/navigation'
import { flattenNavigation, navigation } from '@/lib/navigation'
import { cn } from '@/lib/cn'

// 하위 메뉴가 있는 묶음(예: "컴포넌트")은 첫 하위 페이지와 href가 같아 key가 겹치고 같은 페이지가 두 번 나오므로 검색 대상에서 뺀다.
const allItems = flattenNavigation(navigation).filter((item) => item.href && !item.children?.length)

function highlightMatch(text: string, query: string) {
  if (!query) return text
  const idx = text.toLowerCase().indexOf(query.toLowerCase())
  if (idx === -1) return text
  return (
    <>
      {text.slice(0, idx)}
      <mark className="bg-[var(--fds-color-primary-subtle)] text-[var(--fds-color-text-primary-blue)] rounded px-0.5 not-italic font-semibold">
        {text.slice(idx, idx + query.length)}
      </mark>
      {text.slice(idx + query.length)}
    </>
  )
}

function getCategoryLabel(href: string) {
  if (href.startsWith('/foundations')) return 'Foundation'
  if (href.startsWith('/components')) return '컴포넌트'
  if (href.startsWith('/patterns')) return '패턴'
  if (href === '/changelog') return '문서'
  return '일반'
}

export function CommandSearch() {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const router = useRouter()
  const uid = useId()
  const listboxId = `${uid}-listbox`
  const optionId = (i: number) => `${uid}-option-${i}`

  const results = query
    ? allItems.filter((item) =>
        item.title.toLowerCase().includes(query.toLowerCase())
      ).slice(0, 8)
    : allItems.slice(0, 8)

  const close = useCallback(() => {
    setOpen(false)
    setQuery('')
    setActiveIndex(0)
  }, [])

  const go = useCallback((href: string) => {
    router.push(href)
    close()
  }, [router, close])

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setOpen((v) => !v)
      }
      if (e.key === 'Escape') close()
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [close])

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 50)
  }, [open])

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActiveIndex((i) => Math.min(i + 1, results.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActiveIndex((i) => Math.max(i - 1, 0))
    } else if (e.key === 'Enter' && results[activeIndex]) {
      go(results[activeIndex].href)
    }
  }

  if (!open) return null

  return (
    <div
      className="fixed inset-0 flex items-start justify-center px-4 pt-[15vh] sm:pt-[20vh]"
      style={{ zIndex: 600 }}
      onClick={close}
    >
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="검색"
        className={cn(
          'relative w-full max-w-lg bg-[var(--fds-color-bg-base)]',
          'rounded-[var(--fds-radius-2xl)] shadow-[var(--fds-shadow-xl)]',
          'border border-[var(--fds-color-border)]',
          'animate-in fade-in zoom-in-95 duration-150 motion-reduce:animate-none'
        )}
        onClick={(e) => e.stopPropagation()}
      >
        {/* 검색 입력 */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[var(--fds-color-border)]">
          <svg aria-hidden="true" className="w-5 h-5 text-[var(--fds-color-text-tertiary)] shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setActiveIndex(0) // 검색어가 바뀌면 첫 결과부터 다시 선택
            }}
            onKeyDown={handleKeyDown}
            // 입력창이 결과 목록을 제어하는 콤보박스 패턴: 포커스는 입력창에 두고 활성 항목은 aria-activedescendant로 알린다.
            role="combobox"
            aria-label="문서 검색"
            aria-autocomplete="list"
            aria-expanded={results.length > 0}
            // 결과가 없으면 목록을 렌더링하지 않으므로, 없는 id를 가리키지 않도록 목록이 있을 때만 연결한다.
            aria-controls={results.length > 0 ? listboxId : undefined}
            aria-activedescendant={results[activeIndex] ? optionId(activeIndex) : undefined}
            placeholder="검색 (컴포넌트, 페이지...)"
            className="flex-1 bg-transparent text-sm text-[var(--fds-color-text-primary)] placeholder:text-[var(--fds-color-text-tertiary)] outline-none"
          />
          <kbd aria-hidden="true" className="hidden sm:flex items-center gap-0.5 text-[10px] font-medium text-[var(--fds-color-text-tertiary)] bg-[var(--fds-color-bg-elevated)] border border-[var(--fds-color-border)] px-1.5 py-0.5 rounded">
            Esc
          </kbd>
        </div>

        {/* 결과 목록 */}
        {results.length === 0 ? (
          <p role="status" className="px-4 py-8 text-center text-sm text-[var(--fds-color-text-tertiary)]">
            "{query}"에 대한 결과가 없습니다
          </p>
        ) : (
          <ul id={listboxId} role="listbox" aria-label="검색 결과" className="py-2 max-h-72 overflow-y-auto">
            {results.map((item, i) => (
              // option 안에 버튼을 두면 상호작용 요소가 중첩되므로 option 자체가 클릭을 받는다.
              // 키보드 조작은 입력창의 화살표·Enter로 한다.
              <li
                key={item.href}
                id={optionId(i)}
                role="option"
                aria-selected={i === activeIndex}
                onClick={() => go(item.href)}
                onMouseEnter={() => setActiveIndex(i)}
                className={cn(
                  'w-full flex items-center gap-3 px-4 py-2.5 text-left cursor-pointer transition-colors',
                  i === activeIndex
                    ? 'bg-[var(--fds-color-primary-subtle)]'
                    : 'hover:bg-[var(--fds-color-bg-elevated)]'
                )}
              >
                <span className="text-xs font-medium text-[var(--fds-color-text-secondary)] bg-[var(--fds-color-bg-elevated)] px-1.5 py-0.5 rounded shrink-0">
                  {getCategoryLabel(item.href)}
                </span>
                <span className={cn('text-sm', i === activeIndex ? 'text-[var(--fds-color-text-primary-blue)]' : 'text-[var(--fds-color-text-primary)]')}>
                  {highlightMatch(item.title, query)}
                </span>
                {/* 활성 항목의 옅은 파랑 배경에서는 tertiary 대비가 4.5:1에 못 미쳐 secondary를 쓴다. */}
                <span
                  className={cn(
                    'ml-auto text-xs truncate max-w-[120px]',
                    i === activeIndex ? 'text-[var(--fds-color-text-secondary)]' : 'text-[var(--fds-color-text-tertiary)]'
                  )}
                >
                  {item.href}
                </span>
              </li>
            ))}
          </ul>
        )}

        {/* 하단 힌트 */}
        <div aria-hidden="true" className="flex items-center gap-4 px-4 py-2.5 border-t border-[var(--fds-color-border)] text-[10px] text-[var(--fds-color-text-tertiary)]">
          <span className="flex items-center gap-1">
            <kbd className="bg-[var(--fds-color-bg-elevated)] border border-[var(--fds-color-border)] px-1 py-0.5 rounded">↑</kbd>
            <kbd className="bg-[var(--fds-color-bg-elevated)] border border-[var(--fds-color-border)] px-1 py-0.5 rounded">↓</kbd>
            이동
          </span>
          <span className="flex items-center gap-1">
            <kbd className="bg-[var(--fds-color-bg-elevated)] border border-[var(--fds-color-border)] px-1.5 py-0.5 rounded">Enter</kbd>
            선택
          </span>
          <span className="flex items-center gap-1">
            <kbd className="bg-[var(--fds-color-bg-elevated)] border border-[var(--fds-color-border)] px-1.5 py-0.5 rounded">Esc</kbd>
            닫기
          </span>
        </div>
      </div>
    </div>
  )
}
