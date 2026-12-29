import { img } from './images'

export interface Stat {
  value: string
  unit: string
  label: string
}

export interface Leader {
  name: string
  role: string
  duty: string
}

export interface Campus {
  name: string
  tag: string
  address: string
  area: string
  desc: string
  image: string
}

export interface TimelineItem {
  year: string
  title: string
  desc: string
}

export interface MottoItem {
  keyword: string
  source: string
  text: string
}

/**
 * 漕河大学为虚构的演示学校：以下校名、人物、数据与历史均为演示内容。
 */
export const university = {
  name: '漕河大学',
  nameEn: 'Caohe University',
  shortName: '漕大',
  motto: '上善若水 · 厚德致远',
  mottoEn: 'Be Water, Carry Virtue Far',
  founded: 1952,
  city: '河北省保定市',
  address: '河北省保定市漕河新区学府大道 1 号',
  postalCode: '071000',
  phone: '0312-555 0195',
  email: 'office@caohe.edu.cn',
  admissionPhone: '0312-555 1952',
  admissionEmail: 'zs@caohe.edu.cn',
  introShort:
    '坐落于漕河之滨的省属重点建设高校，因河而生、依水而兴，以工学为主、多学科协调发展。',
  intro: [
    '漕河大学坐落于河北省保定市漕河新区，是一所以工学为主，理、工、文、经、管、法、艺、教多学科协调发展的省属重点建设高校。学校因漕河而生、依水而兴，办学历史可追溯至 1952 年创建的漕河水利专科学校。',
    '学校现有漕河、白洋淀两个校区，占地 2680 亩，设有 9 个学院、52 个本科专业，拥有 28 个硕士学位授权点，全日制在校生 2.3 万余人，专任教师 1400 余人。',
    '建校七十余年来，学校秉承“上善若水、厚德致远”的校训，坚持立德树人，深化产教融合，主动服务京津冀协同发展与白洋淀流域生态治理，为国家水利事业和地方经济社会发展培养了 20 余万名优秀人才。',
  ],
  stats: [
    { value: '9', unit: '个', label: '学院（部）' },
    { value: '52', unit: '个', label: '本科专业' },
    { value: '2.3', unit: '万+', label: '全日制在校生' },
    { value: '1400', unit: '+', label: '专任教师' },
  ] as Stat[],
  statsExtended: [
    { value: '9', unit: '个', label: '学院（部）' },
    { value: '52', unit: '个', label: '本科专业' },
    { value: '28', unit: '个', label: '硕士学位授权点' },
    { value: '2.3', unit: '万+', label: '全日制在校生' },
    { value: '1400', unit: '+', label: '专任教师' },
    { value: '2680', unit: '亩', label: '校园占地' },
  ] as Stat[],
  mottoMeaning: [
    {
      keyword: '上善若水',
      source: '语出《道德经》',
      text: '“上善若水，水善利万物而不争。”学校因漕河而生、依水而兴，以水喻德，勉励师生谦逊包容、润泽万物，在平凡处成就非凡。',
    },
    {
      keyword: '厚德',
      source: '厚德载物',
      text: '胸怀家国、明德修身，把个人理想融入国家发展与人民需要，做有责任、有担当的漕河人。',
    },
    {
      keyword: '致远',
      source: '宁静致远',
      text: '非淡泊无以明志，非宁静无以致远。脚踏实地、志存高远，在服务社会中成就更有价值的人生。',
    },
  ] as MottoItem[],
  timeline: [
    {
      year: '1952',
      title: '肇基漕河',
      desc: '漕河水利专科学校创建，校址设在漕河之滨，首批开设水利工程、水文测验两个专业。',
    },
    {
      year: '1958',
      title: '拓展学科',
      desc: '增设水文、机电、农田水利等专业，更名为漕河工学院，成为华北地区重要的水利人才培养基地。',
    },
    {
      year: '1978',
      title: '恢复本科',
      desc: '恢复本科招生，水利工程、机械制造等 6 个专业首批招收本科生。',
    },
    {
      year: '1998',
      title: '硕士授权',
      desc: '获批硕士学位授予单位，水利工程、环境工程等学科开始培养硕士研究生。',
    },
    {
      year: '2006',
      title: '组建大学',
      desc: '与保定师范学院合并，组建多科性漕河大学，形成工学为主、多学科协调发展的办学格局。',
    },
    {
      year: '2018',
      title: '双一流建设',
      desc: '入选河北省“双一流”建设高校，水利工程、智能科学与技术入选优势特色学科。',
    },
    {
      year: '2025',
      title: '河湖相映',
      desc: '白洋淀校区正式启用，形成“一校两区、河湖相映”的办学新格局。',
    },
  ] as TimelineItem[],
  leaders: [
    { name: '周怀瑾', role: '党委书记', duty: '主持学校党委全面工作' },
    { name: '沈清和', role: '党委副书记、校长', duty: '主持学校行政全面工作，分管发展规划' },
    { name: '顾行舟', role: '党委副书记、纪委书记', duty: '分管纪检监察、意识形态与群团工作' },
    { name: '陆知微', role: '党委常委、副校长', duty: '分管本科教学、招生与就业工作' },
    { name: '韩景明', role: '党委常委、副校长', duty: '分管科学研究、研究生教育与学科建设' },
    { name: '苏映雪', role: '党委常委、副校长', duty: '分管国际交流合作、校园建设与后勤保障' },
  ] as Leader[],
  campuses: [
    {
      name: '漕河校区',
      tag: '主校区',
      address: '河北省保定市漕河新区学府大道 1 号',
      area: '占地 1860 亩',
      desc: '临漕河而建，图书馆、行政楼、水利实验中心与各学院教学楼沿河分布。春有樱花夹岸，秋有银杏铺道，是学校行政、本科教学与科学研究的主阵地。',
      image: img.heroCampus,
    },
    {
      name: '白洋淀校区',
      tag: '科教融合校区',
      address: '河北省保定市安新县白洋淀科教园区',
      area: '占地 820 亩',
      desc: '坐落于白洋淀畔，聚焦人工智能、生命科学与研究生教育，建有湿地生态观测站、智能计算中心与研究生院，是学校面向未来的科教融合新校区。',
      image: img.springLake,
    },
  ] as Campus[],
}

export const siteLinks = [
  { label: '教务系统', to: '/jwxt' },
  { label: '招生就业', to: '/admissions' },
  { label: '新闻中心', to: '/news' },
  { label: '校园生活', to: '/campus' },
]