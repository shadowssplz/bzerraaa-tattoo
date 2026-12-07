import { createContext, useContext, useEffect } from 'react'
import { getSettings, publicUrl } from '../lib/api'
import { useAsync } from './useAsync'

// Valores usados enquanto o banco não responde (ou se ele falhar)
export const DEFAULT_SETTINGS = {
  nome_artistico: 'Lucas Bezerra', cidade: 'Fortaleza-CE', instagram: 'bzrraa_', whatsapp: '',
  pix_chave: '', pix_nome: '', pix_cidade: 'Fortaleza', agenda_aberta: true, bio: '',
  hero_texto: 'Tatuagem autoral em preto, cinza e vermelho.',
  // "Quem sou eu" (vem da bio do Instagram; o Lucas edita em Ajustes)
  sobre_titulo: 'Quem sou eu',
  sobre_texto: 'Sou o Lucas Bezerra, o Bzerraaa. Tatuo em Fortaleza no traço blackwork, com muita referência de anime e cultura geek. Nos stories tu acompanha os flashes disponíveis, a pokédex e os meus estudos — e aqui no site dá pra pedir orçamento e garantir o teu.',
  sobre_foto: '', estilos: ['Blackwork', 'Anime', 'Geek', 'Linework'],
  endereco: 'Rua Doutor Gilberto Studart, 728 — Fortaleza-CE', preco_flash: 'Flashes a partir de R$ 150',
  // faixa de destaques, estilos, cuidados e sinal (editáveis em Ajustes)
  destaques: [
    { valor: 'Blackwork', legenda: 'anime e geek' }, { valor: 'R$ 150', legenda: 'flashes a partir de' },
    { valor: 'Hora marcada', legenda: 'atendimento com calma' }, { valor: 'Fortaleza', legenda: 'Ceará' },
  ],
  estilos_info: [
    { nome: 'Blackwork', texto: 'Preto sólido, contraste e presença na pele.' },
    { nome: 'Anime', texto: 'Personagens e cenas que marcaram a tua história.' },
    { nome: 'Geek', texto: 'Games, filmes e cultura pop traduzidos em tattoo.' },
    { nome: 'Linework', texto: 'Traço fino, leve e delicado.' },
  ],
  cuidados: [], cuidados_alerta: '', sinal_texto: 'A data é confirmada com um sinal via Pix, descontado do valor final.',
  // imagens do site (vazio = arte padrão)
  hero_imagem: '', fundo_imagem: '',
}

const Ctx = createContext(null)

/** Carrega os ajustes uma vez para o site inteiro */
export function SettingsProvider({ children }) {
  const { data, reload } = useAsync(getSettings)
  // fundo do site (Ajustes → Imagens do site); vazio = suminagashi padrão
  useEffect(() => {
    const url = data?.fundo_imagem ? publicUrl(data.fundo_imagem) : ''
    if (url) document.documentElement.style.setProperty('--marble-url', `url("${url}")`)
    else document.documentElement.style.removeProperty('--marble-url')
  }, [data?.fundo_imagem])
  return <Ctx.Provider value={{ settings: { ...DEFAULT_SETTINGS, ...(data || {}) }, reload }}>{children}</Ctx.Provider>
}

/** Ajustes do site. Fora do provider (ex.: testes de uma página só), busca por conta própria. */
export function useSettings() {
  const ctx = useContext(Ctx)
  const own = useAsync(() => (ctx ? null : getSettings()), [])
  if (ctx) return ctx.settings
  return { ...DEFAULT_SETTINGS, ...(own.data || {}) }
}
