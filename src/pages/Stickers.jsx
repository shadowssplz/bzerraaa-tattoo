import { useSearchParams } from 'react-router'
import { listStickers, publicUrl } from '../lib/api'
import { useAsync } from '../hooks/useAsync'
import { useCart } from '../hooks/useCart'
import { brl } from '../lib/normalize'
import { SAMPLE_STICKERS } from '../lib/samples'
import './Stickers.css'

const TABS = [['', 'Todos'], ['cartela', 'Cartelas'], ['unidade', 'Unidades']]

// Catálogo de stickers: abas, cards e botão de adicionar ao carrinho
export default function Stickers() {
  const [params, setParams] = useSearchParams()
  const tipo = params.get('tipo') || ''
  const cart = useCart()
  const { data, loading, error } = useAsync(() => listStickers())
  const all = data?.length ? data : (loading ? [] : SAMPLE_STICKERS)
  const list = tipo ? all.filter((s) => s.tipo === tipo) : all
  return (
    <main className="wrap stk">
      <div className="stk-head glass">
        <p className="eyebrow">Loja</p>
        <h1 className="section-title">Stickers</h1>
        <p className="stk-sub">Cartelas e stickers individuais com os flashes do Bzerraaa. Pagamento por Pix; retirada ou entrega combinada na conversa.</p>
      </div>
      <div className="stk-tabs" role="tablist" aria-label="Tipo de sticker">
        {TABS.map(([v, t]) => (
          <button key={t} role="tab" aria-selected={tipo === v} onClick={() => setParams(v ? { tipo: v } : {})}>{t}</button>
        ))}
        {cart.count > 0 && <button className="stk-cartbtn" onClick={() => cart.setOpen(true)}>Carrinho ({cart.count})</button>}
      </div>
      {error && <p className="error">Não deu para carregar os stickers agora. Tente de novo em instantes.</p>}
      {!loading && !list.length && <p className="stk-empty">Nenhum sticker nesta categoria por enquanto.</p>}
      <div className="stk-grid">
        {list.map((s) => (
          <article key={s.id} className={`stk-card ${s.disponivel ? '' : 'is-off'}`}>
            <div className="stk-img"><img src={publicUrl(s.image_path)} alt={s.nome} loading="lazy" /></div>
            <div className="stk-info">
              <h2>{s.nome}</h2>
              <p className="stk-kind">{s.tipo === 'cartela' ? 'Cartela' : 'Unidade'}{s.descricao ? ` · ${s.descricao}` : ''}</p>
              <div className="stk-row">
                <span className="stk-price">{brl(s.preco)}</span>
                {s.disponivel && !s.exemplo
                  ? <button className="btn btn-blue" onClick={() => cart.add(s)}>Adicionar</button>
                  : <span className="stk-off">{s.exemplo ? 'Em breve' : 'Esgotado'}</span>}
              </div>
            </div>
          </article>
        ))}
      </div>
    </main>
  )
}
