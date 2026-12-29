import type { CourseCategory } from './courses'

export interface GradeRecord {
  termId: string
  course: string
  category: CourseCategory
  credit: number
  score: number
}

/** 历史成绩（演示数据），覆盖 2024–2025 至 2025–2026 共四个学期 */
export const gradeRecords: GradeRecord[] = [
  /* 2024–2025-1 */
  { termId: '2024-2025-1', course: '高等数学（一）', category: '必修', credit: 5, score: 86 },
  { termId: '2024-2025-1', course: '大学英语（一）', category: '必修', credit: 2, score: 84 },
  { termId: '2024-2025-1', course: '思想道德与法治', category: '必修', credit: 3, score: 82 },
  { termId: '2024-2025-1', course: '计算机基础', category: '必修', credit: 2, score: 92 },
  { termId: '2024-2025-1', course: '工程化学', category: '必修', credit: 2, score: 80 },
  { termId: '2024-2025-1', course: '专业导论与职业生涯规划', category: '必修', credit: 1, score: 90 },
  { termId: '2024-2025-1', course: '大学体育（一）', category: '体育', credit: 1, score: 85 },

  /* 2024–2025-2 */
  { termId: '2024-2025-2', course: '高等数学（二）', category: '必修', credit: 5, score: 88 },
  { termId: '2024-2025-2', course: '大学英语（二）', category: '必修', credit: 2, score: 86 },
  { termId: '2024-2025-2', course: '大学物理（一）', category: '必修', credit: 3.5, score: 77 },
  { termId: '2024-2025-2', course: '线性代数', category: '必修', credit: 2.5, score: 89 },
  { termId: '2024-2025-2', course: '工程制图', category: '必修', credit: 2, score: 81 },
  { termId: '2024-2025-2', course: 'C 语言程序设计', category: '必修', credit: 2.5, score: 95 },
  { termId: '2024-2025-2', course: '大学体育（二）', category: '体育', credit: 1, score: 87 },
  { termId: '2024-2025-2', course: '军事理论', category: '必修', credit: 2, score: 88 },
  { termId: '2024-2025-2', course: '劳动教育', category: '必修', credit: 1, score: 94 },

  /* 2025–2026-1 */
  { termId: '2025-2026-1', course: '概率论与数理统计', category: '必修', credit: 3, score: 91 },
  { termId: '2025-2026-1', course: '大学物理（二）', category: '必修', credit: 3, score: 79 },
  { termId: '2025-2026-1', course: '理论力学', category: '必修', credit: 3, score: 83 },
  { termId: '2025-2026-1', course: '工程流体力学', category: '必修', credit: 3, score: 92 },
  { termId: '2025-2026-1', course: '大学英语（三）', category: '必修', credit: 2, score: 88 },
  { termId: '2025-2026-1', course: '水文学原理', category: '必修', credit: 3, score: 93 },
  { termId: '2025-2026-1', course: '大学体育（三）', category: '体育', credit: 1, score: 87 },
  { termId: '2025-2026-1', course: '大学生心理健康', category: '通识', credit: 1, score: 90 },
  { termId: '2025-2026-1', course: '工程材料', category: '必修', credit: 2, score: 82 },

  /* 2025–2026-2 */
  { termId: '2025-2026-2', course: '材料力学', category: '必修', credit: 3, score: 86 },
  { termId: '2025-2026-2', course: '结构力学', category: '必修', credit: 3.5, score: 82 },
  { termId: '2025-2026-2', course: '土力学', category: '必修', credit: 2.5, score: 78 },
  { termId: '2025-2026-2', course: '工程水文学', category: '必修', credit: 3, score: 91 },
  { termId: '2025-2026-2', course: '水文地质基础', category: '必修', credit: 2, score: 87 },
  { termId: '2025-2026-2', course: '测量实习', category: '必修', credit: 1, score: 92 },
  { termId: '2025-2026-2', course: '中国近现代史纲要', category: '必修', credit: 3, score: 84 },
  { termId: '2025-2026-2', course: '工程经济学', category: '限选', credit: 2, score: 85 },
]

/** 文学院 2025 级学生苏晚晴的历史成绩（2025–2026 学年） */
const humanitiesGradeRecords: GradeRecord[] = [
  { termId: '2025-2026-1', course: '大学英语（一）', category: '必修', credit: 2, score: 90 },
  { termId: '2025-2026-1', course: '现代汉语（一）', category: '必修', credit: 3, score: 93 },
  { termId: '2025-2026-1', course: '中国古代文学（一）', category: '必修', credit: 3, score: 91 },
  { termId: '2025-2026-1', course: '中国现代文学', category: '必修', credit: 3, score: 88 },
  { termId: '2025-2026-1', course: '写作基础', category: '必修', credit: 2, score: 92 },
  { termId: '2025-2026-1', course: '思想道德与法治', category: '必修', credit: 3, score: 86 },
  { termId: '2025-2026-1', course: '大学体育（一）', category: '体育', credit: 1, score: 89 },
  { termId: '2025-2026-1', course: '计算机基础', category: '通识', credit: 2, score: 87 },

  { termId: '2025-2026-2', course: '大学英语（二）', category: '必修', credit: 2, score: 92 },
  { termId: '2025-2026-2', course: '现代汉语（二）', category: '必修', credit: 3, score: 94 },
  { termId: '2025-2026-2', course: '中国古代文学（二）', category: '必修', credit: 3, score: 90 },
  { termId: '2025-2026-2', course: '文学概论', category: '必修', credit: 3, score: 89 },
  { termId: '2025-2026-2', course: '中国近现代史纲要', category: '必修', credit: 3, score: 87 },
  { termId: '2025-2026-2', course: '大学体育（二）', category: '体育', credit: 1, score: 91 },
  { termId: '2025-2026-2', course: '军事理论', category: '必修', credit: 2, score: 90 },
  { termId: '2025-2026-2', course: '大学生心理健康', category: '通识', credit: 1, score: 93 },
]

/** 计算机与人工智能学院 2024 级学生陆行舟的历史成绩 */
const computingGradeRecords: GradeRecord[] = [
  { termId: '2024-2025-1', course: '高等数学（一）', category: '必修', credit: 5, score: 95 },
  { termId: '2024-2025-1', course: '大学英语（一）', category: '必修', credit: 2, score: 88 },
  { termId: '2024-2025-1', course: '程序设计基础', category: '必修', credit: 4, score: 96 },
  { termId: '2024-2025-1', course: '离散数学', category: '必修', credit: 3.5, score: 91 },
  { termId: '2024-2025-1', course: '计算机导论', category: '必修', credit: 2, score: 94 },
  { termId: '2024-2025-1', course: '大学体育（一）', category: '体育', credit: 1, score: 86 },
  { termId: '2024-2025-1', course: '思想道德与法治', category: '必修', credit: 3, score: 85 },
  { termId: '2024-2025-1', course: '军事理论', category: '必修', credit: 2, score: 90 },

  { termId: '2024-2025-2', course: '高等数学（二）', category: '必修', credit: 5, score: 92 },
  { termId: '2024-2025-2', course: '线性代数', category: '必修', credit: 2.5, score: 93 },
  { termId: '2024-2025-2', course: '大学英语（二）', category: '必修', credit: 2, score: 89 },
  { termId: '2024-2025-2', course: '数据结构', category: '必修', credit: 4, score: 95 },
  { termId: '2024-2025-2', course: '数字逻辑', category: '必修', credit: 3, score: 88 },
  { termId: '2024-2025-2', course: '大学体育（二）', category: '体育', credit: 1, score: 87 },
  { termId: '2024-2025-2', course: '劳动教育', category: '必修', credit: 1, score: 92 },
  { termId: '2024-2025-2', course: '中国近现代史纲要', category: '必修', credit: 3, score: 84 },

  { termId: '2025-2026-1', course: '概率论与数理统计', category: '必修', credit: 3, score: 90 },
  { termId: '2025-2026-1', course: '大学物理（一）', category: '必修', credit: 3.5, score: 84 },
  { termId: '2025-2026-1', course: '计算机组成原理', category: '必修', credit: 4, score: 89 },
  { termId: '2025-2026-1', course: '操作系统', category: '必修', credit: 4, score: 92 },
  { termId: '2025-2026-1', course: '大学英语（三）', category: '必修', credit: 2, score: 86 },
  { termId: '2025-2026-1', course: '大学体育（三）', category: '体育', credit: 1, score: 85 },
  { termId: '2025-2026-1', course: '大学生心理健康', category: '通识', credit: 1, score: 90 },
  { termId: '2025-2026-1', course: '面向对象程序设计', category: '必修', credit: 3, score: 94 },

  { termId: '2025-2026-2', course: '算法设计与分析', category: '必修', credit: 4, score: 93 },
  { termId: '2025-2026-2', course: '数据库系统原理', category: '必修', credit: 3.5, score: 91 },
  { termId: '2025-2026-2', course: '计算机网络', category: '必修', credit: 3.5, score: 88 },
  { termId: '2025-2026-2', course: '软件工程', category: '必修', credit: 3, score: 90 },
  { termId: '2025-2026-2', course: '计算机视觉基础', category: '限选', credit: 2, score: 94 },
  { termId: '2025-2026-2', course: '计算机图形学', category: '限选', credit: 2, score: 89 },
  { termId: '2025-2026-2', course: '大学体育（三）', category: '体育', credit: 1, score: 86 },
]

export const gradeRecordsByStudent: Record<string, GradeRecord[]> = {
  '2024010101': gradeRecords,
  '2025010201': humanitiesGradeRecords,
  '2024010301': computingGradeRecords,
}

/** 按学号读取成绩；未知学号回退到默认演示学生成绩 */
export function getGradeRecords(studentId: string | null | undefined): GradeRecord[] {
  return (studentId && gradeRecordsByStudent[studentId]) || gradeRecords
}

/** 成绩等级说明（与 lib/gpa.ts 的绩点映射保持一致） */
export const gpaRules: Array<{ range: string; point: string; level: string }> = [
  { range: '90–100', point: '4.0', level: '优秀' },
  { range: '85–89', point: '3.7', level: '优秀' },
  { range: '82–84', point: '3.3', level: '良好' },
  { range: '78–81', point: '3.0', level: '良好' },
  { range: '75–77', point: '2.7', level: '中等' },
  { range: '72–74', point: '2.3', level: '中等' },
  { range: '68–71', point: '2.0', level: '中等' },
  { range: '64–67', point: '1.5', level: '及格' },
  { range: '60–63', point: '1.0', level: '及格' },
  { range: '60 以下', point: '0', level: '不及格' },
]