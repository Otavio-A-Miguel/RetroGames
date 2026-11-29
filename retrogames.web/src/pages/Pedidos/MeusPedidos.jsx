import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { pedidoApi } from '../../api/servicos'
import { obterMensagemErro } from '../../api/erros'
import { formatarDataHora, formatarPreco } from '../../lib/formato'
import { Carregando, EstadoVazio, MensagemErro } from '../../components/MensagensEstado'
// Cor do selo de cada situação (sempre a mesma em todas as telas).
const COR_SITUACAO = {
  
1: 'text-bg-warning',    // Pendente
  
2: 'text-bg-info',       // Pago
  
3: 'text-bg-success',    // Enviado
  
4: 'text-bg-secondary',  // Cancelado
}
// C05: pedidos do cliente logado (/meus-pedidos), do mais recente para o mais antigo.
export default function MeusPedidos() {
  
const location = useLocation()
  
const idPedidoCriado = location.state?.idPedidoCriado
  
const [pedidos, setPedidos] = useState([])
  
const [carregando, setCarregando] = useState(true)
  
const [erro, setErro] = useState(null)
  
const [tentativa, setTentativa] = useState(0)
  
useEffect(() => {
    
let atual = true
    
pedidoApi.listarMeus()
      
.then((dados) => { if (atual) { setPedidos(dados); setErro(null) } })
      
.catch((e) => { if (atual) setErro(obterMensagemErro(e)) })
      
.finally(() => { if (atual) setCarregando(false) })
    
return () => { atual = false }
  
}, [tentativa])
  
let conteudo
  
if (carregando) {
    
conteudo = <Carregando texto="Carregando seus pedidos..." />
  
} else if (erro) {
    
conteudo = <MensagemErro mensagem={erro} aoTentarNovamente={() => { setCarregando(true); setTentativa((t) => t + 1) }} />
  
} else if (pedidos.length === 0) {
    
conteudo = (
      
<EstadoVazio titulo="Você ainda não fez nenhum pedido">
        
<p>Quando você finalizar uma compra, ela aparece aqui.</p>
        
<Link to="/" className="btn btn-primary">Ver o catálogo</Link>
      
</EstadoVazio>
    
)
  
} else {
    
conteudo = (
      
<div className="d-grid gap-3">
        
{pedidos.map((pedido) => (
          
<article key={pedido.id} className={`card painel ${pedido.id === idPedidoCriado ? 'border-primary' : ''}`}>
            
<div className="card-header d-flex flex-wrap justify-content-between align-items-center gap-2">
              
<div>
                
<h2 className="h6 mb-0">Pedido nº {pedido.id}</h2>
                
<small className="text-body-secondary">{formatarDataHora(pedido.data)}</small>
              
</div>
              
<span className={`badge ${COR_SITUACAO[pedido.idSituacaoPedido] ?? 'text-bg-secondary'}`}>
                
{pedido.descricaoSituacaoPedido}
              
</span>
            
</div>
            
<div className="card-body">
              
<div className="table-responsive">
                
<table className="table table-sm align-middle mb-0">
                  
<thead>
                    
<tr>
                      
<th>Jogo</th>
                      
<th className="text-end">Qtd.</th>
                      
<th className="text-end">Preço pago</th>
                      
<th className="text-end">Subtotal</th>
                    
</tr>
                  
</thead>
                  
<tbody>
                    
{pedido.itens.map((item) => (
                      
<tr key={item.idJogo}>
                        
<td>{item.nomeJogo}</td>
                        
<td className="text-end">{item.quantidade}</td>
                        
<td className="text-end text-nowrap">{formatarPreco(item.valorUnitario)}</td>
                        
<td className="text-end text-nowrap">{formatarPreco(item.valorUnitario * item.quantidade)}</td>
                      
</tr>
                    
))}
                  
</tbody>
                
</table>
              
</div>
            
</div>
            
<div className="card-footer d-flex justify-content-end gap-2 fw-bold">
              
<span>Total:</span>
              
<span className="preco">{formatarPreco(pedido.total)}</span>
            
</div>
          
</article>
        
))}
      
</div>
    
)
  
}
  
return (
    
<>
      
<h1 className="h3 mb-3">Meus pedidos</h1>
      
{idPedidoCriado && (
        
<div className="alert alert-success" role="status">
          
Compra finalizada! Seu pedido nº {idPedidoCriado} foi registrado e está <strong>Pendente</strong>.
        
</div>
      
)}
      
{conteudo}
    
</>
  
)
}
