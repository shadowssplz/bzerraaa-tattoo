import { Routes, Route } from 'react-router'
import Header from './components/Header'
import Footer from './components/Footer'
import Home from './pages/Home'
import Portfolio from './pages/Portfolio'
import Stickers from './pages/Stickers'
import Agendar from './pages/Agendar'
import Admin from './pages/Admin'
import NotFound from './pages/NotFound'
import { SettingsProvider, useSettings } from './hooks/useSettings'
import { CartProvider } from './hooks/useCart'
import CartDrawer from './components/CartDrawer'

// Header e rodapé leem Instagram/WhatsApp/cidade dos Ajustes
function Shell() {
  const s = useSettings()
  return (
    <>
      <Header instagram={s.instagram} />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/portfolio" element={<Portfolio />} />
        <Route path="/stickers" element={<Stickers />} />
        <Route path="/agendar" element={<Agendar />} />
        <Route path="/admin/*" element={<Admin />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <CartDrawer />
      <Footer instagram={s.instagram} whatsapp={s.whatsapp} cidade={s.cidade} />
    </>
  )
}

// Casca do site: ajustes + carrinho disponíveis em todas as páginas
export default function App() {
  return (
    <SettingsProvider>
      <CartProvider>
        <Shell />
      </CartProvider>
    </SettingsProvider>
  )
}
