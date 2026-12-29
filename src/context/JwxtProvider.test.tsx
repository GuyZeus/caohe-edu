import { act, render, screen } from '@testing-library/react'
import { useEffect } from 'react'
import { beforeEach, describe, expect, it } from 'vitest'
import { courses, initialSelectedCourseIds } from '@/data/courses'
import { demoStudent } from '@/data/student'
import { useJwxt } from '@/hooks/useJwxt'
import { SELECTED_KEY, SESSION_KEY } from '@/lib/jwxtStorage'
import { JwxtProvider } from './JwxtProvider'

type JwxtApi = ReturnType<typeof useJwxt>
type LoginResult = ReturnType<JwxtApi['login']>
type CourseActionResult = ReturnType<JwxtApi['selectCourse']>

const latestRef: { current: JwxtApi | null } = { current: null }

function getApi() {
  if (!latestRef.current) throw new Error('JwxtProvider 尚未挂载')
  return latestRef.current
}

function Probe() {
  const api = useJwxt()
  useEffect(() => {
    latestRef.current = api
  }, [api])
  return (
    <output data-testid="probe">
      {api.isAuthenticated ? 'in' : 'out'}|{api.selectedCourseIds.length}|{api.selectedCredits}|
      {api.notice ? `${api.notice.kind}:${api.notice.text}` : 'none'}
    </output>
  )
}

function setup() {
  return render(
    <JwxtProvider>
      <Probe />
    </JwxtProvider>,
  )
}

const probeText = () => screen.getByTestId('probe').textContent?.replace(/\s+/g, '')

beforeEach(() => {
  window.localStorage.clear()
})

describe('JwxtProvider 初始状态与存储写回', () => {
  it('空存储时使用初始课表，并把自愈后的数据写回 localStorage', () => {
    setup()
    expect(probeText()).toBe(`out|${initialSelectedCourseIds.length}|24|none`)
    expect(JSON.parse(window.localStorage.getItem(SELECTED_KEY) ?? 'null')).toEqual(initialSelectedCourseIds)
    expect(window.localStorage.getItem(SESSION_KEY)).toBeNull()
  })

  it('损坏的存储数据被自愈并写回，不导致崩溃', () => {
    window.localStorage.setItem(SELECTED_KEY, '{broken')
    window.localStorage.setItem(SESSION_KEY, '"other-student"')
    setup()
    expect(probeText()).toBe(`out|${initialSelectedCourseIds.length}|24|none`)
    expect(JSON.parse(window.localStorage.getItem(SELECTED_KEY) ?? 'null')).toEqual(initialSelectedCourseIds)
    expect(window.localStorage.getItem(SESSION_KEY)).toBeNull()
  })

  it('从存储恢复已登录状态与自愈后的选课', () => {
    window.localStorage.setItem(SESSION_KEY, demoStudent.id)
    window.localStorage.setItem(SELECTED_KEY, JSON.stringify(['c-water-planning', 'ghost']))
    setup()
    expect(probeText()).toBe(`in|${initialSelectedCourseIds.length + 1}|26.5|none`)
  })
})

describe('JwxtProvider 登录与退出', () => {
  it('演示账号登录成功（学号忽略首尾空格），退出后清除会话', () => {
    setup()
    let result: LoginResult | undefined
    act(() => {
      result = getApi().login(`  ${demoStudent.id}  `, demoStudent.password)
    })
    expect(result).toEqual({ ok: true })
    expect(probeText()).toBe(`in|9|24|success:欢迎回来，${demoStudent.name}同学`)
    expect(window.localStorage.getItem(SESSION_KEY)).toBe(demoStudent.id)

    act(() => getApi().logout())
    expect(probeText()).toBe('out|9|24|none')
    expect(window.localStorage.getItem(SESSION_KEY)).toBeNull()
  })

  it('密码或学号错误时登录失败', () => {
    setup()
    let wrongPassword: LoginResult | undefined
    act(() => {
      wrongPassword = getApi().login(demoStudent.id, 'wrong-password')
    })
    expect(wrongPassword).toEqual({ ok: false, message: '学号或密码不正确，请检查后重试。' })
    expect(probeText()).toBe('out|9|24|none')

    let wrongId: LoginResult | undefined
    act(() => {
      wrongId = getApi().login('2024000000', demoStudent.password)
    })
    expect(wrongId?.ok).toBe(false)
    expect(getApi().isAuthenticated).toBe(false)
  })
})

describe('JwxtProvider 选课与退选', () => {
  it('选课成功、重复选课与不存在的课程', () => {
    setup()
    const target = courses.find((c) => c.id === 'c-water-planning')!
    let result: CourseActionResult | undefined
    act(() => {
      result = getApi().selectCourse(target.id)
    })
    expect(result).toEqual({ ok: true, message: `已选上《${target.name}》（${target.credits} 学分）` })
    expect(probeText()).toBe(`out|10|26.5|success:已选上《${target.name}》（${target.credits}学分）`)
    expect(JSON.parse(window.localStorage.getItem(SELECTED_KEY) ?? 'null')).toContain(target.id)

    act(() => {
      result = getApi().selectCourse(target.id)
    })
    expect(result?.ok).toBe(false)
    expect(result?.message).toBe('已加入本学期选课清单')

    act(() => {
      result = getApi().selectCourse('no-such-course')
    })
    expect(result).toEqual({ ok: false, message: '课程不存在或已停开。' })
  })

  it('满员、冲突与超学分均被拒绝', () => {
    setup()
    let result: CourseActionResult | undefined
    act(() => {
      result = getApi().selectCourse('c-python')
    })
    expect(result?.ok).toBe(false)
    expect(result?.message).toContain('名额已满')

    act(() => {
      result = getApi().selectCourse('c-water-literature')
    })
    expect(result?.ok).toBe(false)
    expect(result?.message).toContain('时间冲突')

    act(() => {
      result = getApi().selectCourse('c-water-planning')
    })
    act(() => {
      result = getApi().selectCourse('c-ecology')
    })
    expect(result?.ok).toBe(false)
    expect(result?.message).toContain('超出本学期选课学分上限')
    expect(getApi().selectedCourseIds).toHaveLength(10)
  })

  it('退选体育课成功，必修课、未选课程与不存在课程不可退', () => {
    setup()
    const pe = courses.find((c) => c.id === 'c-pe4')!
    let result: CourseActionResult | undefined
    act(() => {
      result = getApi().dropCourse(pe.id)
    })
    expect(result).toEqual({ ok: true, message: `已退选《${pe.name}》` })
    expect(probeText()).toBe(`out|8|23|info:已退选《${pe.name}》`)
    expect(JSON.parse(window.localStorage.getItem(SELECTED_KEY) ?? 'null')).not.toContain(pe.id)

    act(() => {
      result = getApi().dropCourse(pe.id)
    })
    expect(result).toEqual({ ok: false, message: '该课程不在已选清单中。' })

    act(() => {
      result = getApi().dropCourse('c-math3')
    })
    expect(result?.ok).toBe(false)
    expect(result?.message).toContain('必修课程，不可退选')

    act(() => {
      result = getApi().dropCourse('no-such-course')
    })
    expect(result).toEqual({ ok: false, message: '课程不存在。' })
  })

  it('dismissNotice 清除当前提示', () => {
    setup()
    act(() => {
      getApi().selectCourse('c-water-planning')
    })
    expect(getApi().notice).not.toBeNull()
    act(() => getApi().dismissNotice())
    expect(getApi().notice).toBeNull()
  })
})