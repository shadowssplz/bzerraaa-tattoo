import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import App from './App'

// Toda rota mostra o header com o nome do Lucas
describe('App', () => {
  it.each(['/', '/portfolio', '/stickers', '/agendar', '/admin'])('renderiza o nome no header em %s', (r) => {
    render(<MemoryRouter initialEntries={[r]}><App /></MemoryRouter>)
    expect(screen.getByRole('banner')).toHaveTextContent('Lucas Bezerra')
  })
  it('mostra 404 em rota desconhecida', () => {
    render(<MemoryRouter initialEntries={['/xyz']}><App /></MemoryRouter>)
    expect(screen.getByText('Página não encontrada')).toBeInTheDocument()
  })
})
