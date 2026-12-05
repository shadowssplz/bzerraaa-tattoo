import Hero from '../components/Hero'
import PortfolioMosaic from '../components/PortfolioMosaic'
import StickerSpotlight from '../components/StickerSpotlight'
import HowToBook from '../components/HowToBook'
import AboutSection from '../components/AboutSection'
import Testimonials from '../components/Testimonials'
import { listPortfolio, listStickers } from '../lib/api'
import { useAsync } from '../hooks/useAsync'
import { useSettings } from '../hooks/useSettings'
import { useCart } from '../hooks/useCart'
import { SAMPLE_PORTFOLIO, SAMPLE_STICKERS } from '../lib/samples'

// Página inicial: hero (Soka) → mosaico (Latexx) → quem sou eu → sticker em destaque → como agendar → feedbacks
export default function Home() {
  const settings = useSettings()
  const cart = useCart()
  const fotos = useAsync(() => listPortfolio({ limit: 7 }))
  const stickers = useAsync(async () => {
    const destaque = await listStickers({ destaque: true })
    return destaque.length ? destaque : (await listStickers()).filter((s) => s.disponivel).slice(0, 6)
  })
  // Sem conteúdo no painel ainda → mostra os flashes de exemplo
  const items = fotos.data?.length ? fotos.data : (fotos.loading ? [] : SAMPLE_PORTFOLIO)
  const spot = stickers.data?.length ? stickers.data : (stickers.loading ? [] : SAMPLE_STICKERS)
  return (
    <main>
      <Hero settings={settings} />
      <PortfolioMosaic items={items} agendaAberta={settings.agenda_aberta} />
      <AboutSection settings={settings} />
      <StickerSpotlight stickers={spot} onAdd={(s) => cart.add(s)} />
      <HowToBook />
      <Testimonials />
    </main>
  )
}
