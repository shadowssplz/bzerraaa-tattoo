import { Link } from 'react-router'
import './HowToBook.css'

// Como agendar em 5 passos (o último é o sinal, com o texto vindo dos Ajustes)
export default function HowToBook({ sinal = 'A data é confirmada com um sinal via Pix, descontado do valor final.' }) {
  const STEPS = [
    ['01', 'Manda a ideia', 'Escolhe um flash ou conta a tua ideia, com fotos de referência se tiver.'],
    ['02', 'Local do corpo', 'Me diz onde vai ser a tattoo, para eu pensar a composição.'],
    ['03', 'Tamanho', 'Uma medida aproximada em centímetros já ajuda no valor.'],
    ['04', 'Orçamento', 'Te respondo no WhatsApp ou no Direct com o valor e as datas livres.'],
    ['05', 'Sinal e data', sinal],
  ]
  return (
    <section id="como-agendar" className="how wrap" aria-label="Como agendar">
      <p className="eyebrow">Processo</p>
      <h2 className="section-title">Como agendar</h2>
      <ol className="how-list">
        {STEPS.map(([n, t, d]) => (
          <li key={n}><span className="how-n">{n}</span><h3>{t}</h3><p>{d}</p></li>
        ))}
      </ol>
      <Link className="btn btn-red" to="/agendar">Pedir orçamento</Link>
    </section>
  )
}
