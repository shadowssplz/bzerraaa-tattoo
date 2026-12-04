import { Link } from 'react-router'
import './HowToBook.css'

const STEPS = [
  ['01', 'Manda tua ideia', 'Conta o que quer, o local do corpo e o tamanho. Pode mandar foto de referência.'],
  ['02', 'A gente conversa', 'Escolhe se prefere continuar no WhatsApp ou no Direct do Instagram.'],
  ['03', 'Orçamento e data', 'Te passo o valor, a gente fecha o desenho e marca o dia.'],
]

// Faixa "Como agendar" em 3 passos
export default function HowToBook() {
  return (
    <section id="como-agendar" className="how wrap" aria-label="Como agendar">
      <h2 className="section-title">Como agendar</h2>
      <ol className="how-list">
        {STEPS.map(([n, t, d]) => (
          <li key={n}><span className="how-n">{n}</span><h3>{t}</h3><p>{d}</p></li>
        ))}
      </ol>
      <Link className="btn btn-red" to="/agendar">Agendar</Link>
    </section>
  )
}
