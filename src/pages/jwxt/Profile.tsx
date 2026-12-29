import { AppLink } from '@/components/ui/AppLink'
import { Icon } from '@/components/ui/Icon'
import { currentTerm } from '@/data/courses'
import { demoStudent } from '@/data/student'
import { useJwxt } from '@/hooks/useJwxt'
import { usePageTitle } from '@/hooks/usePageTitle'
import { cn, formatCredits } from '@/lib/format'

export default function Profile() {
  usePageTitle('个人信息 · 教务系统')
  const { logout, selectedCourses, selectedCredits, selectedCourseIds } = useJwxt()

  const planEarned = demoStudent.planModules.reduce((sum, item) => sum + item.earned, 0)
  const planInProgress = demoStudent.planModules.reduce((sum, item) => sum + item.inProgress, 0)
  const planTotal = demoStudent.planTotalCredits
  const planPercent = Math.round(((planEarned + planInProgress) / planTotal) * 100)

  const infoItems: Array<{ label: string; value: string; wide?: boolean }> = [
    { label: '姓名', value: demoStudent.name },
    { label: '学号', value: demoStudent.id },
    { label: '性别', value: demoStudent.gender },
    { label: '政治面貌', value: demoStudent.politicalStatus },
    { label: '年级', value: demoStudent.grade },
    { label: '入学时间', value: demoStudent.enrollment },
    { label: '学院', value: demoStudent.college, wide: true },
    { label: '专业', value: demoStudent.major, wide: true },
    { label: '班级', value: demoStudent.className },
    { label: '学业导师', value: demoStudent.advisor },
    { label: '生源地', value: demoStudent.hometown },
    { label: '电子邮箱', value: demoStudent.email },
    { label: '联系电话', value: demoStudent.phone },
  ]

  return (
    <>
      <header className="jw-page-head">
        <div>
          <p className="eyebrow">Profile</p>
          <h1>个人信息</h1>
          <p className="jw-page-head__sub">学籍信息与培养方案完成情况 · 数据均为演示内容</p>
        </div>
      </header>

      <div className="jw-profile__grid">
        <div className="jw-profile__main">
          <section className="jw-card" aria-labelledby="profile-info-title">
            <div className="jw-card__head">
              <h2 className="jw-card__title" id="profile-info-title">
                <Icon name="user" size={18} />
                学籍信息
              </h2>
            </div>
            <div className="jw-card__body">
              <dl className="jw-dl">
                {infoItems.map((item) => (
                  <div key={item.label} className={cn(item.wide && 'jw-dl__wide')}>
                    <dt>{item.label}</dt>
                    <dd>{item.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </section>

          <section className="jw-card" aria-labelledby="profile-plan-title">
            <div className="jw-card__head">
              <h2 className="jw-card__title" id="profile-plan-title">
                <Icon name="cap" size={18} />
                培养方案进度
              </h2>
              <span className="jw-card__meta">
                已修 {formatCredits(planEarned)} · 在修 {formatCredits(planInProgress)} / {planTotal} 学分
              </span>
            </div>
            <div className="jw-card__body">
              <div className="jw-plan__overall">
                <div className="jw-plan__row">
                  <strong>毕业要求完成度</strong>
                  <span className="tnum">{planPercent}%</span>
                </div>
                <div
                  className="jw-meter jw-meter--gold"
                  role="progressbar"
                  aria-valuemin={0}
                  aria-valuemax={planTotal}
                  aria-valuenow={planEarned + planInProgress}
                  aria-label="培养方案完成进度"
                >
                  <span style={{ inlineSize: `${Math.min(100, planPercent)}%` }} />
                </div>
                <p className="jw-plan__note">已修学分与在修学分合计计入完成度，剩余学分将在后续学期修读。</p>
              </div>

              <ul className="jw-plan">
                {demoStudent.planModules.map((module) => {
                  const total = module.earned + module.inProgress
                  const percent = Math.min(100, Math.round((total / module.required) * 100))
                  return (
                    <li key={module.name}>
                      <div className="jw-plan__row">
                        <strong>{module.name}</strong>
                        <span className="tnum">
                          已修 {formatCredits(module.earned)} · 在修 {formatCredits(module.inProgress)} / 要求 {module.required} 学分
                        </span>
                      </div>
                      <div
                        className="jw-meter"
                        role="progressbar"
                        aria-valuemin={0}
                        aria-valuemax={module.required}
                        aria-valuenow={total}
                        aria-label={`${module.name}完成进度`}
                      >
                        <span style={{ inlineSize: `${percent}%` }} />
                      </div>
                    </li>
                  )
                })}
              </ul>
            </div>
          </section>
        </div>

        <div className="jw-profile__side">
          <section className="jw-card" aria-labelledby="profile-account-title">
            <div className="jw-card__head">
              <h2 className="jw-card__title" id="profile-account-title">
                <Icon name="info" size={18} />
                账号与说明
              </h2>
            </div>
            <div className="jw-card__body">
              <dl className="jw-dl jw-dl--single">
                <div>
                  <dt>登录账号</dt>
                  <dd className="tnum">{demoStudent.id}</dd>
                </div>
                <div>
                  <dt>当前学期</dt>
                  <dd>{currentTerm.label}</dd>
                </div>
                <div>
                  <dt>本学期选课</dt>
                  <dd>
                    {selectedCourseIds.length} 门 · {formatCredits(selectedCredits)} 学分
                  </dd>
                </div>
                <div>
                  <dt>已修 / 在修学分</dt>
                  <dd>
                    {formatCredits(planEarned)} / {formatCredits(planInProgress)} 学分（共 {formatCredits(planEarned + planInProgress)} 学分）
                  </dd>
                </div>
              </dl>

              <div className="jw-actions">
                <AppLink to="/jwxt/courses" className="btn btn--primary btn--sm">
                  <Icon name="book" size={15} />
                  前往选课中心
                </AppLink>
                <button type="button" className="btn btn--outline btn--sm" onClick={logout}>
                  <Icon name="logout" size={15} />
                  退出登录
                </button>
              </div>

              <p className="jw-disclaimer jw-disclaimer--boxed">
                <Icon name="info" size={14} />
                本教务系统为纯前端演示：账号、课程、成绩与学籍信息均为虚构，登录状态与选课结果仅保存在本机浏览器中，不会上传或提交至任何服务器。
              </p>
            </div>
          </section>

          <section className="jw-card" aria-labelledby="profile-quick-title">
            <div className="jw-card__head">
              <h2 className="jw-card__title" id="profile-quick-title">
                <Icon name="grid" size={18} />
                快捷入口
              </h2>
            </div>
            <div className="jw-card__body">
              <ul className="jw-quick-links">
                <li>
                  <AppLink to="/jwxt">
                    <Icon name="grid" size={16} />
                    学业概览
                    <Icon name="chevronRight" size={14} />
                  </AppLink>
                </li>
                <li>
                  <AppLink to="/jwxt/schedule">
                    <Icon name="calendar" size={16} />
                    我的课表
                    <Icon name="chevronRight" size={14} />
                  </AppLink>
                </li>
                <li>
                  <AppLink to="/jwxt/grades">
                    <Icon name="award" size={16} />
                    成绩查询
                    <Icon name="chevronRight" size={14} />
                  </AppLink>
                </li>
                <li>
                  <AppLink to="/">
                    <Icon name="globe" size={16} />
                    返回漕河大学官网
                    <Icon name="chevronRight" size={14} />
                  </AppLink>
                </li>
              </ul>
              {selectedCourses.length > 0 ? (
                <p className="jw-plan__note jw-plan__note--top">
                  当前在选：{selectedCourses.map((course) => course.name).join('、')}
                </p>
              ) : null}
            </div>
          </section>
        </div>
      </div>
    </>
  )
}