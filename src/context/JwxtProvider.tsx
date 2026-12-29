import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { courses, MAX_TERM_CREDITS, type Course } from '@/data/courses'
import { demoStudent } from '@/data/student'
import { loadSelectedIds, loadSession, SESSION_KEY, SELECTED_KEY, writeStorage } from '@/lib/jwxtStorage'
import { evaluateCourse } from '@/lib/schedule'
import { JwxtContext, type JwxtContextValue, type NoticeKind, type ToastNotice } from './jwxt-context'

export function JwxtProvider({ children }: { children: ReactNode }) {
  /* 初始值来自带校验的读取：损坏或被篡改的数据会被自愈，不会导致白屏 */
  const [studentId, setStudentId] = useState<string | null>(loadSession)
  const [selectedCourseIds, setSelectedCourseIds] = useState<string[]>(loadSelectedIds)
  const [notice, setNotice] = useState<ToastNotice | null>(null)
  const noticeSeq = useRef(0)

  useEffect(() => {
    writeStorage(SELECTED_KEY, JSON.stringify(selectedCourseIds))
  }, [selectedCourseIds])

  useEffect(() => {
    writeStorage(SESSION_KEY, studentId)
  }, [studentId])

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

  const login = useCallback(
    (id: string, password: string) => {
      if (id.trim() === demoStudent.id && password === demoStudent.password) {
        setStudentId(demoStudent.id)
        pushNotice('success', `欢迎回来，${demoStudent.name}同学`)
        return { ok: true }
      }
      return { ok: false, message: '学号或密码不正确，请检查后重试。' }
    },
    [pushNotice],
  )

  const logout = useCallback(() => {
    setStudentId(null)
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

  const value = useMemo<JwxtContextValue>(
    () => ({
      studentId,
      isAuthenticated: studentId === demoStudent.id,
      selectedCourseIds,
      selectedCourses,
      selectedCredits,
      notice,
      login,
      logout,
      selectCourse,
      dropCourse,
      dismissNotice,
    }),
    [
      dismissNotice,
      dropCourse,
      login,
      logout,
      notice,
      selectCourse,
      selectedCourseIds,
      selectedCourses,
      selectedCredits,
      studentId,
    ],
  )

  return <JwxtContext value={value}>{children}</JwxtContext>
}
