import { useMemo, useState } from 'react'
import { Icon } from '@/components/ui/Icon'
import { terms } from '@/data/courses'
import { gpaRules, gradeRecords } from '@/data/grades'
import { usePageTitle } from '@/hooks/usePageTitle'
import { cn, formatCredits } from '@/lib/format'
import { formatGpa, scoreLevel, scoreToGradePoint, summarizeGrades } from '@/lib/gpa'

function scoreTone(score: number): string {
  if (score >= 90) return 'high'
  if (score >= 80) return 'good'
  if (score >= 60) return 'pass'
  return 'fail'
}

export default function Grades() {
  usePageTitle('成绩查询 · 教务系统')

  const gradedTerms = useMemo(() => terms.filter((term) => !term.isCurrent), [])
  const [termId, setTermId] = useState<string>(gradedTerms[0]?.id ?? 'all')

  const overall = useMemo(() => summarizeGrades(gradeRecords), [])
  const records = useMemo(
    () => (termId === 'all' ? gradeRecords : gradeRecords.filter((record) => record.termId === termId)),
    [termId],
  )
  const summary = useMemo(() => summarizeGrades(records), [records])

  const termShortLabel = (id: string) => terms.find((term) => term.id === id)?.shortLabel ?? id
  const selectedTerm = terms.find((term) => term.id === termId)

  return (
    <>
      <header className="jw-page-head">
        <div>
          <p className="eyebrow">Grades</p>
          <h1>成绩查询</h1>
          <p className="jw-page-head__sub">
            在校期间共修读 {overall.courseCount} 门课程 · 总平均学分绩点 {formatGpa(overall.gpa)}
          </p>
        </div>
      </header>

      <div className="jw-grades__toolbar">
        <div className="field">
          <label className="field__label" htmlFor="grades-term">
            学期
          </label>
          <select
            id="grades-term"
            className="input"
            value={termId}
            onChange={(event) => setTermId(event.target.value)}
          >
            <option value="all">全部学期（{gradedTerms.length} 个）</option>
            {gradedTerms.map((term) => (
              <option key={term.id} value={term.id}>
                {term.label}
              </option>
            ))}
          </select>
        </div>
        <p className="jw-note-inline">
          <Icon name="info" size={15} />
          2026–2027 学年第一学期成绩尚未公布（考试周为 2027 年 1 月 4 日 – 1 月 15 日），公布后将在此显示。
        </p>
      </div>

      <section className="jw-stats" aria-label="成绩汇总">
        <article className="jw-card jw-stat">
          <p className="jw-stat__label">
            <Icon name="award" size={14} />
            平均学分绩点
          </p>
          <p className="jw-stat__value">{formatGpa(summary.gpa)}</p>
          <p className="jw-stat__foot">{termId === 'all' ? '全部学期' : selectedTerm?.label}</p>
        </article>
        <article className="jw-card jw-stat">
          <p className="jw-stat__label">
            <Icon name="sparkle" size={14} />
            加权平均分
          </p>
          <p className="jw-stat__value">{summary.weightedAvg.toFixed(1)}</p>
          <p className="jw-stat__foot">按学分加权计算</p>
        </article>
        <article className="jw-card jw-stat">
          <p className="jw-stat__label">
            <Icon name="book" size={14} />
            获得学分
          </p>
          <p className="jw-stat__value">
            {formatCredits(summary.passedCredits)}
            <small>/ {formatCredits(summary.credits)} 学分</small>
          </p>
          <p className="jw-stat__foot">全部课程及格</p>
        </article>
        <article className="jw-card jw-stat">
          <p className="jw-stat__label">
            <Icon name="fileText" size={14} />
            修读课程
          </p>
          <p className="jw-stat__value">
            {summary.courseCount}
            <small>门</small>
          </p>
          <p className="jw-stat__foot">最高分 {Math.max(...records.map((record) => record.score))}</p>
        </article>
      </section>

      <section className="jw-card" aria-labelledby="grades-table-title">
        <div className="jw-card__head">
          <h2 className="jw-card__title" id="grades-table-title">
            <Icon name="fileText" size={18} />
            成绩明细
          </h2>
          <span className="jw-card__meta">{termId === 'all' ? '全部学期' : selectedTerm?.shortLabel}</span>
        </div>
        <div className="jw-table-wrap">
          <table className="jw-table">
            <caption className="visually-hidden">
              {termId === 'all' ? '全部学期' : selectedTerm?.label} 成绩明细，含课程名称、类别、学分、成绩、绩点与等级
            </caption>
            <thead>
              <tr>
                <th scope="col">学期</th>
                <th scope="col">课程名称</th>
                <th scope="col">类别</th>
                <th scope="col" className="num">
                  学分
                </th>
                <th scope="col" className="num">
                  成绩
                </th>
                <th scope="col" className="num">
                  绩点
                </th>
                <th scope="col">等级</th>
              </tr>
            </thead>
            <tbody>
              {records.map((record) => (
                <tr key={`${record.termId}-${record.course}`}>
                  <td className="jw-table__term tnum">{termShortLabel(record.termId)}</td>
                  <th scope="row">{record.course}</th>
                  <td>
                    <span
                      className={cn(
                        'tag',
                        record.category === '必修' && 'tag--ink',
                        record.category === '限选' && 'tag--gold',
                      )}
                    >
                      {record.category}
                    </span>
                  </td>
                  <td className="num">{formatCredits(record.credit)}</td>
                  <td className="num">
                    <span className={cn('jw-score', `jw-score--${scoreTone(record.score)}`)}>{record.score}</span>
                  </td>
                  <td className="num">{scoreToGradePoint(record.score).toFixed(1)}</td>
                  <td>{scoreLevel(record.score)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <details className="jw-rules">
        <summary>绩点换算说明</summary>
        <div className="jw-table-wrap">
          <table className="jw-table">
            <caption className="visually-hidden">百分制成绩与绩点、等级对照表</caption>
            <thead>
              <tr>
                <th scope="col">成绩区间（分）</th>
                <th scope="col" className="num">
                  绩点
                </th>
                <th scope="col">等级</th>
              </tr>
            </thead>
            <tbody>
              {gpaRules.map((rule) => (
                <tr key={rule.range}>
                  <th scope="row">{rule.range}</th>
                  <td className="num">{rule.point}</td>
                  <td>{rule.level}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="jw-rules__note">
          平均学分绩点（GPA）= Σ（课程绩点 × 课程学分）÷ Σ 课程学分。本页绩点为演示数据，以学校正式成绩单为准。
        </p>
      </details>
    </>
  )
}