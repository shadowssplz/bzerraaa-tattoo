import { useEffect, useState } from 'react'
import { getSettings, updateSettings } from '../lib/api'
import { onlyDigitsPhone, normalizeInstagram } from '../lib/normalize'
import ListEditor from './ListEditor'
import ImageField from './ImageField'
import FaqAdmin from './FaqAdmin'

// Índice da página (como os Ajustes da barbearia): cada item rola até a seção
const SECOES = [
  ['pagina', 'Página inicial'], ['imagens', 'Imagens do site'], ['sobre', 'Quem sou eu'], ['destaques', 'Destaques'],
  ['estilos', 'Estilos'], ['contato', 'Contato e Pix'], ['agendamento', 'Agendamento'], ['faq', 'Perguntas frequentes'],
  ['cuidados', 'Cuidados pós-tattoo'], ['instagram', 'Instagram'],
]

// Campo de texto simples ligado a uma chave dos ajustes
function Campo({ s, setS, k, label, textarea, rows = 4, placeholder }) {
  const id = `st-${k}`
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {textarea
        ? <textarea id={id} rows={rows} value={s[k] || ''} placeholder={placeholder} onChange={(e) => setS({ ...s, [k]: e.target.value })} />
        : <input id={id} value={s[k] || ''} placeholder={placeholder} onChange={(e) => setS({ ...s, [k]: e.target.value })} />}
    </div>
  )
}

// Aba Ajustes: tudo o que aparece no site, organizado por seções
export default function SettingsAdmin() {
  const [s, setS] = useState(null)
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)
  useEffect(() => { getSettings().then(setS).catch((e) => setMsg(e.message)) }, [])
  if (!s) return <p>{msg || 'Carregando…'}</p>

  async function save(e) {
    e?.preventDefault(); setMsg(''); setBusy(true)
    try {
      const { id, updated_at, ...rest } = s
      // listas: tira linhas vazias antes de salvar
      const limpa = (arr, k) => (arr || []).filter((x) => String(x?.[k] || '').trim())
      const estilos = Array.isArray(s.estilos) ? s.estilos : String(s.estilos || '').split(',').map((x) => x.trim()).filter(Boolean)
      const saved = await updateSettings({
        ...rest, estilos,
        destaques: limpa(s.destaques, 'valor'), estilos_info: limpa(s.estilos_info, 'nome'), cuidados: limpa(s.cuidados, 'quando'),
        whatsapp: onlyDigitsPhone(s.whatsapp), instagram: normalizeInstagram(s.instagram),
      })
      setS(saved); setMsg('Salvo ✓ — recarregue o site para ver')
    } catch (ex) { setMsg(`Erro: ${ex.message}`) }
    setBusy(false)
  }
  const Sec = ({ id, title, hint, children }) => (
    <section id={`aj-${id}`} className="card adm-sec">
      <h2 className="adm-sub">{title}</h2>
      {hint && <p className="adm-muted">{hint}</p>}
      {children}
    </section>
  )

  return (
    <form className="adm-settings-page" onSubmit={save}>
      <div className="adm-head">
        <h1 className="adm-title">Ajustes</h1>
        <button className="btn btn-red" disabled={busy}>{busy ? 'Salvando…' : 'Salvar ajustes'}</button>
      </div>
      <nav className="adm-index" aria-label="Seções dos ajustes">
        {SECOES.map(([k, t]) => <a key={k} href={`#aj-${k}`}>{t}</a>)}
      </nav>

      {Sec({ id: 'pagina', title: 'Página inicial', children: (<>
        <div className="adm-settings">
          <Campo s={s} setS={setS} k="nome_artistico" label="Nome no site" />
          <Campo s={s} setS={setS} k="cidade" label="Cidade" />
        </div>
        <Campo s={s} setS={setS} k="hero_texto" label="Frase do topo" />
        <label className="adm-check"><input type="checkbox" checked={!!s.agenda_aberta} onChange={(e) => setS({ ...s, agenda_aberta: e.target.checked })} /> Agenda aberta (desmarque para mostrar "Lista de espera")</label>
      </>) })}

      {Sec({ id: 'imagens', title: 'Imagens do site', hint: 'Troque as artes principais. "Usar a padrão" volta para a arte original.', children: (
        <div className="imgf-grid">
          <ImageField label="Arte do topo" hint="Aparece ao lado do sol vermelho. PNG com fundo transparente fica melhor." value={s.hero_imagem} defaultSrc="/art/crisantemo-hero.png" folder="site" onChange={(v) => setS({ ...s, hero_imagem: v })} />
          <ImageField label="Fundo do site" hint="Fica bem clarinho atrás de todas as páginas." value={s.fundo_imagem} defaultSrc="/art/suminagashi.webp" folder="site" maxPx={2000} onChange={(v) => setS({ ...s, fundo_imagem: v })} />
          <ImageField label="Foto do Quem sou eu" hint="Aparece redonda, sobre o sol." value={s.sobre_foto} defaultSrc="/art/flash-crisantemo.webp" folder="sobre" maxPx={1200} round onChange={(v) => setS({ ...s, sobre_foto: v })} />
        </div>
      ) })}

      {Sec({ id: 'sobre', title: 'Quem sou eu', children: (<>
        <Campo s={s} setS={setS} k="sobre_titulo" label="Título" />
        <Campo s={s} setS={setS} k="sobre_texto" label="Texto de apresentação" textarea rows={5} />
        <div className="field"><label htmlFor="st-estilos">Etiquetas (separe por vírgula)</label>
          <input id="st-estilos" value={Array.isArray(s.estilos) ? s.estilos.join(', ') : (s.estilos || '')} onChange={(e) => setS({ ...s, estilos: e.target.value })} /></div>
        <div className="adm-settings">
          <Campo s={s} setS={setS} k="endereco" label="Endereço do estúdio" />
          <Campo s={s} setS={setS} k="preco_flash" label="Frase de preço" placeholder="Flashes a partir de R$ 150" />
        </div>
      </>) })}

      {Sec({ id: 'destaques', title: 'Destaques', hint: 'A faixa preta logo abaixo do Quem sou eu. Use coisas reais: estilos, preço inicial, cidade…', children: (
        <ListEditor items={s.destaques} onChange={(v) => setS({ ...s, destaques: v })} itemLabel="Destaque" addLabel="＋ Adicionar destaque"
          fields={[{ key: 'valor', label: 'Valor' }, { key: 'legenda', label: 'Legenda' }]} />
      ) })}

      {Sec({ id: 'estilos', title: 'Estilos', hint: 'Cartões com botão "Orçamento". A foto vem do portfólio: use a mesma palavra como tag na foto (ex.: anime).', children: (
        <ListEditor items={s.estilos_info} onChange={(v) => setS({ ...s, estilos_info: v })} itemLabel="Estilo" addLabel="＋ Adicionar estilo"
          fields={[{ key: 'nome', label: 'Nome' }, { key: 'texto', label: 'Descrição', textarea: true }]} />
      ) })}

      {Sec({ id: 'contato', title: 'Contato e Pix', hint: 'O Pix só aparece na loja com a chave preenchida. O botão de WhatsApp só aparece com o número.', children: (
        <div className="adm-settings">
          <Campo s={s} setS={setS} k="whatsapp" label="WhatsApp (com DDD)" />
          <Campo s={s} setS={setS} k="instagram" label="Instagram" />
          <Campo s={s} setS={setS} k="pix_chave" label="Chave Pix" />
          <Campo s={s} setS={setS} k="pix_nome" label="Nome do recebedor do Pix" />
          <Campo s={s} setS={setS} k="pix_cidade" label="Cidade do recebedor do Pix" />
        </div>
      ) })}

      {Sec({ id: 'agendamento', title: 'Agendamento', children: (
        <Campo s={s} setS={setS} k="sinal_texto" label="Texto do sinal (5º passo do Como agendar)" textarea rows={2} />
      ) })}

      {Sec({ id: 'faq', title: 'Perguntas frequentes', hint: 'Cada pergunta salva na hora. Revise as respostas de exemplo com o teu jeito de trabalhar.', children: <FaqAdmin /> })}

      {Sec({ id: 'cuidados', title: 'Cuidados pós-tattoo', hint: 'Linha do tempo na home. Ajuste para o jeito que tu orienta os clientes.', children: (<>
        <ListEditor items={s.cuidados} onChange={(v) => setS({ ...s, cuidados: v })} itemLabel="Cuidado" addLabel="＋ Adicionar etapa"
          fields={[{ key: 'quando', label: 'Quando' }, { key: 'texto', label: 'O que fazer', textarea: true }]} />
        <Campo s={s} setS={setS} k="cuidados_alerta" label="Aviso de alerta" textarea rows={2} />
      </>) })}

      {Sec({ id: 'instagram', title: 'Instagram', children: (
        <p className="adm-muted">Em breve: conectar o token do Instagram para mostrar as postagens e os vídeos dele aqui no site.</p>
      ) })}

      {msg && <p role="status" className="adm-saved">{msg}</p>}
      <button className="btn btn-red adm-save-bottom" disabled={busy}>{busy ? 'Salvando…' : 'Salvar ajustes'}</button>
    </form>
  )
}
