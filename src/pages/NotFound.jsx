import { Link } from 'react-router'
export default function NotFound() {
  return (
    <main className="wrap" style={{ padding: '120px 0', textAlign: 'center' }}>
      <h1 className="section-title">Página não encontrada</h1>
      <Link className="btn btn-blue" to="/">Voltar para o início</Link>
    </main>
  )
}
