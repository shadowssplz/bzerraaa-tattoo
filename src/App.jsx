import { Routes, Route } from 'react-router'
import Header from './components/Header'
import Footer from './components/Footer'
import Home from './pages/Home'
import Portfolio from './pages/Portfolio'
import Stickers from './pages/Stickers'
import Agendar from './pages/Agendar'
import Admin from './pages/Admin'
import NotFound from './pages/NotFound'

// Casca do site: header + rotas + rodapé
export default function App() {
  return (
    <>
      <Header />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/portfolio" element={<Portfolio />} />
        <Route path="/stickers" element={<Stickers />} />
        <Route path="/agendar" element={<Agendar />} />
        <Route path="/admin/*" element={<Admin />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <Footer />
    </>
  )
}
