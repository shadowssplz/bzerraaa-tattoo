import { useState } from 'react'
import { useSession } from '../hooks/useSession'
import { signOut } from '../lib/api'
import Login from '../admin/Login'
import Bookings from '../admin/Bookings'
import Orders from '../admin/Orders'
import PortfolioAdmin from '../admin/PortfolioAdmin'
import StickersAdmin from '../admin/StickersAdmin'
import SettingsAdmin from '../admin/SettingsAdmin'
import FeedbacksAdmin from '../admin/FeedbacksAdmin'
import FlashesAdmin from '../admin/FlashesAdmin'
import '../admin/admin.css'

const TABS = [
  ['agendamentos', 'Agendamentos', Bookings],
  ['pedidos', 'Pedidos', Orders],
  ['portfolio', 'Portfólio', PortfolioAdmin],
  ['flashes', 'Flashes', FlashesAdmin],
  ['stickers', 'Stickers', StickersAdmin],
  ['feedbacks', 'Feedbacks', FeedbacksAdmin],
  ['ajustes', 'Ajustes', SettingsAdmin],
]

// Painel do Lucas: login → abas
export default function Admin() {
  const role = useSession()
  const [tab, setTab] = useState('agendamentos')
  if (role === undefined) return <main className="wrap adm-center"><p>Carregando…</p></main>
  if (role === null) return <Login />
  if (role !== 'admin') return (
    <main className="wrap adm-center">
      <h1 className="section-title">Acesso restrito</h1>
      <p>Esta conta não é de administrador.</p>
      <button className="btn btn-ghost" onClick={signOut}>Sair</button>
    </main>
  )
  const Current = TABS.find(([k]) => k === tab)[2]
  return (
    <main className="adm on-dark">
      <aside className="adm-side">
        <p className="adm-brand">Painel</p>
        <div role="tablist" aria-label="Seções do painel" className="adm-tabs">
          {TABS.map(([k, label]) => (
            <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)}>{label}</button>
          ))}
        </div>
        <button className="adm-out" onClick={signOut}>Sair</button>
      </aside>
      <section className="adm-main" role="tabpanel"><Current /></section>
    </main>
  )
}
