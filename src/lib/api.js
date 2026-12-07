// Todas as chamadas ao banco num lugar só (as telas importam daqui; os testes mockam este arquivo)
import { supabase } from './supabase'

// Lança o erro do Supabase com a mensagem em português que veio do banco
const ok = ({ data, error }) => { if (error) throw new Error(error.message); return data }

const MEDIA = 'public-media'
const REFS = 'referencias'

/** URL pública de uma imagem do bucket public-media. Caminhos que começam com "/" são arquivos do próprio site. */
export function publicUrl(path) {
  if (!path) return ''
  if (path.startsWith('/') || path.startsWith('http')) return path
  return supabase.storage.from(MEDIA).getPublicUrl(path).data.publicUrl
}

// ---------- Público ----------
export async function getSettings() {
  return ok(await supabase.from('settings').select('*').eq('id', 1).single())
}

export async function listPortfolio({ limit } = {}) {
  let q = supabase.from('portfolio_items').select('*').eq('publicado', true)
    .order('ordem', { ascending: true }).order('created_at', { ascending: false })
  if (limit) q = q.limit(limit)
  return ok(await q)
}

export async function listStickers({ tipo, destaque } = {}) {
  let q = supabase.from('stickers').select('*').order('ordem').order('created_at', { ascending: false })
  if (tipo) q = q.eq('tipo', tipo)
  if (destaque) q = q.eq('destaque', true)
  return ok(await q)
}

/** Envia as fotos de referência e cria o pedido de agendamento. Devolve { id }. */
export async function createBooking(data, files = []) {
  const referencias = []
  for (const file of files) {
    const ext = (file.type?.split('/')[1] || 'jpg').replace('jpeg', 'jpg')
    const path = `pedidos/${crypto.randomUUID()}.${ext}`
    ok(await supabase.storage.from(REFS).upload(path, file, { contentType: file.type || 'image/jpeg' }))
    referencias.push(path)
  }
  const id = ok(await supabase.rpc('create_booking', { p: { ...data, referencias } }))
  return { id }
}

export async function setBookingChannel(id, canal) {
  ok(await supabase.rpc('set_booking_channel', { p_id: id, p_canal: canal }))
}

/** Cria o pedido de stickers; o banco recalcula preços e total. Devolve { id, total, itens }. */
export async function createOrder({ nome, whatsapp, entrega, endereco, itens }) {
  return ok(await supabase.rpc('create_order', {
    p: { nome, whatsapp, entrega, endereco, itens: itens.map(({ id, qtd }) => ({ id, qtd })) },
  }))
}

// ---------- Admin ----------
export async function adminList(table, { order = 'created_at', ascending = false } = {}) {
  return ok(await supabase.from(table).select('*').order(order, { ascending }))
}

export async function adminUpsert(table, row) {
  if (row.id) {
    const { id, ...rest } = row
    return ok(await supabase.from(table).update(rest).eq('id', id).select().single())
  }
  return ok(await supabase.from(table).insert(row).select().single())
}

export async function adminDelete(table, id) {
  ok(await supabase.from(table).delete().eq('id', id))
}

export async function updateSettings(patch) {
  return ok(await supabase.from('settings').update({ ...patch, updated_at: new Date().toISOString() }).eq('id', 1).select().single())
}

/** Sobe uma imagem já redimensionada para public-media/<pasta>/ e devolve o caminho */
export async function uploadMedia(file, folder) {
  const path = `${folder}/${crypto.randomUUID()}.webp`
  ok(await supabase.storage.from(MEDIA).upload(path, file, { contentType: file.type || 'image/webp' }))
  return path
}

export async function deleteMedia(path) {
  if (path && !path.startsWith('/')) await supabase.storage.from(MEDIA).remove([path])
}

/** Link temporário (60 s) para ver uma foto de referência do cliente */
export async function signedRefUrl(path) {
  return ok(await supabase.storage.from(REFS).createSignedUrl(path, 60)).signedUrl
}

// ---------- Login ----------
export const signIn = (email, password) => supabase.auth.signInWithPassword({ email, password })
export const signOut = () => supabase.auth.signOut()
export async function getMyRole() {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null
  const { data } = await supabase.from('profiles').select('role').eq('id', user.id).single()
  return data?.role ?? 'cliente'
}

/** Avisa quando a pessoa entra ou sai. Devolve a função para parar de ouvir. */
export function onAuthChange(cb) {
  const { data } = supabase.auth.onAuthStateChange(() => cb())
  return () => data.subscription.unsubscribe()
}

// ---------- Feedbacks ----------
/** Feedbacks aprovados (o banco só devolve os publicados para o público) */
export async function listDepoimentos({ limit = 12 } = {}) {
  return ok(await supabase.from('depoimentos').select('id,nome,instagram,texto,nota,foto_path,created_at')
    .eq('publicado', true).order('created_at', { ascending: false }).limit(limit))
}

/** Cliente envia um feedback: entra como pendente até o Lucas aprovar */
export async function createDepoimento({ nome, instagram, texto, nota }) {
  const id = ok(await supabase.rpc('create_depoimento', { p: { nome, instagram, texto, nota } }))
  return { id }
}

// ---------- Flashes e perguntas frequentes ----------
/** Flashes que ainda não foram tatuados (disponíveis e reservados), na ordem do painel */
export async function listFlashes() {
  return ok(await supabase.from('flashes').select('*').neq('status', 'tatuado').order('ordem').order('created_at', { ascending: false }))
}

/** Perguntas frequentes publicadas */
export async function listFaqs() {
  return ok(await supabase.from('faqs').select('id,pergunta,resposta').eq('publicado', true).order('ordem'))
}
