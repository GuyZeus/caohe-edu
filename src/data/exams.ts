import { courses, type Course } from '@/data/courses'

export interface ExamInfo {
  /** ISO 日期，如 2027-01-05 */
  date: string
  start: string
  end: string
  room: string
  seat: string
}

export interface ScheduledExam {
  course: Course
  exam: ExamInfo
}

export const EXAM_WEEK = {
  start: '2027-01-04',
  end: '2027-01-15',
  label: '2027 年 1 月 4 日 – 1 月 15 日',
  noticeId: 'final-exam-arrangement',
} as const

const EXAM_DAYS = [
  '2027-01-04',
  '2027-01-05',
  '2027-01-06',
  '2027-01-07',
  '2027-01-08',
  '2027-01-11',
  '2027-01-12',
  '2027-01-13',
  '2027-01-14',
  '2027-01-15',
]

const EXAM_TIMES = [
  { start: '09:00', end: '11:00' },
  { start: '14:30', end: '16:30' },
  { start: '10:00', end: '12:00' },
]

/** 预置课程的真实考场安排 */
const PRESET: Record<string, ExamInfo> = {
  'c-pe4': { date: '2027-01-04', start: '09:00', end: '10:30', room: '体育馆 一层考场', seat: '07 号' },
  'c-math3': { date: '2027-01-05', start: '09:00', end: '11:00', room: '明德楼 A301', seat: '18 号' },
  'c-english4': { date: '2027-01-06', start: '14:30', end: '16:30', room: '博文楼 B204', seat: '12 号' },
  'c-hydraulics': { date: '2027-01-07', start: '09:00', end: '11:00', room: '水利楼 201', seat: '09 号' },
  'c-surveying': { date: '2027-01-08', start: '10:00', end: '12:00', room: '水利楼 105', seat: '21 号' },
  'c-hydraulic-structures': { date: '2027-01-11', start: '14:30', end: '16:30', room: '水利楼 305', seat: '16 号' },
  'c-marxism': { date: '2027-01-12', start: '09:00', end: '11:00', room: '明德楼 B102', seat: '27 号' },
  'c-hydrology-stats': { date: '2027-01-13', start: '14:30', end: '16:30', room: '水利楼 208', seat: '05 号' },
  'c-innovation-basics': { date: '2027-01-14', start: '09:00', end: '10:30', room: '经管楼 302', seat: '31 号' },
}

/** 选修课按课程序号生成稳定的演示考场，保证选课后考试安排同步更新 */
export function getExamInfo(course: Course): ExamInfo {
  const preset = PRESET[course.id]
  if (preset) return preset
  const index = Math.max(0, courses.findIndex((item) => item.id === course.id))
  const day = EXAM_DAYS[(index * 3 + 1) % EXAM_DAYS.length]
  const time = EXAM_TIMES[index % EXAM_TIMES.length]
  return {
    date: day,
    start: time.start,
    end: time.end,
    room: course.slots[0]?.location ?? '明德楼 A101',
    seat: `${String(10 + ((index * 7) % 80)).padStart(2, '0')} 号`,
  }
}

/** 当前已选课程的考试安排，按日期与开考时间排序 */
export function buildExamSchedule(selectedCourses: Course[]): ScheduledExam[] {
  return selectedCourses
    .map((course) => ({ course, exam: getExamInfo(course) }))
    .sort((a, b) => `${a.exam.date} ${a.exam.start}`.localeCompare(`${b.exam.date} ${b.exam.start}`))
}

const WEEKDAY_LABELS = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']

export function examDateParts(iso: string): { label: string; weekday: string } {
  const [year, month, day] = iso.split('-').map(Number)
  const date = new Date(Date.UTC(year, month - 1, day))
  return {
    label: `${month} 月 ${day} 日`,
    weekday: WEEKDAY_LABELS[date.getUTCDay()] ?? '',
  }
}