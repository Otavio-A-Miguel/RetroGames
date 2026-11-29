import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import useAutenticacao from '../hooks/useAutenticacao'

export default function Layout() {
  const { usuario, estaAutenticado, ehAdministrador, sair } = useAutenticacao()
  const navigate = useNavigate()

  async function aoSair() {
    await sair()
    navigate('/')
  }

  return (
    <div className="d-flex flex-column min-vh-100">
      <nav className="navbar navbar-expand-md navbar-dark bg-dark">
        <div className="container">
          <NavLink className="navbar-brand" to="/">RetroGames</NavLink>

          {/* Em tela estreita, o menu vira este botão (JavaScript do Bootstrap). */}
          <button
            className="navbar-toggler"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#menuPrincipal"
            aria-controls="menuPrincipal"
            aria-expanded="false"
            aria-label="Abrir menu"
          >
            <span className="navbar-toggler-icon"></span>
          </button>

          <div className="collapse navbar-collapse" id="menuPrincipal">
            <ul className="navbar-nav me-auto">
              <li className="nav-item">
                <NavLink className="nav-link" to="/" end>Catálogo</NavLink>
              </li>

              {/* Só o administrador vê o menu Administração. */}
              {ehAdministrador && (
                <li className="nav-item dropdown">
                  <button className="nav-link dropdown-toggle" type="button"
                          data-bs-toggle="dropdown" aria-expanded="false">
                    Administração
                  </button>
                  <ul className="dropdown-menu">
                    <li><NavLink className="dropdown-item" to="/admin/jogos">Jogos</NavLink></li>
                    <li><NavLink className="dropdown-item" to="/admin/plataformas">Plataformas</NavLink></li>
                  </ul>
                </li>
              )}
            </ul>

            <ul className="navbar-nav align-items-md-center gap-md-2">
              {estaAutenticado ? (
                <>
                  <li className="nav-item">
                    <span className="navbar-text">Olá, {usuario.nome}</span>
                  </li>
                  <li className="nav-item">
                    <button type="button" className="btn btn-outline-light btn-sm my-2 my-md-0"
                            onClick={aoSair}>
                      Sair
                    </button>
                  </li>
                </>
              ) : (
                <li className="nav-item">
                  <NavLink className="nav-link" to="/login">Entrar</NavLink>
                </li>
              )}
            </ul>
          </div>
        </div>
      </nav>

      <main className="container py-4 flex-grow-1">
        <Outlet />
      </main>

      <footer className="border-top bg-light py-3">
        <div className="container small text-muted">RetroGames · loja de jogos retrô usados</div>
      </footer>
    </div>
  )
}
