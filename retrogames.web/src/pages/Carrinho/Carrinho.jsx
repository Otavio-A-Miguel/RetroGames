import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { jogoApi, pedidoApi } from '../../api/servicos'
import { obterMensagemErro } from '../../api/erros'
import { formatarPreco } from '../../lib/formato'
import useCarrinho from '../../hooks/useCarrinho'
import { QUANTIDADE_MAXIMA } from '../../contexts/CarrinhoProvider'
import { EstadoVazio } from '../../components/MensagensEstado'
import CapaJogo from '../../components/CapaJogo'
// C03 e C04: carrinho (/carrinho) e finalização da compra.
export default function Carrinho() {
  
const { itens, total, quantidadeTotal, alterarQuantidade, atualizarJogo, remover, limpar } = useCarrinho()
  
const navigate = useNavigate()
  
const [indisponiveis, setIndisponiveis] = useState([])   // ids que a API não encontrou
  
const [finalizando, setFinalizando] = useState(false)
  
const [erro, setErro] = useState(null)
  
// Ao abrir, confere preço e estoque atuais de cada jogo (o carrinho pode estar velho).
  
const idsNoCarrinho = itens.map((i) => i.idJogo).join(',')
  
useEffect(() => {
    
if (!idsNoCarrinho) return
    
let atual = true
    
Promise.allSettled(idsNoCarrinho.split(',').map((id) => jogoApi.buscarPorId(id)))
      
.then((resultados) => {
        
if (!atual) return
        
const semJogo = []
        
resultados.forEach((resultado, indice) => {
          
const id = Number(idsNoCarrinho.split(',')[indice])
          
if (resultado.status === 'fulfilled') {
            
atualizarJogo(resultado.value)
          
} else if (resultado.reason?.response?.status === 404) {
            
semJogo.push(id)
          
}
        
})
        
setIndisponiveis(semJogo)
      
})
    
return () => { atual = false }
    
// Só quando muda a lista de jogos, não a cada quantidade.
    
// eslint-disable-next-line react-hooks/exhaustive-deps
  
}, [idsNoCarrinho])
  
async function finalizar() {
    
setFinalizando(true)
    
setErro(null)
    
try {
      
const pedido = await pedidoApi.inserir(
        
itens.map((i) => ({ idJogo: i.idJogo, quantidade: i.quantidade })),
      
)
      
limpar()
      
navigate('/meus-pedidos', { state: { idPedidoCriado: pedido.id } })
    
} catch (e) {
      
// 400 (110) jogo indisponível; 409 (111) estoque insuficiente; 400 (3) quantidade.
      
setErro(obterMensagemErro(e))
      
setFinalizando(false)
    
}
  
}
  
if (itens.length === 0) {
    
return (
      
<EstadoVazio titulo="Seu carrinho está vazio">
        
<p>Escolha um jogo no catálogo e clique em "Adicionar ao carrinho".</p>
        
<Link to="/" className="btn btn-primary">Ver o catálogo</Link>
      
</EstadoVazio>
    
)
  
}
  
const temProblema = itens.some((i) => indisponiveis.includes(i.idJogo) || i.estoque === 0 || i.quantidade > i.estoque)
  
return (
    
<>
      
<h1 className="h3 mb-3">Carrinho</h1>
      
{erro && (
        
<div className="alert alert-danger" role="alert">
          
{erro} Confira as quantidades abaixo ou remova o item.
        
</div>
      
)}
      
<div className="row g-4">
        
<div className="col-12 col-lg-8">
          
<ul className="list-unstyled d-grid gap-3 mb-0">
            
{itens.map((item) => {
              
const semJogo = indisponiveis.includes(item.idJogo)
              
const esgotado = !semJogo && item.estoque === 0
              
const acimaDoEstoque = !semJogo && !esgotado && item.quantidade > item.estoque
              
const maximo = Math.min(QUANTIDADE_MAXIMA, Math.max(1, item.estoque))
              
return (
                
<li key={item.idJogo} className="card painel">
                  
<div className="card-body d-flex flex-column flex-sm-row gap-3 align-items-sm-center">
                    
<CapaJogo nome={item.nome} plataforma={item.nomePlataforma} pequena />
                    
<div className="flex-grow-1">
                      
<Link to={`/jogos/${item.idJogo}`} className="fw-semibold link-body-emphasis text-decoration-none">
                        
{item.nome}
                      
</Link>
                      
<div className="small text-body-secondary">{item.nomePlataforma}</div>
                      
<div className="small">{formatarPreco(item.preco)} cada</div>
                      
{semJogo && <div className="small text-danger">Este jogo não está mais disponível.</div>}
                      
{esgotado && <div className="small text-danger">Esgotado no momento.</div>}
                      
{acimaDoEstoque && (
                        
<div className="small text-danger">Só há {item.estoque} em estoque.</div>
                      
)}
                    
</div>
                    
<div className="d-flex align-items-center gap-2">
                      
<label htmlFor={`qtd-${item.idJogo}`} className="visually-hidden">Quantidade de {item.nome}</label>
                      
<select id={`qtd-${item.idJogo}`} className="form-select form-select-sm w-auto"
                              
value={item.quantidade} disabled={semJogo || esgotado}
                              
onChange={(e) => alterarQuantidade(item.idJogo, e.target.value)}>
                        
{Array.from({ length: maximo }, (_, i) => i + 1).map((n) => (
                          
<option key={n} value={n}>{n}</option>
                        
))}
                      
</select>
                      
<span className="fw-bold preco text-nowrap ms-2">
                        
{formatarPreco(item.preco * item.quantidade)}
                      
</span>
                    
</div>
                    
<button type="button" className="btn btn-outline-danger btn-sm"
                            
onClick={() => remover(item.idJogo)} aria-label={`Remover ${item.nome}`}>
                      
Remover
                    
</button>
                  
</div>
                
</li>
              
)
            
})}
          
</ul>
          
<Link to="/" className="btn btn-link px-0 mt-3">← Continuar comprando</Link>
        
</div>
        
{/* Reconhecer em vez de lembrar: resumo antes de confirmar. */}
        
<div className="col-12 col-lg-4">
          
<div className="card painel resumo-pedido">
            
<div className="card-body">
              
<h2 className="h5">Resumo</h2>
              
<div className="d-flex justify-content-between">
                
<span>{quantidadeTotal} item(ns)</span>
                
<span>{formatarPreco(total)}</span>
              
</div>
              
<hr />
              
<div className="d-flex justify-content-between fs-5 fw-bold mb-3">
                
<span>Total</span>
                
<span className="preco">{formatarPreco(total)}</span>
              
</div>
              
<div className="d-grid">
                
<button type="button" className="btn btn-primary btn-lg" onClick={finalizar}
                        
disabled={finalizando || temProblema}>
                  
{finalizando ? 'Finalizando...' : 'Finalizar compra'}
                
</button>
              
</div>
              
{temProblema && (
                
<p className="small text-danger mt-2 mb-0">Ajuste ou remova os itens destacados para continuar.</p>
              
)}
              
<p className="small text-body-secondary mt-3 mb-0">
                
O valor final é confirmado pela loja no momento da compra.
              
</p>
            
</div>
          
</div>
        
</div>
      
</div>
    
</>
  
)
}
