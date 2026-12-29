import { act, render, screen } from '@testing-library/react'
import { useEffect } from 'react'
import { beforeEach, describe, expect, it } from 'vitest'
import { courses, initialSelectedCourseIds } from '@/data/courses'
import { demoStudent, demoStudents } from '@/data/student'
import { useJwxt } from '@/hooks/useJwxt'
import { ROUND_KEY, SELECTED_KEY, SESSION_KEY, selectedKeyFor, waitlistKeyFor } from '@/lib/jwxtStorage'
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

describe('JwxtProvider 多演示账号（J1）', () => {
  const su = demoStudents[1]
  const lu = demoStudents[2]
  const suCredits = su.initialSelectedCourseIds.reduce(
    (sum, id) => sum + courses.find((course) => course.id === id)!.credits,
    0,
  )
  const luCredits = lu.initialSelectedCourseIds.reduce(
    (sum, id) => sum + courses.find((course) => course.id === id)!.credits,
    0,
  )

  it('不同学号登录后使用各自的专业、初始课表与隔离存储', () => {
    setup()
    act(() => {
      getApi().login(su.id, su.password)
    })
    expect(getApi().student.name).toBe(su.name)
    expect(getApi().student.major).toBe(su.major)
    expect(probeText()).toBe(`in|${su.initialSelectedCourseIds.length}|${suCredits}|success:欢迎回来，${su.name}同学`)
    expect(JSON.parse(window.localStorage.getItem(selectedKeyFor(su.id)) ?? 'null')).toEqual(
      su.initialSelectedCourseIds,
    )
    expect(JSON.parse(window.localStorage.getItem(SELECTED_KEY) ?? 'null')).toEqual(initialSelectedCourseIds)

    act(() => getApi().logout())
    expect(getApi().student.id).toBe(demoStudent.id)
    expect(probeText()).toBe('out|9|24|none')

    act(() => {
      getApi().login(lu.id, lu.password)
    })
    expect(getApi().student.name).toBe(lu.name)
    expect(probeText()).toBe(`in|${lu.initialSelectedCourseIds.length}|${luCredits}|success:欢迎回来，${lu.name}同学`)
  })

  it('各账号的选课与候补互不影响，退出再登录可恢复', () => {
    setup()
    act(() => {
      getApi().login(su.id, su.password)
    })
    const added = courses.find((course) => course.id === 'c-ai-intro')!
    let selected: CourseActionResult | undefined
    act(() => {
      selected = getApi().selectCourse(added.id)
    })
    expect(selected?.ok).toBe(true)
    expect(getApi().selectedCourseIds).toContain(added.id)
    expect(probeText()).toContain(
      `in|${su.initialSelectedCourseIds.length + 1}|${suCredits + added.credits}|`,
    )

    const full = courses.find((course) => course.id === 'c-python')!
    let result: CourseActionResult | undefined
    act(() => {
      result = getApi().joinWaitlist(full.id)
    })
    expect(result?.ok).toBe(true)
    expect(result?.message).toContain(`已加入《${full.name}》候补队列`)
    expect(getApi().waitlistedCourses.map((item) => item.course.id)).toEqual([full.id])
    expect(JSON.parse(window.localStorage.getItem(waitlistKeyFor(su.id)) ?? 'null')).toEqual([full.id])

    act(() => getApi().logout())
    expect(getApi().waitlistedCourses).toEqual([])
    expect(getApi().selectedCourseIds).toEqual(initialSelectedCourseIds)

    act(() => {
      getApi().login(su.id, su.password)
    })
    expect(getApi().selectedCourseIds).toContain(added.id)
    expect(getApi().waitlistedCourses.map((item) => item.course.id)).toEqual([full.id])
  })
})

describe('JwxtProvider 选课轮次与候补（J5）', () => {
  const full = courses.find((course) => course.id === 'c-python')!
  const open = courses.find((course) => course.id === 'c-water-planning')!

  it('候补加入、重复加入、退出与异常输入', () => {
    setup()
    let result: CourseActionResult | undefined
    act(() => {
      result = getApi().joinWaitlist('no-such-course')
    })
    expect(result).toEqual({ ok: false, message: '课程不存在或已停开。' })

    act(() => {
      result = getApi().joinWaitlist('c-math3')
    })
    expect(result).toEqual({ ok: false, message: '已加入本学期选课清单，无需候补。' })

    act(() => {
      result = getApi().joinWaitlist(open.id)
    })
    expect(result).toEqual({ ok: false, message: '课程尚有余量，可直接选课。' })

    act(() => {
      result = getApi().joinWaitlist(full.id)
    })
    expect(result?.ok).toBe(true)
    expect(getApi().waitlistedCourses).toHaveLength(1)

    act(() => {
      result = getApi().joinWaitlist(full.id)
    })
    expect(result?.ok).toBe(false)
    expect(result?.message).toContain(`已在《${full.name}》候补队列中`)

    act(() => {
      result = getApi().leaveWaitlist('no-such-course')
    })
    expect(result).toEqual({ ok: false, message: '课程不存在。' })

    act(() => {
      result = getApi().leaveWaitlist(full.id)
    })
    expect(result).toEqual({ ok: true, message: `已退出《${full.name}》候补队列` })
    expect(getApi().waitlistedCourses).toEqual([])

    act(() => {
      result = getApi().leaveWaitlist(full.id)
    })
    expect(result).toEqual({ ok: false, message: '该课程不在候补队列中。' })
  })

  it('补退选阶段关闭新候补，切换与循环轮次并持久化', () => {
    setup()
    let result: CourseActionResult | undefined
    act(() => getApi().setRound('adjust'))
    expect(getApi().round).toBe('adjust')
    expect(window.localStorage.getItem(ROUND_KEY)).toBe('adjust')
    expect(getApi().notice?.text).toContain('已切换至补退选阶段')

    act(() => {
      result = getApi().joinWaitlist(full.id)
    })
    expect(result?.ok).toBe(false)
    expect(result?.message).toBe('补退选阶段不再开放满员课程候补。')

    act(() => getApi().advanceRound())
    expect(getApi().round).toBe('pre')
    expect(getApi().notice?.text).toBe('已重新模拟，回到预选阶段')
    expect(window.localStorage.getItem(ROUND_KEY)).toBe('pre')

    act(() => getApi().advanceRound())
    expect(getApi().round).toBe('main')
    expect(getApi().notice?.text).toContain('已切换至正选阶段')

    act(() => {
      result = getApi().joinWaitlist(full.id)
    })
    expect(result?.ok).toBe(true)

    act(() => getApi().advanceRound())
    expect(getApi().round).toBe('adjust')
  })
})