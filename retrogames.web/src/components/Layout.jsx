import { useEffect } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import useAutenticacao from '../hooks/useAutenticacao'
import useCarrinho from '../hooks/useCarrinho'
import Logo from './Logo'
export default function Layout() {
  
const { usuario, estaAutenticado, ehAdministrador, sair } = useAutenticacao()
  
const { quantidadeTotal, limpar } = useCarrinho()
  
const navigate = useNavigate()
  
const location = useLocation()
  
// No celular, fecha o menu aberto quando o usuário troca de página.
  
useEffect(() => {
    
document.getElementById('menuPrincipal')?.classList.remove('show')
  
}, [location.pathname])
  
async function aoSair() {
    
await sair()
    
limpar()   // o carrinho não passa para quem usar o navegador depois
    
navigate('/')
  
}
  
return (
    
<div className="d-flex flex-column min-vh-100">
      
<a href="#conteudo" className="visually-hidden-focusable pular-conteudo">Pular para o conteúdo</a>
      
<nav className="navbar navbar-expand-lg barra-topo sticky-top" aria-label="Menu principal">
        
<div className="container">
          
<Link className="navbar-brand" to="/" aria-label="RetroGames, página inicial"><Logo /></Link>
          
<div className="d-flex align-items-center gap-2 order-lg-last">
            
{/* Visibilidade do status: o contador do carrinho fica sempre à vista. */}
            
{!ehAdministrador && (
              
<NavLink to="/carrinho" className="btn btn-carrinho position-relative"
                       
aria-label={`Carrinho, ${quantidadeTotal} item(ns)`}>
                
<svg width="20" height="20" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                  
<path d="M0 1.5A.5.5 0 0 1 .5 1H2a.5.5 0 0 1 .485.379L2.89 3H14.5a.5.5 0 0 1 .491.592l-1.5 8A.5.5 0 0 1 13 12H4a.5.5 0 0 1-.491-.408L2.01 3.607 1.61 2H.5a.5.5 0 0 1-.5-.5M5 12a2 2 0 1 0 0 4 2 2 0 0 0 0-4m7 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4" />
                
</svg>
                
<span className="d-none d-sm-inline ms-1">Carrinho</span>
                
{quantidadeTotal > 0 && (
                  
<span className="position-absolute top-0 start-100 translate-middle badge rounded-pill contador">
                    
{quantidadeTotal}
                  
</span>
                
)}
              
</NavLink>
            
)}
            
{/* Em tela estreita, o menu vira este botão (JavaScript do Bootstrap). */}
            
<button className="navbar-toggler" type="button" data-bs-toggle="collapse"
                    
data-bs-target="#menuPrincipal" aria-controls="menuPrincipal"
                    
aria-expanded="false" aria-label="Abrir menu">
              
<span className="navbar-toggler-icon"></span>
            
</button>
          
</div>
          
<div className="collapse navbar-collapse" id="menuPrincipal">
            
<ul className="navbar-nav me-auto">
              
<li className="nav-item">
                
<NavLink className="nav-link" to="/" end>Catálogo</NavLink>
              
</li>
              
{/* C02: o cliente logado vê Meus pedidos; não vê a Administração. */}
              
{estaAutenticado && !ehAdministrador && (
                
<li className="nav-item">
                  
<NavLink className="nav-link" to="/meus-pedidos">Meus pedidos</NavLink>
                
</li>
              
)}
              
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
            
<ul className="navbar-nav align-items-lg-center gap-lg-2 me-lg-3">
              
{estaAutenticado ? (
                
<>
                  
<li className="nav-item">
                    
<span className="navbar-text">Olá, <strong>{usuario.nome}</strong></span>
                  
</li>
                  
<li className="nav-item">
                    
<button type="button" className="btn btn-outline-light btn-sm my-2 my-lg-0" onClick={aoSair}>
                      
Sair
                    
</button>
                  
</li>
                
</>
              
) : (
                
<>
                  
<li className="nav-item">
                    
<NavLink className="nav-link" to="/login">Entrar</NavLink>
                  
</li>
                  
<li className="nav-item">
                    
<NavLink className="nav-link" to="/cadastro">Criar conta</NavLink>
                  
</li>
                
</>
              
)}
            
</ul>
          
</div>
        
</div>
      
</nav>
      
<main id="conteudo" className="container py-4 flex-grow-1">
        
<Outlet />
      
</main>
      
<footer className="rodape py-4">
        
<div className="container d-flex flex-column flex-md-row justify-content-between gap-2 small">
          
<Logo />
          
<span>Loja de jogos retrô usados · Feito com carinho para jogadores de todas as eras</span>
        
</div>
      
</footer>
    
</div>
  
)
}
