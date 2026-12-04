import { useState } from 'react'
import { adminList, adminUpsert, adminDelete, uploadMedia, deleteMedia, publicUrl } from '../lib/api'
import { resizeImage } from '../lib/image'
import { useAsync } from '../hooks/useAsync'
import { alertErr, ConfirmButton } from './Bookings'
import '../components/PortfolioMosaic.css'

// mesma ordem da página inicial: "ordem" crescente, depois as mais novas primeiro
const sortItems = (a) => [...a].sort((x, y) => (x.ordem - y.ordem) || (new Date(y.created_at) - new Date(x.created_at)))

/** Reduz a foto e sobe para public-media/portfolio */
async function sendPhoto(file) {
  const blob = await resizeImage(file)
  return uploadMedia(blob, 'portfolio')
}

// Aba Portfólio: os 7 quadrados da home + as demais fotos
export default function PortfolioAdmin() {
  const { data, loading, error } = useAsync(() => adminList('portfolio_items', { order: 'ordem', ascending: true }))
  const [rows, setRows] = useState(null)
  const [busy, setBusy] = useState('')
  const items = sortItems(rows ?? data ?? [])
  const nextOrdem = () => (items.length ? Math.max(...items.map((i) => i.ordem)) + 1 : 0)

  async function addFiles(files) {
    let list = items
    for (const [n, file] of [...files].entries()) {
      setBusy(`Enviando ${n + 1} de ${files.length}…`)
      try {
        const image_path = await sendPhoto(file)
        const row = await adminUpsert('portfolio_items', { image_path, legenda: '', tags: [], publicado: true, ordem: nextOrdem() + n })
        list = [...list, row]
      } catch (e) { alertErr(`${file.name}: ${e.message || e}`) }
    }
    setRows(list); setBusy('')
  }
  async function replace(item, file) {
    setBusy('Trocando foto…')
    try {
      const image_path = await sendPhoto(file)
      await adminUpsert('portfolio_items', { id: item.id, image_path })
      await deleteMedia(item.image_path)
      setRows(items.map((i) => (i.id === item.id ? { ...i, image_path } : i)))
    } catch (e) { alertErr(e) }
    setBusy('')
  }
  async function patch(item, p) {
    setRows(items.map((i) => (i.id === item.id ? { ...i, ...p } : i)))
    await adminUpsert('portfolio_items', { id: item.id, ...p }).catch(alertErr)
  }
  async function remove(item) {
    await adminDelete('portfolio_items', item.id).catch(alertErr)
    await deleteMedia(item.image_path)
    setRows(items.filter((i) => i.id !== item.id))
  }
  // troca de lugar com o vizinho (renumera a ordem de todos para ficar estável)
  async function move(idx, dir) {
    const j = idx + dir
    if (j < 0 || j >= items.length) return
    const arr = [...items];[arr[idx], arr[j]] = [arr[j], arr[idx]]
    const renum = arr.map((i, n) => ({ ...i, ordem: n }))
    setRows(renum)
    await Promise.all(renum.filter((i, n) => items[n]?.id !== i.id).map((i) => adminUpsert('portfolio_items', { id: i.id, ordem: i.ordem }))).catch(alertErr)
  }

  const slot = (i) => {
    const item = items[i]
    const label = item ? `Trocar foto do quadrado ${i + 1}` : `Adicionar foto no quadrado ${i + 1}`
    return (
      <div key={i} className={`tile t${i + 1} adm-slot ${item && !item.publicado ? 'is-hidden' : ''}`}>
        <input id={`pf-${i}`} type="file" accept="image/*" className="sr-only" aria-label={label}
          onChange={(e) => { const f = e.target.files?.[0]; if (f) (item ? replace(item, f) : addFiles([f])); e.target.value = '' }} />
        {item ? (
          <>
            <img src={publicUrl(item.image_path)} alt={item.legenda || `Foto ${i + 1}`} />
            <div className="adm-slot-bar">
              <label htmlFor={`pf-${i}`}>Trocar</label>
              <button onClick={() => patch(item, { publicado: !item.publicado })}>{item.publicado ? 'Ocultar' : 'Mostrar'}</button>
              <button onClick={() => move(i, -1)} aria-label="Mover para trás">←</button>
              <button onClick={() => move(i, 1)} aria-label="Mover para frente">→</button>
            </div>
          </>
        ) : (
          <label htmlFor={`pf-${i}`} className="adm-slot-empty"><span>＋</span>Adicionar foto<small>JPG ou PNG · até 5 MB</small></label>
        )}
      </div>
    )
  }

  return (
    <div>
      <div className="adm-head">
        <div>
          <h1 className="adm-title">Portfólio</h1>
          <p className="adm-muted">Os 7 quadrados são os mesmos da página inicial. Clique num quadrado para adicionar ou trocar a foto.</p>
        </div>
        <label className="btn btn-blue" htmlFor="pf-multi">＋ Enviar várias fotos</label>
        <input id="pf-multi" type="file" accept="image/*" multiple className="sr-only" aria-label="Enviar várias fotos"
          onChange={(e) => { if (e.target.files?.length) addFiles(e.target.files); e.target.value = '' }} />
      </div>
      {busy && <p className="adm-busy" role="status">{busy}</p>}
      {loading && !rows && <p>Carregando…</p>}
      {error && <p className="error">Erro ao carregar: {error.message}</p>}

      <div className="mosaic adm-mosaic">
        {[0, 1, 2, 3, 4, 5, 6].map(slot)}
        <div className="tile tile-blue"><span className="tile-blue-k">Agenda</span><small>Bloco fixo — muda em Ajustes</small></div>
      </div>

      <h2 className="adm-sub">Todas as fotos ({items.length})</h2>
      <p className="adm-muted">Legenda e tags aparecem na página Portfólio (tags viram filtros, ex.: floral, oriental).</p>
      <div className="adm-photos">
        {items.map((item, i) => (
          <article key={item.id} className={`adm-photo ${item.publicado ? '' : 'is-hidden'}`}>
            <img src={publicUrl(item.image_path)} alt="" />
            <div className="adm-photo-f">
              <span className="adm-muted">#{i + 1}{i < 7 ? ' · na home' : ''}{item.publicado ? '' : ' · oculta'}</span>
              <input aria-label="Legenda" placeholder="Legenda" defaultValue={item.legenda} onBlur={(e) => e.target.value !== item.legenda && patch(item, { legenda: e.target.value })} />
              <input aria-label="Tags" placeholder="tags, separadas, por vírgula" defaultValue={(item.tags || []).join(', ')}
                onBlur={(e) => patch(item, { tags: e.target.value.split(',').map((t) => t.trim().toLowerCase()).filter(Boolean) })} />
              <ConfirmButton onConfirm={() => remove(item)}>Apagar</ConfirmButton>
            </div>
          </article>
        ))}
      </div>
    </div>
  )
}
