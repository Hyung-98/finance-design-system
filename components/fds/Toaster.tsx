'use client'

import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { cn } from '@/lib/cn'
import { Toast, type ToastProps } from './Toast'

type ToastVariant = NonNullable<ToastProps['variant']>

export interface ToastOptions {
  description?: string
  action?: ToastProps['action']
  /** 자동으로 사라지기까지의 시간(ms). 0이면 직접 닫을 때까지 유지 */
  duration?: number
  /** 같은 id로 다시 호출하면 기존 토스트를 교체한다 */
  id?: string
}

export interface ToastItem extends ToastOptions {
  id: string
  message: string
  variant: ToastVariant
}

const DEFAULT_DURATION = 3000

// ── 외부 store: 컴포넌트 밖(이벤트 핸들러, API 응답 처리 등)에서도 toast()를 호출할 수 있게 한다.
let items: ToastItem[] = []
const listeners = new Set<() => void>()
let seq = 0

const emit = () => listeners.forEach((l) => l())
const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => { listeners.delete(l) }
}
const getSnapshot = () => items
const EMPTY: ToastItem[] = []
const getServerSnapshot = () => EMPTY

function push(message: string, variant: ToastVariant, options: ToastOptions = {}) {
  const id = options.id ?? `toast-${++seq}`
  const next: ToastItem = { duration: DEFAULT_DURATION, ...options, id, message, variant }
  items = items.some((t) => t.id === id)
    ? items.map((t) => (t.id === id ? next : t))
    : [...items, next]
  emit()
  return id
}

function dismiss(id?: string) {
  items = id ? items.filter((t) => t.id !== id) : []
  emit()
}

/**
 * 토스트를 띄운다. `<Toaster />`가 화면에 한 번 렌더되어 있어야 표시된다.
 *
 * @example
 * toast('메시지가 삭제되었습니다.', { action: { label: '실행취소', onClick: undo } })
 * toast.success('송금이 완료되었습니다.')
 * toast.error('저장에 실패했습니다.', { description: '잠시 후 다시 시도해주세요.' })
 */
export const toast = Object.assign(
  (message: string, options?: ToastOptions) => push(message, 'default', options),
  {
    success: (message: string, options?: ToastOptions) => push(message, 'success', options),
    error: (message: string, options?: ToastOptions) => push(message, 'danger', options),
    warning: (message: string, options?: ToastOptions) => push(message, 'warning', options),
    dismiss,
  }
)

/** 현재 떠 있는 토스트 목록을 구독한다. */
export function useToasts() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
}

function ToasterItem({ item }: { item: ToastItem }) {
  const [paused, setPaused] = useState(false)
  const remaining = useRef(item.duration ?? DEFAULT_DURATION)
  const startedAt = useRef(0)

  // 같은 id로 내용이 교체되면 타이머를 처음부터 다시 잰다.
  useEffect(() => {
    remaining.current = item.duration ?? DEFAULT_DURATION
  }, [item])

  // 마우스를 올리거나 포커스가 있으면 타이머를 멈춘다 (WCAG 2.2.1 시간 조절).
  useEffect(() => {
    if (paused || item.duration === 0) return
    startedAt.current = Date.now()
    const t = setTimeout(() => dismiss(item.id), Math.max(0, remaining.current))
    return () => {
      clearTimeout(t)
      remaining.current = Math.max(0, remaining.current - (Date.now() - startedAt.current))
    }
  }, [paused, item])

  return (
    <li
      className="pointer-events-auto w-full flex justify-center animate-in fade-in slide-in-from-bottom-2 duration-200 motion-reduce:animate-none"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <Toast
        live={false}
        message={item.message}
        description={item.description}
        variant={item.variant}
        action={
          item.action && {
            label: item.action.label,
            onClick: () => {
              item.action?.onClick()
              dismiss(item.id)
            },
          }
        }
        onClose={() => dismiss(item.id)}
      />
    </li>
  )
}

export interface ToasterProps {
  /** 동시에 보여줄 최대 개수. 넘치면 가장 오래된 토스트부터 닫는다 */
  max?: number
  className?: string
}

/**
 * 토스트가 표시될 영역. 앱 루트(예: app/layout.tsx)에 한 번만 렌더한다.
 * 라이브 리전이 처음부터 DOM에 있어야 스크린리더가 새 토스트를 안정적으로 읽는다.
 */
export function Toaster({ max = 3, className }: ToasterProps) {
  const toasts = useToasts()

  // 최대 개수를 넘으면 오래된 토스트를 닫는다. 숨겨 두었다가 나중에 다시
  // 보여주면 이미 지난 알림이 뒤늦게 나타나 혼란스럽기 때문이다.
  useEffect(() => {
    if (toasts.length > max) toasts.slice(0, toasts.length - max).forEach((t) => dismiss(t.id))
  }, [toasts, max])

  const visible = toasts.slice(-max)

  return (
    <section
      aria-label="알림"
      className={cn(
        'fixed inset-x-0 bottom-0 z-[var(--fds-z-toast,400)] flex justify-center px-4 pb-6 pointer-events-none',
        className
      )}
    >
      <ol aria-live="polite" aria-relevant="additions text" className="flex w-full max-w-sm flex-col gap-2">
        {visible.map((item) => (
          <ToasterItem key={item.id} item={item} />
        ))}
      </ol>
    </section>
  )
}
