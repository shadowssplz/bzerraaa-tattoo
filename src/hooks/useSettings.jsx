import { createContext, useContext } from 'react'
import { getSettings } from '../lib/api'
import { useAsync } from './useAsync'

// Valores usados enquanto o banco não responde (ou se ele falhar)
export const DEFAULT_SETTINGS = {
  nome_artistico: 'Lucas Bezerra', cidade: 'Fortaleza-CE', instagram: 'bzrraa_', whatsapp: '',
  pix_chave: '', pix_nome: '', pix_cidade: 'Fortaleza', agenda_aberta: true, bio: '',
  hero_texto: 'Tatuagem autoral em preto, cinza e vermelho.',
}

const Ctx = createContext(null)

/** Carrega os ajustes uma vez para o site inteiro */
export function SettingsProvider({ children }) {
  const { data, reload } = useAsync(getSettings)
  return <Ctx.Provider value={{ settings: { ...DEFAULT_SETTINGS, ...(data || {}) }, reload }}>{children}</Ctx.Provider>
}

/** Ajustes do site. Fora do provider (ex.: testes de uma página só), busca por conta própria. */
export function useSettings() {
  const ctx = useContext(Ctx)
  const own = useAsync(() => (ctx ? null : getSettings()), [])
  if (ctx) return ctx.settings
  return { ...DEFAULT_SETTINGS, ...(own.data || {}) }
}
