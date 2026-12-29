import { useMemo, useState } from 'react'
import { AppLink } from '@/components/ui/AppLink'
import { Icon } from '@/components/ui/Icon'
import type { College } from '@/data/colleges'
import {
  INTEREST_OPTIONS,
  SUBJECT_OPTIONS,
  countSubjectMajors,
  matchSubjectMajors,
  type InterestFilter,
  type MajorMatch,
  type Subject,
} from '@/lib/subjectGuide'

interface SubjectGroup {
  college: College
  majors: MajorMatch[]
}

export function SubjectGuide() {
  const [selectedSubjects, setSelectedSubjects] = useState<Subject[]>([])
  const [interest, setInterest] = useState<InterestFilter>('全部')

  const matches = useMemo(
    () => matchSubjectMajors(selectedSubjects, interest),
    [interest, selectedSubjects],
  )

  const groups = useMemo(() => {
    const map = new Map<string, SubjectGroup>()
    for (const match of matches) {
      const existing = map.get(match.college.slug)
      if (existing) existing.majors.push(match)
      else map.set(match.college.slug, { college: match.college, majors: [match] })
    }
    return [...map.values()]
  }, [matches])

  const toggleSubject = (subject: Subject) => {
    setSelectedSubjects((prev) =>
      prev.includes(subject) ? prev.filter((item) => item !== subject) : [...prev, subject],
    )
  }

  const reset = () => {
    setSelectedSubjects([])
    setInterest('全部')
  }

  const hasFilter = selectedSubjects.length > 0 || interest !== '全部'

  return (
    <div className="subject-guide">
      <div className="subject-guide__controls">
        <fieldset className="subject-guide__fieldset">
          <legend>
            选考科目 <small>可多选</small>
          </legend>
          <div className="chip-row">
            {SUBJECT_OPTIONS.map((subject) => (
              <button
                key={subject}
                type="button"
                className="chip"
                aria-pressed={selectedSubjects.includes(subject)}
                onClick={() => toggleSubject(subject)}
              >
                {subject}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset className="subject-guide__fieldset">
          <legend>兴趣方向</legend>
          <div className="chip-row">
            <button
              type="button"
              className="chip"
              aria-pressed={interest === '全部'}
              onClick={() => setInterest('全部')}
            >
              全部
            </button>
            {INTEREST_OPTIONS.map((option) => (
              <button
                key={option}
                type="button"
                className="chip"
                aria-pressed={interest === option}
                onClick={() => setInterest(option)}
              >
                {option}
              </button>
            ))}
          </div>
        </fieldset>
      </div>

      <div className="subject-guide__summary" role="status" aria-live="polite">
        <p>
          共匹配 <strong className="tnum">{matches.length}</strong> / {countSubjectMajors()} 个专业
          {selectedSubjects.length > 0
            ? ` · 已选科目：${selectedSubjects.join('、')}`
            : ' · 尚未选择科目，当前展示全部专业'}
        </p>
        {hasFilter ? (
          <button type="button" className="jw-text-link jw-text-link--inline" onClick={reset}>
            重置条件
          </button>
        ) : null}
      </div>

      {groups.length > 0 ? (
        <ul className="subject-guide__groups">
          {groups.map((group) => (
            <li key={group.college.slug} className="subject-group">
              <div className="subject-group__head">
                <div>
                  <h3>{group.college.name}</h3>
                  <p>
                    {group.college.category} · 匹配 {group.majors.length} 个专业
                  </p>
                </div>
                <AppLink
                  to={`/schools/${group.college.slug}#college-majors-title`}
                  className="jw-text-link"
                >
                  查看院系详情
                  <Icon name="arrowRight" size={14} />
                </AppLink>
              </div>
              <ul className="subject-group__majors">
                {group.majors.map(({ major, requiredSubjects }) => (
                  <li key={major.name}>
                    <AppLink
                      to={`/schools/${group.college.slug}#college-majors-title`}
                      className="subject-major"
                    >
                      <strong>{major.name}</strong>
                      <span>
                        {requiredSubjects.length > 0
                          ? `要求选考：${requiredSubjects.join(' + ')}`
                          : '不限选考科目'}
                      </span>
                    </AppLink>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      ) : (
        <div className="empty-state">
          <Icon name="search" size={34} />
          <strong>暂无符合条件专业</strong>
          <p>可以尝试减少选考科目限制，或切换其他兴趣方向。</p>
          <button type="button" className="btn btn--primary btn--sm" onClick={reset}>
            重置条件
          </button>
        </div>
      )}
    </div>
  )
}