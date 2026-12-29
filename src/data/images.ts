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

/** 全站图片统一出口（均为 AI 生成的虚构校园场景）；数据文件仍保存 JPG 地址，由 <ResponsiveImage> 解析多尺寸 WebP */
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

export interface WebpSource {
  url: string
  width: number
}

export interface ImageAsset {
  /** 原始 JPG（回退用） */
  jpg: string
  /** 原始像素尺寸，用于输出 width/height 避免布局偏移 */
  width: number
  height: number
  /** 由 npm run optimize:images 生成的多尺寸 WebP（按宽度升序） */
  webp: WebpSource[]
}

/** 构建期收集 src/assets/images/optimized 下的全部 WebP 地址 */
const webpUrls = import.meta.glob<string>('../assets/images/optimized/*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
})

function collectWebp(file: string): WebpSource[] {
  const prefix = `../assets/images/optimized/${file}-`
  return Object.entries(webpUrls)
    .flatMap(([path, url]) => {
      if (!path.startsWith(prefix) || !path.endsWith('.webp')) return []
      const width = Number(path.slice(prefix.length, -'.webp'.length))
      return Number.isFinite(width) && width > 0 ? [{ width, url }] : []
    })
    .sort((a, b) => a.width - b.width)
}

function defineAsset(file: string, jpg: string, width: number, height: number): ImageAsset {
  return { jpg, width, height, webp: collectWebp(file) }
}

const assets: Record<ImageKey, ImageAsset> = {
  heroCampus: defineAsset('hero-campus', heroCampus, 1600, 900),
  campusGate: defineAsset('campus-gate', campusGate, 1280, 800),
  library: defineAsset('library', library, 1280, 800),
  lab: defineAsset('lab', lab, 1280, 800),
  stadium: defineAsset('stadium', stadium, 1280, 800),
  avenue: defineAsset('avenue', avenue, 1280, 800),
  lakesideNight: defineAsset('lakeside-night', lakesideNight, 1280, 800),
  springLake: defineAsset('spring-lake', springLake, 1280, 800),
  newsForum: defineAsset('news-forum', newsForum, 1280, 720),
  newsGraduation: defineAsset('news-graduation', newsGraduation, 1280, 720),
  newsVolunteer: defineAsset('news-volunteer', newsVolunteer, 1280, 720),
  sportsMeet: defineAsset('sports-meet', sportsMeet, 1280, 720),
  robotContest: defineAsset('robot-contest', robotContest, 1280, 720),
}

/** JPG 地址 → 图片元数据；组件拿到未知地址时会自动退回普通 <img> */
const assetByJpg = new Map<string, ImageAsset>(Object.values(assets).map((asset) => [asset.jpg, asset]))

export function getImageAsset(src: string): ImageAsset | undefined {
  return assetByJpg.get(src)
}