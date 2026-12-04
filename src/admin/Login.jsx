import { useState } from 'react'
import { signIn } from '../lib/api'

// Entrada do painel (e-mail e senha da conta admin no Supabase)
export default function Login() {
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  async function submit(e) {
    e.preventDefault(); setErr(''); setBusy(true)
    const { error } = await signIn(email.trim(), senha)
    setBusy(false)
    if (error) setErr('E-mail ou senha incorretos.')
  }
  return (
    <main className="wrap adm-center">
      <form className="card adm-login" onSubmit={submit}>
        <h1 className="section-title">Painel</h1>
        <div className="field"><label htmlFor="l-email">E-mail</label><input id="l-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" /></div>
        <div className="field"><label htmlFor="l-senha">Senha</label><input id="l-senha" type="password" value={senha} onChange={(e) => setSenha(e.target.value)} autoComplete="current-password" /></div>
        {err && <p className="error" role="alert">{err}</p>}
        <button className="btn btn-blue" disabled={busy}>{busy ? 'Entrando…' : 'Entrar'}</button>
      </form>
    </main>
  )
}
