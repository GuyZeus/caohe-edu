import avenue from '@/assets/images/avenue.jpg'
import campusGate from '@/assets/images/campus-gate.jpg'
import heroCampus from '@/assets/images/hero-campus.jpg'
import lab from '@/assets/images/lab.jpg'
import lakesideNight from '@/assets/images/lakeside-night.jpg'
import library from '@/assets/images/library.jpg'
import newsForum from '@/assets/images/news-forum.jpg'
import newsGraduation from '@/assets/images/news-graduation.jpg'
import newsVolunteer from '@/assets/images/news-volunteer.jpg'
import robotContest from '@/assets/images/robot-contest.jpg'
import sportsMeet from '@/assets/images/sports-meet.jpg'
import springLake from '@/assets/images/spring-lake.jpg'
import stadium from '@/assets/images/stadium.jpg'

/** 全站图片统一出口（均为 AI 生成的虚构校园场景） */
export const img = {
  heroCampus,
  campusGate,
  library,
  lab,
  stadium,
  avenue,
  lakesideNight,
  springLake,
  newsForum,
  newsGraduation,
  newsVolunteer,
  sportsMeet,
  robotContest,
}

export type ImageKey = keyof typeof img