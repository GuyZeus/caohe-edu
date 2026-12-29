import { useState, type FormEvent } from 'react'
import { Navigate, useSearchParams } from 'react-router-dom'
import { AppLink } from '@/components/ui/AppLink'
import { Icon } from '@/components/ui/Icon'
import { Logo } from '@/components/ui/Logo'
import { university } from '@/data/school'
import { demoStudent, demoStudents, type DemoStudent } from '@/data/student'
import { useJwxt } from '@/hooks/useJwxt'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useViewNavigate } from '@/lib/viewTransition'

/** 只允许跳回教务系统内部路径，避免开放重定向 */
function resolveRedirect(from: string | null): string {
  if (!from) return '/jwxt'
  if (!from.startsWith('/jwxt') || from.startsWith('/jwxt/login')) return '/jwxt'
  return from
}

export default function Login() {
  usePageTitle('教务系统登录')
  const { login, isAuthenticated } = useJwxt()
  const [searchParams] = useSearchParams()
  const viewNavigate = useViewNavigate()
  const redirectTo = resolveRedirect(searchParams.get('from'))

  const [studentId, setStudentId] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')

  if (isAuthenticated) {
    return <Navigate to={redirectTo} replace />
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    const id = studentId.trim()
    if (!/^\d{10}$/.test(id)) {
      setError('请输入 10 位数字学号。演示学号：2024010101。')
      return
    }
    if (password.length === 0) {
      setError('请输入登录密码。演示密码：caohe1952。')
      return
    }
    const result = login(id, password)
    if (!result.ok) {
      setError(result.message ?? '登录失败，请检查学号与密码。')
      return
    }
    viewNavigate(redirectTo, { replace: true })
  }

  const fillAccount = (account: DemoStudent) => {
    setStudentId(account.id)
    setPassword(account.password)
    setError('')
  }

  const fillDemoAccount = () => fillAccount(demoStudent)

  return (
    <div className="login-page">
      <aside className="login-brand on-dark">
        <AppLink to="/" className="login-brand__home">
          <Icon name="chevronLeft" size={16} />
          返回学校官网
        </AppLink>

        <div className="login-brand__body">
          <span className="login-brand__logo">
            <Logo size={60} title="" />
          </span>
          <p className="eyebrow">Caohe University</p>
          <h1>
            漕河大学
            <br />
            教务系统
          </h1>
          <p className="login-brand__desc">选课、课表、成绩与学籍信息，一处掌握。{university.motto}。</p>
        </div>

        <p className="login-brand__foot">学生端 · 2026–2027 学年第一学期</p>
      </aside>

      <main className="login-main" id="main-content">
        <div className="login-card">
          <p className="eyebrow">Sign in</p>
          <h2>学生登录</h2>
          <p className="login-card__lead">使用学号与密码登录教务系统。本系统为前端演示，不连接真实教务数据。</p>

          <form className="login-form" onSubmit={handleSubmit} noValidate>
            <div className="field">
              <label className="field__label" htmlFor="login-id">
                学号
              </label>
              <input
                id="login-id"
                name="username"
                type="text"
                inputMode="numeric"
                autoComplete="username"
                className="input"
                placeholder="请输入 10 位学号"
                value={studentId}
                onChange={(event) => setStudentId(event.target.value.replace(/\D/g, '').slice(0, 10))}
                aria-describedby="login-id-hint"
              />
              <p id="login-id-hint" className="field__hint">
                演示学号：{demoStudent.id}
              </p>
            </div>

            <div className="field">
              <label className="field__label" htmlFor="login-password">
                密码
              </label>
              <div className="login-password">
                <input
                  id="login-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  className="input"
                  placeholder="请输入密码"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  aria-describedby="login-password-hint"
                />
                <button
                  type="button"
                  className="login-password__toggle"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={showPassword ? '隐藏密码' : '显示密码'}
                  aria-pressed={showPassword}
                >
                  {showPassword ? '隐藏' : '显示'}
                </button>
              </div>
              <p id="login-password-hint" className="field__hint">
                演示密码：{demoStudent.password}
              </p>
            </div>

            {error ? (
              <p className="login-error" role="alert">
                <Icon name="alert" size={16} />
                {error}
              </p>
            ) : null}

            <button type="submit" className="btn btn--primary btn--lg btn--block">
              登录教务系统
            </button>
            <button type="button" className="btn btn--outline btn--block" onClick={fillDemoAccount}>
              填入演示账号
            </button>
          </form>

          <section className="login-accounts" aria-labelledby="login-accounts-title">
            <h3 id="login-accounts-title" className="login-accounts__title">
              多角色演示账号
            </h3>
            <p className="login-accounts__lead">三个账号拥有各自独立的培养方案、历史成绩、选课与候补记录，便于体验不同专业视角。</p>
            <ul className="login-accounts__list">
              {demoStudents.map((account) => (
                <li key={account.id}>
                  <button
                    type="button"
                    className="login-account"
                    onClick={() => fillAccount(account)}
                  >
                    <span className="visually-hidden">填入</span>
                    <span className="login-account__avatar" aria-hidden="true">
                      {account.name.slice(0, 1)}
                    </span>
                    <span className="login-account__body">
                      <strong>
                        {account.name}
                        <span className="login-account__grade">{account.grade}</span>
                      </strong>
                      <small>
                        {account.college} · {account.major}
                      </small>
                      <small className="login-account__id">学号 {account.id}</small>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </section>

          <p className="login-card__note">
            <Icon name="info" size={14} />
            演示账号：学号 {demoStudent.id} · 密码 {demoStudent.password}（三个账号共用同一演示密码）
          </p>
        </div>
      </main>
    </div>
  )
}