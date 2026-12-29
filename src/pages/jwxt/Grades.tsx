import { useMemo, useState } from 'react'
import { Icon } from '@/components/ui/Icon'
import { terms } from '@/data/courses'
import { gpaRules, getGradeRecords } from '@/data/grades'
import { useJwxt } from '@/hooks/useJwxt'
import { usePageTitle } from '@/hooks/usePageTitle'
import { cn, formatCredits } from '@/lib/format'
import { buildTermGpaSeries, compactTermLabel, scoreDistribution, summarizeCategoryCredits } from '@/lib/gradeAnalytics'
import { formatGpa, scoreLevel, scoreToGradePoint, summarizeGrades } from '@/lib/gpa'

const CHART = { width: 520, height: 210, left: 48, right: 18, top: 24, bottom: 44 }

function formatTick(value: number): string {
  return value.toFixed(2).replace(/\.?0+$/, '')
}

function scoreTone(score: number): string {
  if (score >= 90) return 'high'
  if (score >= 80) return 'good'
  if (score >= 60) return 'pass'
  return 'fail'
}

export default function Grades() {
  usePageTitle('成绩查询 · 教务系统')
  const { student } = useJwxt()

  const recordsAll = useMemo(() => getGradeRecords(student.id), [student.id])
  const gradedTerms = useMemo(
    () => terms.filter((term) => !term.isCurrent && recordsAll.some((record) => record.termId === term.id)),
    [recordsAll],
  )
  const [rawTermId, setTermId] = useState<string>(gradedTerms[0]?.id ?? 'all')
  const termId =
    rawTermId === 'all' || gradedTerms.some((term) => term.id === rawTermId)
      ? rawTermId
      : (gradedTerms[0]?.id ?? 'all')

  const overall = useMemo(() => summarizeGrades(recordsAll), [recordsAll])
  const records = useMemo(
    () => (termId === 'all' ? recordsAll : recordsAll.filter((record) => record.termId === termId)),
    [recordsAll, termId],
  )
  const summary = useMemo(() => summarizeGrades(records), [records])

  const chronologicalTerms = useMemo(
    () => [...gradedTerms].reverse().map(({ id, shortLabel }) => ({ id, shortLabel })),
    [gradedTerms],
  )
  const trend = useMemo(
    () => buildTermGpaSeries(recordsAll, chronologicalTerms),
    [chronologicalTerms, recordsAll],
  )
  const categories = useMemo(() => summarizeCategoryCredits(records), [records])
  const distribution = useMemo(() => scoreDistribution(records), [records])
  const maxBucket = Math.max(...distribution.map((bucket) => bucket.count), 0)

  const termShortLabel = (id: string) => terms.find((term) => term.id === id)?.shortLabel ?? id
  const selectedTerm = terms.find((term) => term.id === termId)

  const minGpa = trend.length ? Math.min(...trend.map((point) => point.gpa)) : 0
  const maxGpa = trend.length ? Math.max(...trend.map((point) => point.gpa)) : 4
  const lower = Math.max(0, Math.floor((minGpa - 0.15) * 5) / 5)
  const upper = Math.min(4, Math.ceil((maxGpa + 0.15) * 5) / 5)
  const span = upper - lower || 1
  const innerWidth = CHART.width - CHART.left - CHART.right
  const innerHeight = CHART.height - CHART.top - CHART.bottom
  const xAt = (index: number) =>
    trend.length <= 1 ? CHART.left + innerWidth / 2 : CHART.left + (innerWidth * index) / (trend.length - 1)
  const yAt = (gpa: number) => CHART.top + ((upper - gpa) / span) * innerHeight
  const points = trend.map((point, index) => ({ ...point, x: xAt(index), y: yAt(point.gpa) }))
  const ticks = Array.from({ length: 5 }, (_, index) => upper - (span * index) / 4)
  const baselineY = CHART.top + innerHeight
  const areaPath = points.length
    ? `M ${points[0].x.toFixed(1)} ${baselineY} ${points
        .map((point) => `L ${point.x.toFixed(1)} ${point.y.toFixed(1)}`)
        .join(' ')} L ${points[points.length - 1].x.toFixed(1)} ${baselineY} Z`
    : ''
  const linePoints = points.map((point) => `${point.x.toFixed(1)},${point.y.toFixed(1)}`).join(' ')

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

      <section className="jw-insights" aria-label="学习分析">
        <article className="jw-card jw-insight jw-insight--trend">
          <div className="jw-card__head">
            <h2 className="jw-card__title">
              <Icon name="chart" size={18} />
              学期 GPA 趋势
            </h2>
            <span className="jw-card__meta">共 {trend.length} 个学期</span>
          </div>
          <div className="jw-card__body">
            {points.length > 0 ? (
              <figure className="jw-gpa-chart">
                <svg
                  viewBox={`0 0 ${CHART.width} ${CHART.height}`}
                  role="img"
                  aria-label={`学期 GPA 趋势：${points.map((point) => `${point.label} ${point.gpa.toFixed(2)}`).join('，')}`}
                >
                  {ticks.map((tick) => (
                    <g key={tick}>
                      <line
                        className="jw-gpa-chart__grid"
                        x1={CHART.left}
                        x2={CHART.width - CHART.right}
                        y1={yAt(tick)}
                        y2={yAt(tick)}
                      />
                      <text className="jw-gpa-chart__tick" x={CHART.left - 10} y={yAt(tick) + 3.5} textAnchor="end">
                        {formatTick(tick)}
                      </text>
                    </g>
                  ))}
                  <path className="jw-gpa-chart__area" d={areaPath} />
                  <polyline className="jw-gpa-chart__line" points={linePoints} pathLength={1} />
                  {points.map((point) => (
                    <g key={point.termId}>
                      <circle
                        className={cn('jw-gpa-chart__dot', point.termId === termId && 'is-active')}
                        cx={point.x}
                        cy={point.y}
                        r={point.termId === termId ? 6 : 4.5}
                      />
                      <text className="jw-gpa-chart__value" x={point.x} y={point.y - 12} textAnchor="middle">
                        {point.gpa.toFixed(2)}
                      </text>
                      <text
                        className="jw-gpa-chart__x"
                        x={point.x}
                        y={CHART.height - 16}
                        textAnchor="middle"
                      >
                        {compactTermLabel(point.label)}
                      </text>
                    </g>
                  ))}
                </svg>
                <figcaption>
                  按学期计算的平均学分绩点；当前选中：{selectedTerm ? selectedTerm.shortLabel : '全部学期'}
                </figcaption>
              </figure>
            ) : (
              <p>暂无成绩数据</p>
            )}
            <ul className="jw-trend-legend" aria-label="各学期绩点与学分">
              {trend.map((point) => (
                <li key={point.termId} className={cn(point.termId === termId && 'is-active')}>
                  <span>{compactTermLabel(point.label)}</span>
                  <strong className="tnum">{point.gpa.toFixed(2)}</strong>
                  <small>
                    {formatCredits(point.credits)} 学分 · {point.courseCount} 门
                  </small>
                </li>
              ))}
            </ul>
          </div>
        </article>

        <article className="jw-card jw-insight">
          <div className="jw-card__head">
            <h2 className="jw-card__title">
              <Icon name="grid" size={18} />
              学分构成
            </h2>
            <span className="jw-card__meta">{formatCredits(summary.credits)} 学分</span>
          </div>
          <div className="jw-card__body">
            <div className="jw-stackbar" aria-hidden="true">
              {categories.map((item, index) => (
                <span
                  key={item.category}
                  className={`jw-stackbar__seg jw-cat--${index}`}
                  style={{ inlineSize: `${item.share}%` }}
                />
              ))}
            </div>
            <ul className="jw-cat-list" aria-label="学分构成明细">
              {categories.map((item, index) => (
                <li key={item.category}>
                  <span className={`jw-cat-dot jw-cat--${index}`} aria-hidden="true" />
                  <span className="jw-cat-list__name">{item.category}</span>
                  <span className="jw-cat-list__meta">{item.count} 门</span>
                  <strong className="tnum">{formatCredits(item.credits)} 学分</strong>
                  <span className="jw-cat-list__share tnum">{item.share.toFixed(0)}%</span>
                </li>
              ))}
            </ul>
          </div>
        </article>

        <article className="jw-card jw-insight">
          <div className="jw-card__head">
            <h2 className="jw-card__title">
              <Icon name="award" size={18} />
              成绩分布
            </h2>
            <span className="jw-card__meta">{summary.courseCount} 门课程</span>
          </div>
          <div className="jw-card__body">
            <ul className="jw-dist" aria-label="成绩分布柱状图">
              {distribution.map((bucket) => (
                <li key={bucket.key}>
                  <span className="jw-dist__count tnum">{bucket.count}</span>
                  <span className="jw-dist__track" aria-hidden="true">
                    <span
                      className={`jw-dist__fill jw-dist__fill--${bucket.key}`}
                      style={{ blockSize: maxBucket ? `${(bucket.count / maxBucket) * 100}%` : '0%' }}
                    />
                  </span>
                  <span className="jw-dist__label">{bucket.label}</span>
                  <span className="jw-dist__range">{bucket.range}</span>
                </li>
              ))}
            </ul>
            <p className="jw-insight__note">
              最高分 {Math.max(...records.map((record) => record.score))} 分 · 最低分{' '}
              {Math.min(...records.map((record) => record.score))} 分
            </p>
          </div>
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