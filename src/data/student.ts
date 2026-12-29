export interface PlanCourseItem {
  name: string
  credits: number
}

export interface PlanModule {
  name: string
  required: number
  earned: number
  inProgress: number
  /** 培养方案课程清单（节选，用于明细展开） */
  courses: PlanCourseItem[]
}

export interface DemoStudent {
  id: string
  /** 演示密码（前端演示用，并非真实鉴权） */
  password: string
  name: string
  gender: string
  collegeSlug: string
  college: string
  major: string
  className: string
  grade: string
  enrollment: string
  advisor: string
  email: string
  phone: string
  hometown: string
  politicalStatus: string
  planTotalCredits: number
  rank: string
  /** 该账号首次进入教务系统时的默认已选课程 */
  initialSelectedCourseIds: string[]
  planModules: PlanModule[]
}

export const DEFAULT_STUDENT_ID = '2024010101'

/** 教务系统演示学生（虚构数据，仅用于功能演示） */
export const demoStudents: DemoStudent[] = [
  {
    id: '2024010101',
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
    initialSelectedCourseIds: [
      'c-math3',
      'c-english4',
      'c-hydraulics',
      'c-surveying',
      'c-hydraulic-structures',
      'c-pe4',
      'c-marxism',
      'c-hydrology-stats',
      'c-innovation-basics',
    ],
    planModules: [
      {
        name: '通识教育课程',
        required: 48,
        earned: 34.5,
        inProgress: 8.0,
        courses: [
          { name: '大学英语（一）', credits: 2 },
          { name: '大学英语（二）', credits: 2 },
          { name: '大学英语（三）', credits: 2 },
          { name: '大学英语（四）', credits: 2 },
          { name: '思想道德与法治', credits: 3 },
          { name: '马克思主义基本原理', credits: 3 },
          { name: '大学体育（一）', credits: 1 },
          { name: '大学体育（四）', credits: 1 },
          { name: '大学生心理健康', credits: 1 },
          { name: '军事理论', credits: 2 },
        ],
      },
      {
        name: '学科基础课程',
        required: 42,
        earned: 30.5,
        inProgress: 5.0,
        courses: [
          { name: '高等数学（一）', credits: 5 },
          { name: '高等数学（二）', credits: 5 },
          { name: '高等数学（三）', credits: 5 },
          { name: '线性代数', credits: 2.5 },
          { name: '大学物理（一）', credits: 3.5 },
          { name: '大学物理（二）', credits: 3 },
          { name: '理论力学', credits: 3 },
          { name: '工程制图', credits: 2 },
          { name: '工程材料', credits: 2 },
          { name: '材料力学', credits: 3 },
        ],
      },
      {
        name: '专业核心课程',
        required: 44,
        earned: 10.5,
        inProgress: 9.0,
        courses: [
          { name: '水力学', credits: 3.5 },
          { name: '水工建筑物', credits: 3 },
          { name: '工程测量', credits: 2.5 },
          { name: '水文统计学', credits: 2.5 },
          { name: '工程流体力学', credits: 3 },
          { name: '水文学原理', credits: 3 },
          { name: '工程水文学', credits: 3 },
          { name: '水电站', credits: 3 },
          { name: '水资源规划与管理', credits: 2.5 },
        ],
      },
      {
        name: '实践教学环节',
        required: 26,
        earned: 3.0,
        inProgress: 2.0,
        courses: [
          { name: '测量实习', credits: 1 },
          { name: '工程测量', credits: 2.5 },
          { name: '创新创业基础', credits: 1.5 },
          { name: '生产实习', credits: 4 },
          { name: '毕业设计（论文）', credits: 8 },
        ],
      },
    ],
  },
  {
    id: '2025010201',
    password: 'caohe1952',
    name: '苏晚晴',
    gender: '女',
    collegeSlug: 'humanities',
    college: '文学院',
    major: '汉语言文学',
    className: '汉语言 2501 班',
    grade: '2025 级',
    enrollment: '2025 年 9 月',
    advisor: '沈书言 教授',
    email: 'suwanqing@stu.caohe.edu.cn',
    phone: '139****2025',
    hometown: '河北石家庄',
    politicalStatus: '共青团员',
    planTotalCredits: 155,
    rank: '7 / 92',
    initialSelectedCourseIds: [
      'c-english4',
      'c-marxism',
      'c-innovation-basics',
      'c-water-literature',
      'c-photography',
      'c-japanese',
      'c-contract-law',
      'c-architecture',
      'c-bigdata',
      'c-swimming',
    ],
    planModules: [
      {
        name: '通识教育课程',
        required: 45,
        earned: 22.0,
        inProgress: 11.5,
        courses: [
          { name: '大学英语（一）', credits: 2 },
          { name: '大学英语（二）', credits: 2 },
          { name: '大学英语（三）', credits: 2 },
          { name: '大学英语（四）', credits: 2 },
          { name: '思想道德与法治', credits: 3 },
          { name: '马克思主义基本原理', credits: 3 },
          { name: '大学体育（一）', credits: 1 },
          { name: '大学体育（二）', credits: 1 },
          { name: '大学体育（四）', credits: 1 },
          { name: '计算机基础', credits: 2 },
        ],
      },
      {
        name: '学科基础课程',
        required: 36,
        earned: 14.0,
        inProgress: 5.5,
        courses: [
          { name: '现代汉语（一）', credits: 3 },
          { name: '现代汉语（二）', credits: 3 },
          { name: '文学概论', credits: 3 },
          { name: '古代汉语', credits: 3 },
          { name: '语言学概论', credits: 2.5 },
          { name: '写作基础', credits: 2 },
        ],
      },
      {
        name: '专业核心课程',
        required: 50,
        earned: 6.0,
        inProgress: 6.0,
        courses: [
          { name: '中国古代文学（一）', credits: 3 },
          { name: '中国古代文学（二）', credits: 3 },
          { name: '中国现代文学', credits: 3 },
          { name: '中国当代文学', credits: 3 },
          { name: '外国文学', credits: 3 },
          { name: '水文化与中国文学', credits: 1.5 },
          { name: '创新创业基础', credits: 1.5 },
        ],
      },
      {
        name: '实践教学环节',
        required: 24,
        earned: 2.0,
        inProgress: 3.0,
        courses: [
          { name: '写作基础', credits: 2 },
          { name: '军事理论', credits: 2 },
          { name: '劳动教育', credits: 1 },
          { name: '摄影基础', credits: 1.5 },
          { name: '毕业实习', credits: 6 },
        ],
      },
    ],
  },
  {
    id: '2024010301',
    password: 'caohe1952',
    name: '陆行舟',
    gender: '男',
    collegeSlug: 'computing',
    college: '计算机与人工智能学院',
    major: '计算机科学与技术',
    className: '计算机 2403 班',
    grade: '2024 级',
    enrollment: '2024 年 9 月',
    advisor: '程亦舟 教授',
    email: 'luxingzhou@stu.caohe.edu.cn',
    phone: '137****2024',
    hometown: '浙江杭州',
    politicalStatus: '共青团员',
    planTotalCredits: 165,
    rank: '5 / 118',
    initialSelectedCourseIds: [
      'c-math3',
      'c-english4',
      'c-marxism',
      'c-innovation-basics',
      'c-ai-intro',
      'c-ml',
      'c-bigdata',
      'c-architecture',
      'c-contract-law',
      'c-swimming',
    ],
    planModules: [
      {
        name: '通识教育课程',
        required: 50,
        earned: 32.0,
        inProgress: 8.5,
        courses: [
          { name: '大学英语（一）', credits: 2 },
          { name: '大学英语（二）', credits: 2 },
          { name: '大学英语（三）', credits: 2 },
          { name: '大学英语（四）', credits: 2 },
          { name: '高等数学（一）', credits: 5 },
          { name: '高等数学（二）', credits: 5 },
          { name: '大学体育（一）', credits: 1 },
          { name: '大学体育（二）', credits: 1 },
          { name: '大学体育（四）', credits: 1 },
          { name: '马克思主义基本原理', credits: 3 },
        ],
      },
      {
        name: '学科基础课程',
        required: 45,
        earned: 29.0,
        inProgress: 7.0,
        courses: [
          { name: '离散数学', credits: 3.5 },
          { name: '程序设计基础', credits: 4 },
          { name: '数据结构', credits: 4 },
          { name: '计算机组成原理', credits: 4 },
          { name: '概率论与数理统计', credits: 3 },
          { name: '线性代数', credits: 2.5 },
          { name: '大学物理（一）', credits: 3.5 },
          { name: '高等数学（三）', credits: 5 },
        ],
      },
      {
        name: '专业核心课程',
        required: 48,
        earned: 12.0,
        inProgress: 9.5,
        courses: [
          { name: '操作系统', credits: 4 },
          { name: '计算机网络', credits: 3.5 },
          { name: '数据库系统原理', credits: 3.5 },
          { name: '算法设计与分析', credits: 4 },
          { name: '软件工程', credits: 3 },
          { name: '机器学习基础', credits: 2 },
          { name: '人工智能导论', credits: 2 },
          { name: '编译原理', credits: 3 },
        ],
      },
      {
        name: '实践教学环节',
        required: 22,
        earned: 3.0,
        inProgress: 2.0,
        courses: [
          { name: '程序设计综合实践', credits: 2 },
          { name: '数据库课程设计', credits: 2 },
          { name: '创新创业基础', credits: 1.5 },
          { name: '机器学习基础', credits: 2 },
          { name: '毕业实习', credits: 6 },
        ],
      },
    ],
  },
]

/** 默认演示学生（保留原导出以兼容既有页面与测试） */
export const demoStudent = demoStudents[0]

export function getStudent(id: string | null | undefined): DemoStudent | undefined {
  return demoStudents.find((student) => student.id === id)
}