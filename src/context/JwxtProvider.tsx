import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { courses, MAX_TERM_CREDITS, type Course } from '@/data/courses'
import { DEFAULT_STUDENT_ID, demoStudent, getStudent } from '@/data/student'
import {
  ROUND_META,
  nextRound,
  waitlistRank,
  type EnrollmentRound,
} from '@/lib/enrollment'
import {
  loadRound,
  loadSelectedIds,
  loadSession,
  loadWaitlist,
  writeRound,
  writeSelectedIds,
  writeSession,
  writeWaitlist,
} from '@/lib/jwxtStorage'
import { evaluateCourse } from '@/lib/schedule'
import { JwxtContext, type JwxtContextValue, type NoticeKind, type ToastNotice } from './jwxt-context'

export function JwxtProvider({ children }: { children: ReactNode }) {
  /* 初始值来自带校验的读取：损坏或被篡改的数据会被自愈，不会导致白屏 */
  const [studentId, setStudentId] = useState<string | null>(loadSession)
  const [selectedCourseIds, setSelectedCourseIds] = useState<string[]>(() =>
    loadSelectedIds(loadSession() ?? DEFAULT_STUDENT_ID),
  )
  const [waitlistedIds, setWaitlistedIds] = useState<string[]>(() =>
    loadWaitlist(loadSession() ?? DEFAULT_STUDENT_ID),
  )
  const [round, setRoundState] = useState<EnrollmentRound>(loadRound)
  const [notice, setNotice] = useState<ToastNotice | null>(null)
  const noticeSeq = useRef(0)

  const activeStudentId = studentId ?? DEFAULT_STUDENT_ID
  const student = getStudent(studentId) ?? demoStudent

  useEffect(() => {
    writeSelectedIds(activeStudentId, selectedCourseIds)
  }, [activeStudentId, selectedCourseIds])

  useEffect(() => {
    writeWaitlist(activeStudentId, waitlistedIds)
  }, [activeStudentId, waitlistedIds])

  useEffect(() => {
    writeSession(studentId)
  }, [studentId])

  useEffect(() => {
    writeRound(round)
  }, [round])

  const pushNotice = useCallback((kind: NoticeKind, text: string) => {
    noticeSeq.current += 1
    setNotice({ id: noticeSeq.current, kind, text })
  }, [])

  const dismissNotice = useCallback(() => setNotice(null), [])

  const selectedCourses = useMemo(
    () =>
      selectedCourseIds
        .map((id) => courses.find((c) => c.id === id))
        .filter((c): c is Course => Boolean(c)),
    [selectedCourseIds],
  )

  const selectedCredits = useMemo(
    () => selectedCourses.reduce((sum, c) => sum + c.credits, 0),
    [selectedCourses],
  )

  const waitlistedCourses = useMemo(
    () =>
      waitlistedIds
        .map((id) => courses.find((c) => c.id === id))
        .filter((c): c is Course => Boolean(c))
        .map((course) => ({ course, rank: waitlistRank(course) })),
    [waitlistedIds],
  )

  const login = useCallback(
    (id: string, password: string) => {
      const target = getStudent(id.trim())
      if (target && password === target.password) {
        setStudentId(target.id)
        setSelectedCourseIds(loadSelectedIds(target.id))
        setWaitlistedIds(loadWaitlist(target.id))
        pushNotice('success', `欢迎回来，${target.name}同学`)
        return { ok: true }
      }
      return { ok: false, message: '学号或密码不正确，请检查后重试。' }
    },
    [pushNotice],
  )

  const logout = useCallback(() => {
    setStudentId(null)
    setSelectedCourseIds(loadSelectedIds(DEFAULT_STUDENT_ID))
    setWaitlistedIds(loadWaitlist(DEFAULT_STUDENT_ID))
    setNotice(null)
  }, [])

  const selectCourse = useCallback(
    (courseId: string) => {
      const course = courses.find((c) => c.id === courseId)
      if (!course) return { ok: false, message: '课程不存在或已停开。' }
      const evaluation = evaluateCourse(course, selectedCourses, MAX_TERM_CREDITS)
      if (evaluation.status !== 'available') {
        pushNotice('error', `无法选课：${evaluation.note}`)
        return { ok: false, message: evaluation.note }
      }
      setSelectedCourseIds((prev) => (prev.includes(courseId) ? prev : [...prev, courseId]))
      setWaitlistedIds((prev) => prev.filter((id) => id !== courseId))
      const text = `已选上《${course.name}》（${course.credits} 学分）`
      pushNotice('success', text)
      return { ok: true, message: text }
    },
    [pushNotice, selectedCourses],
  )

  const dropCourse = useCallback(
    (courseId: string) => {
      const course = courses.find((c) => c.id === courseId)
      if (!course) return { ok: false, message: '课程不存在。' }
      if (course.category === '必修') {
        const text = `《${course.name}》为必修课程，不可退选。`
        pushNotice('error', text)
        return { ok: false, message: text }
      }
      if (!selectedCourseIds.includes(courseId)) {
        return { ok: false, message: '该课程不在已选清单中。' }
      }
      setSelectedCourseIds((prev) => prev.filter((id) => id !== courseId))
      const text = `已退选《${course.name}》`
      pushNotice('info', text)
      return { ok: true, message: text }
    },
    [pushNotice, selectedCourseIds],
  )

  const joinWaitlist = useCallback(
    (courseId: string) => {
      const course = courses.find((c) => c.id === courseId)
      if (!course) return { ok: false, message: '课程不存在或已停开。' }
      if (selectedCourseIds.includes(courseId)) {
        return { ok: false, message: '已加入本学期选课清单，无需候补。' }
      }
      if (waitlistedIds.includes(courseId)) {
        return { ok: false, message: `已在《${course.name}》候补队列中（第 ${waitlistRank(course)} 位）。` }
      }
      if (!ROUND_META[round].waitlistOpen) {
        const text = `${ROUND_META[round].label}不再开放满员课程候补。`
        pushNotice('error', text)
        return { ok: false, message: text }
      }
      if (course.enrolled < course.capacity) {
        return { ok: false, message: '课程尚有余量，可直接选课。' }
      }
      setWaitlistedIds((prev) => (prev.includes(courseId) ? prev : [...prev, courseId]))
      const text = `已加入《${course.name}》候补队列，当前顺位第 ${waitlistRank(course)} 位`
      pushNotice('info', text)
      return { ok: true, message: text }
    },
    [pushNotice, round, selectedCourseIds, waitlistedIds],
  )

  const leaveWaitlist = useCallback(
    (courseId: string) => {
      const course = courses.find((c) => c.id === courseId)
      if (!course) return { ok: false, message: '课程不存在。' }
      if (!waitlistedIds.includes(courseId)) {
        return { ok: false, message: '该课程不在候补队列中。' }
      }
      setWaitlistedIds((prev) => prev.filter((id) => id !== courseId))
      const text = `已退出《${course.name}》候补队列`
      pushNotice('info', text)
      return { ok: true, message: text }
    },
    [pushNotice, waitlistedIds],
  )

  const setRound = useCallback(
    (next: EnrollmentRound) => {
      setRoundState(next)
      pushNotice('info', `已切换至${ROUND_META[next].label}（${ROUND_META[next].window}）`)
    },
    [pushNotice],
  )

  const advanceRound = useCallback(() => {
    const next = nextRound(round)
    setRoundState(next)
    const wrapped = round === 'adjust'
    pushNotice(
      'info',
      wrapped
        ? '已重新模拟，回到预选阶段'
        : `已切换至${ROUND_META[next].label}（${ROUND_META[next].window}）`,
    )
  }, [pushNotice, round])

  const value = useMemo<JwxtContextValue>(
    () => ({
      studentId,
      student,
      isAuthenticated: studentId !== null,
      selectedCourseIds,
      selectedCourses,
      selectedCredits,
      waitlistedCourses,
      round,
      notice,
      login,
      logout,
      selectCourse,
      dropCourse,
      joinWaitlist,
      leaveWaitlist,
      setRound,
      advanceRound,
      dismissNotice,
    }),
    [
      advanceRound,
      dismissNotice,
      dropCourse,
      joinWaitlist,
      leaveWaitlist,
      login,
      logout,
      notice,
      round,
      selectCourse,
      selectedCourseIds,
      selectedCourses,
      selectedCredits,
      setRound,
      student,
      studentId,
      waitlistedCourses,
    ],
  )

  return <JwxtContext value={value}>{children}</JwxtContext>
}