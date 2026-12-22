import { redirect } from 'next/navigation'
import { checkPassword } from '@/lib/auth'
import { setSessionCookie } from '@/lib/session'
import { dateTag } from '@/lib/dates'

export const metadata = { title: 'Admin — Log in' }

async function login(formData: FormData) {
  'use server'
  const password = String(formData.get('password') ?? '')
  const next = String(formData.get('next') ?? '/')
  if (!checkPassword(password)) {
    redirect(`/admin/login?error=1${next ? `&next=${encodeURIComponent(next)}` : ''}`)
  }
  await setSessionCookie()
  // Return to the live site (now editable inline). `/admin*` has no dashboard anymore.
  redirect(next && !next.startsWith('/admin') ? next : '/')
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; next?: string }>
}) {
  const { error, next } = await searchParams
  return (
    <div className="login-wrap">
      <div className="strip" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
      </div>
      <div className="box">
        <p className="login-h">
          <span>admin :: sign in</span>
          <span className="tag">{dateTag()}</span>
        </p>
        <h1>
          EDIT<span className="dot">.</span>
        </h1>
        <p className="login-sub">Signing in turns on edit mode across the site.</p>
        <form action={login} className="admin-form">
          <input type="hidden" name="next" value={next ?? '/'} />
          <div className="field">
            <label htmlFor="pw">Password</label>
            <input id="pw" name="password" type="password" autoFocus autoComplete="current-password" />
          </div>
          {error && <div className="login-err">Incorrect password.</div>}
          <div className="admin-actions">
            <button className="btn" type="submit">Enter</button>
          </div>
        </form>
      </div>
    </div>
  )
}
