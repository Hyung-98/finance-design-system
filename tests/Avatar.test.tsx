import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Avatar, AvatarGroup } from '@/components/fds/Avatar'
import { axeViolations } from './axe'

describe('Avatar', () => {
  it('src가 있으면 이미지를 보여주고 alt가 없으면 name을 대체 텍스트로 쓴다', () => {
    render(<Avatar src="/a.png" name="김토스" />)
    expect(screen.getByRole('img', { name: '김토스' })).toHaveAttribute('src', '/a.png')
  })

  it('alt를 지정하면 alt가 우선한다', () => {
    render(<Avatar src="/a.png" name="김토스" alt="김토스 프로필 사진" />)
    expect(screen.getByRole('img', { name: '김토스 프로필 사진' })).toBeInTheDocument()
  })

  it('이미지 없이 name만 있으면 이니셜을 보여주고 이름으로 읽힌다', () => {
    render(<Avatar name="Kim Toss" />)
    const avatar = screen.getByRole('img', { name: 'Kim Toss' })
    expect(avatar).toHaveTextContent('KT')
  })

  it('한 단어 이름은 앞 두 글자를 이니셜로 쓴다', () => {
    render(<Avatar name="토스뱅크" />)
    expect(screen.getByRole('img', { name: '토스뱅크' })).toHaveTextContent('토스')
  })

  it('이름도 이미지도 없으면 장식으로 숨긴다', () => {
    const { container } = render(<Avatar />)
    expect(container.firstElementChild).toHaveAttribute('aria-hidden', 'true')
    expect(screen.queryByRole('img')).not.toBeInTheDocument()
  })

  it('접근성 위반이 없다', async () => {
    const { container } = render(
      <div>
        <Avatar src="/a.png" name="김토스" />
        <Avatar name="이뱅크" />
        <Avatar />
      </div>
    )
    expect(await axeViolations(container)).toEqual([])
  })
})

describe('AvatarGroup', () => {
  const avatars = [{ name: '김가' }, { name: '이나' }, { name: '박다' }, { name: '최라' }, { name: '정마' }, { name: '한바' }]

  it('max까지만 보여주고 나머지는 +N으로 알린다', () => {
    render(<AvatarGroup avatars={avatars} max={4} />)
    expect(screen.getAllByRole('img')).toHaveLength(5)
    expect(screen.getByRole('img', { name: '외 2명' })).toHaveTextContent('+2')
    expect(screen.queryByRole('img', { name: '정마' })).not.toBeInTheDocument()
  })

  it('넘치지 않으면 +N을 표시하지 않는다', () => {
    render(<AvatarGroup avatars={avatars.slice(0, 3)} max={4} />)
    expect(screen.queryByText(/^\+/)).not.toBeInTheDocument()
  })

  it('접근성 위반이 없다', async () => {
    const { container } = render(<AvatarGroup avatars={avatars} max={3} />)
    expect(await axeViolations(container)).toEqual([])
  })
})
