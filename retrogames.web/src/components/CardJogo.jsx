import { Link } from 'react-router-dom'
import { formatarPreco } from '../lib/formato'
import CapaJogo from './CapaJogo'
// Cartão de um jogo no catálogo: capa, nome, plataforma, preço e um botão.
export default function CardJogo({ jogo }) {
  
const esgotado = jogo.estoque === 0
  
return (
    
<article className="card card-jogo h-100">
      
<Link to={`/jogos/${jogo.id}`} className="text-decoration-none" tabIndex={-1} aria-hidden="true">
        
<CapaJogo nome={jogo.nome} plataforma={jogo.nomePlataforma} />
      
</Link>
      
<div className="card-body d-flex flex-column">
        
<small className="text-body-secondary">{jogo.nomePlataforma} · {jogo.anoLancamento}</small>
        
<h2 className="h6 card-title mt-1 mb-2">{jogo.nome}</h2>
        
<div className="mb-3 d-flex flex-wrap gap-1">
          
<span className="badge rounded-pill badge-condicao">{jogo.descricaoCondicaoJogo}</span>
          
{jogo.generos.map((genero) => (
            
<span key={genero} className="badge rounded-pill badge-genero">{genero}</span>
          
))}
        
</div>
        
<div className="mt-auto d-flex justify-content-between align-items-center">
          
<span className="fs-5 fw-bold preco">{formatarPreco(jogo.preco)}</span>
          
{esgotado && <span className="badge text-bg-danger">Esgotado</span>}
        
</div>
      
</div>
      
<div className="card-footer bg-transparent border-0 pt-0 pb-3">
        
<Link to={`/jogos/${jogo.id}`} className="btn btn-outline-primary w-100">
          
Ver detalhes
        
</Link>
      
</div>
    
</article>
  
)
}
