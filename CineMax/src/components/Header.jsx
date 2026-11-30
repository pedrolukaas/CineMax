
import { Link } from 'react-router-dom'
import './Header.css'

function Header() {
  return (
    <header className="header">
      <Link to="/" className="logo">
        <span className="CINE">Cine</span>Max
      </Link>

      <nav>
        <Link to="/">Início</Link>
        <Link to="/catalogo">Catálogo</Link>
      </nav>
    </header>
  )
}

export default Header
