import { useId } from 'react'

/**
 * Checkbox·Radio·Toggle처럼 <label> 안에 제목과 설명을 함께 두는 컨트롤용.
 * <label>로만 감싸면 설명까지 접근 가능한 이름에 섞이므로,
 * 이름은 aria-labelledby(제목만), 설명은 aria-describedby로 분리한다.
 */
export function useFieldIds({
  label,
  description,
  ariaLabel,
  ariaLabelledBy,
  ariaDescribedBy,
}: {
  label?: string
  description?: string
  ariaLabel?: string
  ariaLabelledBy?: string
  ariaDescribedBy?: string
}) {
  const uid = useId()
  const labelId = `${uid}-label`
  const descriptionId = `${uid}-description`
  return {
    labelId,
    descriptionId,
    inputProps: {
      'aria-labelledby':
        ariaLabelledBy ?? (label && !ariaLabel ? labelId : undefined),
      'aria-describedby':
        [ariaDescribedBy, description ? descriptionId : undefined].filter(Boolean).join(' ') || undefined,
    },
  }
}
