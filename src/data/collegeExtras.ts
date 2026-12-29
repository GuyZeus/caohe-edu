export interface FacultyMember {
  name: string
  title: string
  field: string
  achievement: string
}

export interface ResearchAchievement {
  title: string
  level: string
  desc: string
}

export interface CollegeExtra {
  /** 学院毕业生的主要就业方向（用于专业卡片展开） */
  careers: string[]
  facultyMembers: FacultyMember[]
  research: ResearchAchievement[]
}

const collegeExtras: Record<string, CollegeExtra> = {
  water: {
    careers: ['水利水电设计院与工程局', '流域管理机构与水务局', '生态修复与环境咨询公司', '攻读水利、环境类研究生'],
    facultyMembers: [
      { name: '江远帆 教授', title: '院长 · 博士生导师', field: '流域水文模拟与水资源配置', achievement: '主持国家自然科学基金重点项目 2 项，成果应用于漕河流域水库群联合调度。' },
      { name: '苏沐阳 教授', title: '副院长 · 博士生导师', field: '水工结构安全与智慧运维', achievement: '获河北省科技进步一等奖，主编省级规划教材《水工建筑物安全监测》。' },
      { name: '顾清漪 副教授', title: '硕士生导师', field: '白洋淀湿地生态修复', achievement: '带领团队完成 12 处退耕还湿示范工程的水质与生物多样性评估。' },
    ],
    research: [
      { title: '白洋淀流域水生态修复重点实验室', level: '省级重点实验室', desc: '围绕湿地水质改善、沉水植物恢复与生态需水量核算开展长期定位观测。' },
      { title: '变化环境下漕河流域水资源配置研究', level: '国家自然科学基金', desc: '构建多水源协同调配模型，为区域水资源刚性约束制度提供决策支撑。' },
    ],
  },
  computing: {
    careers: ['互联网与软件企业', '人工智能与大数据研发', '网络与信息安全', '攻读计算机类研究生'],
    facultyMembers: [
      { name: '程亦舟 教授', title: '院长 · 博士生导师', field: '机器学习与水下机器人', achievement: '指导“漕河 1 号”团队获全国水下机器人竞赛一等奖，发表 CCF-A 类论文 20 余篇。' },
      { name: '顾星野 副教授', title: '副院长 · 硕士生导师', field: '数据挖掘与知识图谱', achievement: '主持省级教改项目，建设《大数据分析导论》省级一流本科课程。' },
      { name: '林予安 讲师', title: '实验中心主任', field: '网络空间安全与系统运维', achievement: '负责学院信息安全攻防实验室建设，指导学生获全国大学生信息安全竞赛奖项。' },
    ],
    research: [
      { title: '水下智能感知与自主巡检平台', level: '校级重点科研平台', desc: '面向浑浊水体目标识别、结构裂缝检测与水下机器人自主返航开展工程化研究。' },
      { title: '面向流域治理的知识图谱构建方法', level: '省自然科学基金', desc: '融合水文监测、遥感影像与政务文本，支撑流域综合治理的智能问答与决策分析。' },
    ],
  },
  mechanical: {
    careers: ['装备制造与工程机械企业', '新能源与动力系统研发', '机器人与智能制造', '攻读机械、能源类研究生'],
    facultyMembers: [
      { name: '霍重山 教授', title: '院长 · 博士生导师', field: '智能装备与精密制造', achievement: '主持国家科技重大专项子课题，研发的水工闸门巡检机器人已投入示范应用。' },
      { name: '唐知夏 副教授', title: '硕士生导师', field: '新能源动力系统与热管理', achievement: '获河北省自然科学二等奖，发表能源转换方向高水平论文 18 篇。' },
      { name: '裴景明 高级工程师', title: '实践教学中心主任', field: '机器人工程与产线集成', achievement: '指导学生连续三年获全国大学生机械创新设计大赛一等奖。' },
    ],
    research: [
      { title: '水利装备智能制造联合工程中心', level: '省级工程研究中心', desc: '围绕水工金属结构激光再制造、智能检测与数字孪生产线开展产学研合作。' },
      { title: '高效储能与动力电池热管理技术', level: '省重点研发计划', desc: '开发多物理场耦合仿真平台，提升储能模组在极端工况下的安全性与寿命。' },
    ],
  },
  life: {
    careers: ['生物医药与检测机构', '生态保护与湿地管理', '食品与生物工程企业', '攻读生命科学类研究生'],
    facultyMembers: [
      { name: '叶知秋 教授', title: '院长 · 博士生导师', field: '环境微生物与污染修复', achievement: '发现 3 株高效降解菌株，相关成果获河北省自然科学二等奖。' },
      { name: '温以宁 副教授', title: '硕士生导师', field: '湿地生物多样性与保护', achievement: '长期参与白洋淀鸟类与底栖动物监测，主编区域生物多样性调查报告。' },
      { name: '许观澜 讲师', title: '实验教学中心副主任', field: '食品生物技术与安全检测', achievement: '负责分子生物学与食品分析实验课程，获校级教学创新大赛一等奖。' },
    ],
    research: [
      { title: '白洋淀湿地生物多样性观测站', level: '省级野外科学观测站', desc: '对湿地鸟类、鱼类与水生植被开展连续十年监测，服务区域生态保护决策。' },
      { title: '微生物—植物联合修复污染水体技术', level: '省自然科学基金', desc: '筛选耐盐碱功能菌群并构建浮岛修复系统，在 6 处示范水体完成中试。' },
    ],
  },
  humanities: {
    careers: ['新闻媒体与出版机构', '中小学与高校教育', '党政机关与企事业单位文秘', '攻读中文、新闻、历史类研究生'],
    facultyMembers: [
      { name: '沈书言 教授', title: '院长 · 硕士生导师', field: '中国现当代文学与文学地理', achievement: '出版专著 3 部，主持国家社科基金项目《漕河流域文学地理研究》。' },
      { name: '顾念慈 副教授', title: '副院长', field: '新闻传播与媒介文化', achievement: '获省级教学成果二等奖，指导学生获全国大学生新闻评论大赛特等奖。' },
      { name: '陆清和 讲师', title: '中文系主任', field: '古代汉语与文献整理', achievement: '主持整理地方水利碑刻文献，开设《水文化与中国文学》通识课程。' },
    ],
    research: [
      { title: '漕河流域文学地理与水利文献整理', level: '国家社科基金项目', desc: '系统梳理漕河流域历代诗文与水利碑刻，建设开放共享的地方文献数据库。' },
      { title: '新媒体环境下的地方文化传播研究', level: '省社科基金项目', desc: '聚焦短视频与社交平台中的城市形象建构，形成系列咨政报告。' },
    ],
  },
  business: {
    careers: ['银行与金融机构', '会计师事务所与咨询公司', '国有企业与跨国贸易企业', '攻读经济、管理类研究生'],
    facultyMembers: [
      { name: '秦知远 教授', title: '院长 · 硕士生导师', field: '区域经济与水资源经济学', achievement: '主持完成省发改委委托课题 5 项，提出流域生态补偿机制建议被采纳。' },
      { name: '宋清嘉 副教授', title: '副院长', field: '公司金融与风险管理', achievement: '获河北省社科优秀成果三等奖，主讲《金融学》省级精品课程。' },
      { name: '程书瑶 讲师', title: '会计系主任', field: '管理会计与审计实务', achievement: '持有注册会计师资格，指导学生获全国大学生会计信息化大赛一等奖。' },
    ],
    research: [
      { title: '流域生态产品价值实现机制研究', level: '省社科基金重点项目', desc: '核算白洋淀—漕河流域生态产品价值，探索水权交易与生态补偿的可行路径。' },
      { title: '中小企业数字化转型与融资约束', level: '省软科学研究计划', desc: '基于河北制造业企业调研数据，评估数字化投入对融资效率的影响。' },
    ],
  },
  law: {
    careers: ['律师事务所与仲裁机构', '司法机关与政府部门', '企业法务与知识产权管理', '攻读法学、社会工作类研究生'],
    facultyMembers: [
      { name: '温如玉 教授', title: '院长 · 硕士生导师', field: '民商法与合同法', achievement: '主持国家社科基金项目 1 项，担任河北省法学会民法学研究会副会长。' },
      { name: '谢知微 副教授', title: '副院长', field: '知识产权法与科技治理', achievement: '发表核心期刊论文 16 篇，参与多项地方科技创新立法论证。' },
      { name: '林安和 讲师', title: '社会工作系主任', field: '社区治理与社会政策', achievement: '带领学生开展河岸社区服务项目，获省级志愿服务项目大赛金奖。' },
    ],
    research: [
      { title: '流域生态保护地方立法协同研究', level: '省社科基金项目', desc: '比较沿线城市水污染防治立法，提出跨区域协同执法与纠纷解决机制。' },
      { title: '高校科技成果转化中的知识产权归属', level: '省法学会课题', desc: '围绕职务发明与成果转化收益分配，形成面向高校的合规指引。' },
    ],
  },
  art: {
    careers: ['设计公司与品牌策划机构', '数字媒体与影视机构', '中小学美育与艺术教育', '自由艺术家与独立工作室'],
    facultyMembers: [
      { name: '白景行 教授', title: '院长 · 硕士生导师', field: '视觉传达与品牌叙事', achievement: '作品多次入选全国美展，主持完成漕河城市形象视觉系统设计。' },
      { name: '林疏影 副教授', title: '副院长', field: '环境设计与建筑遗产保护', achievement: '主持省级一流课程《世界建筑史》，获省级教学创新大赛二等奖。' },
      { name: '宋晚舟 讲师', title: '数字媒体艺术系主任', field: '交互设计与数字影像', achievement: '指导学生获全国大学生数字艺术设计大赛一等奖 4 项。' },
    ],
    research: [
      { title: '大运河—漕河文化遗产数字化展示平台', level: '省文化艺术重点项目', desc: '运用三维扫描与交互叙事技术，复原沿线古闸、古桥与码头历史场景。' },
      { title: '面向湿地科普的视觉叙事设计研究', level: '省社科基金项目', desc: '开发白洋淀湿地科普展陈与互动绘本，在 8 所中小学与社区巡展。' },
    ],
  },
  education: {
    careers: ['中小学与幼儿园教师', '教育科技与课程研发', '教育行政管理与咨询', '攻读教育学、心理学类研究生'],
    facultyMembers: [
      { name: '孟知秋 教授', title: '院长 · 硕士生导师', field: '课程与教学论', achievement: '主持教育部人文社科项目，主编小学教育专业系列教材 4 部。' },
      { name: '许清扬 副教授', title: '副院长', field: '教育技术与学习科学', achievement: '获省级教学成果一等奖，推动人工智能赋能师范生教学技能训练。' },
      { name: '纪安澜 讲师', title: '应用心理系主任', field: '青少年发展与心理健康', achievement: '建设校级心理健康教育研究中心，年均服务学生与家长 2000 余人次。' },
    ],
    research: [
      { title: '人工智能赋能乡村教师专业发展研究', level: '教育部人文社科项目', desc: '构建课堂视频诊断与教研共同体平台，服务河北县域 30 余所中小学。' },
      { title: '青少年学习投入与心理健康协同干预', level: '省教育科学规划课题', desc: '追踪调研中学生学习动机与情绪状态，开发校本心理韧性问题课程。' },
    ],
  },
}

export function getCollegeExtra(slug: string): CollegeExtra {
  return collegeExtras[slug] ?? { careers: [], facultyMembers: [], research: [] }
}