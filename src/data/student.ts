export interface PlanModule {
  name: string
  required: number
  earned: number
  inProgress: number
}

/** 教务系统演示学生（虚构数据，仅用于功能演示） */
export const demoStudent = {
  id: '2024010101',
  /** 演示密码（前端演示用，并非真实鉴权） */
  password: 'caohe1952',
  name: '林知远',
  gender: '男',
  collegeSlug: 'water',
  college: '水利与环境学院',
  major: '水利水电工程',
  className: '水利 2402 班',
  grade: '2024 级',
  enrollment: '2024 年 9 月',
  advisor: '江远帆 教授',
  email: 'linzhiyuan@stu.caohe.edu.cn',
  phone: '138****1952',
  hometown: '河北保定',
  politicalStatus: '共青团员',
  planTotalCredits: 160,
  rank: '14 / 86',
  planModules: [
    { name: '通识教育课程', required: 48, earned: 34.5, inProgress: 8.0 },
    { name: '学科基础课程', required: 42, earned: 30.5, inProgress: 5.0 },
    { name: '专业核心课程', required: 44, earned: 10.5, inProgress: 9.0 },
    { name: '实践教学环节', required: 26, earned: 3.0, inProgress: 2.0 },
  ] as PlanModule[],
}

export type DemoStudent = typeof demoStudent