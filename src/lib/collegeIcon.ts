import type { IconName } from '@/components/ui/Icon'

/** 每个学院对应的线性图标（slug → Icon name） */
export const collegeIcon: Record<string, IconName> = {
  water: 'wave',
  computing: 'cpu',
  mechanical: 'wrench',
  life: 'leaf',
  humanities: 'book',
  business: 'globe',
  law: 'scale',
  art: 'palette',
  education: 'cap',
}