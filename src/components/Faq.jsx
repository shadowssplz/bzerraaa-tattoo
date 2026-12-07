import { useState } from 'react'
import { listFaqs } from '../lib/api'
import { useAsync } from '../hooks/useAsync'
import './Faq.css'

// Perguntas frequentes (editáveis no painel), em sanfona
export default function Faq() {
  const { data } = useAsync(() => listFaqs())
  const [open, setOpen] = useState(null)
  const items = data || []
  if (!items.length) return null
  return (
    <section id="duvidas" className="faq wrap" aria-labelledby="faq-title">
      <p className="eyebrow">Dúvidas</p>
      <h2 id="faq-title" className="section-title">Perguntas frequentes</h2>
      <div className="faq-list">
        {items.map((q) => {
          const isOpen = open === q.id
          return (
            <div key={q.id} className={`faq-item ${isOpen ? 'is-open' : ''}`}>
              <h3>
                <button aria-expanded={isOpen} aria-controls={`faq-${q.id}`} onClick={() => setOpen(isOpen ? null : q.id)}>
                  {q.pergunta}<span aria-hidden="true">{isOpen ? '−' : '+'}</span>
                </button>
              </h3>
              <div id={`faq-${q.id}`} className="faq-a" hidden={!isOpen}><p>{q.resposta}</p></div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
