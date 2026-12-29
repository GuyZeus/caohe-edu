import { img } from './images'

export interface GalleryItem {
  src: string
  title: string
  caption: string
  location: string
}

export const gallery: GalleryItem[] = [
  {
    src: img.heroCampus,
    title: '漕河校区全景',
    caption: '漕河蜿蜒环抱校园，河畔图书馆与教学组团隔水相望。',
    location: '漕河校区 · 航拍',
  },
  {
    src: img.library,
    title: '图书馆中庭',
    caption: '落地窗外是四季流转的漕河，窗内是安静生长的时光。',
    location: '漕河校区 · 图书馆',
  },
  {
    src: img.lakesideNight,
    title: '湖畔夜色',
    caption: '蓝色时刻，图书馆的灯火倒映在河面上，栈道上有人慢慢走过。',
    location: '漕河校区 · 滨河栈道',
  },
  {
    src: img.springLake,
    title: '春日湖畔',
    caption: '三月的风一吹，环湖步道就成了樱花与单车的主场。',
    location: '漕河校区 · 环湖步道',
  },
  {
    src: img.avenue,
    title: '银杏大道',
    caption: '金黄的深秋，社团招新的摊位沿着林荫道一字排开。',
    location: '漕河校区 · 学府大道',
  },
  {
    src: img.stadium,
    title: '体育场晚霞',
    caption: '傍晚的跑道与球场，是漕河人一天中最松弛的时刻。',
    location: '漕河校区 · 田径场',
  },
  {
    src: img.campusGate,
    title: '校门晨光',
    caption: '清晨的校门广场，第一缕阳光落在通往教学楼的路上。',
    location: '漕河校区 · 南门',
  },
  {
    src: img.lab,
    title: '工程实验室',
    caption: '水利实验水槽旁，学生们正在调试水下机器人。',
    location: '漕河校区 · 水利实验中心',
  },
]

export interface LifeSection {
  id: string
  title: string
  subtitle: string
  items: Array<{ name: string; desc: string }>
}

export const campusLife: LifeSection[] = [
  {
    id: 'study',
    title: '学在漕河',
    subtitle: 'Study',
    items: [
      { name: '图书馆', desc: '馆藏纸质图书 320 万册，电子资源库 60 余个，阅览座位 4200 个，临河落地窗是学子最爱的“景观座”。' },
      { name: '河畔书房', desc: '24 小时学习空间，设 320 个预约座位、12 间小组研讨室和静音阅读区，深夜也有灯为你亮着。' },
      { name: '智慧教室', desc: '全校 180 间智慧教室支持录播、互动与远程协同，让每一堂课都能被回放和延展。' },
    ],
  },
  {
    id: 'food',
    title: '食在漕河',
    subtitle: 'Dining',
    items: [
      { name: '第一食堂', desc: '三层的“宝藏食堂”，从保定驴肉火烧到川湘小炒，人均 12 元吃到满足。' },
      { name: '第二食堂 · 水韵餐厅', desc: '靠河一侧的餐厅，晚上还有夜宵档口，是自习后的深夜食堂。' },
      { name: '河畔咖啡', desc: '图书馆一层的校园咖啡，一杯拿铁配一本闲书，赶 due 也可以很优雅。' },
    ],
  },
  {
    id: 'live',
    title: '住在漕河',
    subtitle: 'Living',
    items: [
      { name: '学生公寓', desc: '四人间上床下桌，配备空调、独立卫浴与热水，每层设公共自习室与洗衣房。' },
      { name: '书院制社区', desc: '以“漕河、白洋淀、潴龙河、唐河”命名的四个书院社区，导师常驻、活动不断。' },
      { name: '生活服务', desc: '快递驿站、超市、理发店、校医院一应俱全，校园一卡通畅行无阻。' },
    ],
  },
  {
    id: 'sport',
    title: '动在漕河',
    subtitle: 'Sports',
    items: [
      { name: '田径场与体育馆', desc: '标准 400 米塑胶田径场、综合体育馆与 12 片室外球场，全天候对师生开放。' },
      { name: '游泳馆', desc: '恒温标准泳池，开设游泳必修与救生技能课程，是暑天最受欢迎的地方。' },
      { name: '环河步道', desc: '5.2 公里的滨河慢跑道串起图书馆、樱花堤与白鹭洲，晨跑夜跑皆是风景。' },
    ],
  },
]

export interface CalendarEvent {
  date: string
  end?: string
  title: string
  type: 'teaching' | 'exam' | 'holiday' | 'event'
}

/** 2026–2027 学年第一学期校历（演示数据） */
export const schoolCalendar: CalendarEvent[] = [
  { date: '2026-09-05', title: '老生报到注册', type: 'teaching' },
  { date: '2026-09-07', title: '秋季学期正式行课', type: 'teaching' },
  { date: '2026-09-12', title: '2026 级新生报到 · 开学典礼', type: 'event' },
  { date: '2026-10-01', end: '2026-10-07', title: '国庆节假期', type: 'holiday' },
  { date: '2026-11-26', title: '2027 届毕业生秋季双选会', type: 'event' },
  { date: '2026-12-15', title: '2026–2027-2 学期选课预选开始', type: 'teaching' },
  { date: '2026-12-22', title: '期末考试安排公布', type: 'teaching' },
  { date: '2027-01-01', title: '元旦假期', type: 'holiday' },
  { date: '2027-01-04', end: '2027-01-15', title: '期末考试周', type: 'exam' },
  { date: '2027-01-18', title: '寒假开始', type: 'holiday' },
  { date: '2027-02-27', title: '下学期学生报到', type: 'teaching' },
]

export const calendarTypeLabel: Record<CalendarEvent['type'], string> = {
  teaching: '教学',
  exam: '考试',
  holiday: '假期',
  event: '活动',
}