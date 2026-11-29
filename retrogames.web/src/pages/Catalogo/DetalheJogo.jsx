import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { jogoApi } from '../../api/servicos'
import { obterMensagemErro } from '../../api/erros'
import { formatarPreco } from '../../lib/formato'
import { Carregando, MensagemErro } from '../../components/MensagensEstado'
import CapaJogo from '../../components/CapaJogo'
import useCarrinho from '../../hooks/useCarrinho'
import { QUANTIDADE_MAXIMA } from '../../contexts/CarrinhoProvider'
export default function DetalheJogo() {
  
const { id } = useParams()   // /jogos/7 → "7"
  
const idValido = /^\d+$/.test(id)
  
const { itens, adicionar } = useCarrinho()
  
const [jogo, setJogo] = useState(null)
  
const [carregando, setCarregando] = useState(idValido)
  
const [erro, setErro] = useState(idValido ? null : { mensagem: 'Jogo não encontrado.', podeTentar: false })
  
const [tentativa, setTentativa] = useState(0)
  
const [quantidade, setQuantidade] = useState(1)
  
const [adicionado, setAdicionado] = useState(false)
  
useEffect(() => {
    
// /jogos/abc nem chega à API: só números são ids válidos.
    
if (!idValido) return
    
let atual = true
    
jogoApi.buscarPorId(id)
      
.then((dados) => { if (atual) { setJogo(dados); setErro(null) } })
      
.catch((e) => {
        
if (atual) {
          
// 404 (inexistente ou inativo): tentar de novo não adianta.
          
setErro({ mensagem: obterMensagemErro(e), podeTentar: e?.response?.status !== 404 })
        
}
      
})
      
.finally(() => { if (atual) setCarregando(false) })
    
return () => { atual = false }
  
}, [id, idValido, tentativa])
  
const voltar = <Link to="/" className="btn btn-link px-0 mb-3">← Voltar ao catálogo</Link>
  
if (carregando) {
    
return <>{voltar}<Carregando texto="Carregando jogo..." /></>
  
}
  
if (erro) {
    
return (
      
<>
        
{voltar}
        
<MensagemErro
          
mensagem={erro.mensagem}
          
aoTentarNovamente={erro.podeTentar ? () => { setCarregando(true); setTentativa((t) => t + 1) } : undefined}
        
/>
      
</>
    
)
  
}
  
const esgotado = jogo.estoque === 0
  
const noCarrinho = itens.find((i) => i.idJogo === jogo.id)?.quantidade ?? 0
  
const maximo = Math.max(0, Math.min(QUANTIDADE_MAXIMA, jogo.estoque) - noCarrinho)
  
function aoAdicionar() {
    
adicionar(jogo, quantidade)
    
setAdicionado(true)
    
setQuantidade(1)
  
}
  
return (
    
<>
      
{voltar}
      
<div className="row g-4">
        
<div className="col-12 col-md-5 col-lg-4">
          
<CapaJogo nome={jogo.nome} plataforma={jogo.nomePlataforma} />
        
</div>
        
<div className="col-12 col-md-7 col-lg-5">
          
<small className="text-body-secondary">{jogo.nomePlataforma}</small>
          
<h1 className="h3">{jogo.nome}</h1>
          
<p className="text-body-secondary">{jogo.anoLancamento} · {jogo.descricaoCondicaoJogo}</p>
          
<div className="mb-3 d-flex flex-wrap gap-1">
            
{jogo.generos.map((genero) => (
              
<span key={genero.id} className="badge rounded-pill badge-genero">{genero.nome}</span>
            
))}
          
</div>
          
{/* Descrição é opcional (ds_jogo aceita NULL): nunca mostra "null". */}
          
{jogo.descricao
            
? <p>{jogo.descricao}</p>
            
: <p className="text-body-secondary fst-italic">Sem descrição.</p>}
        
</div>
        
<div className="col-12 col-lg-3">
          
<div className="card painel">
            
<div className="card-body">
              
<p className="h3 mb-2 preco">{formatarPreco(jogo.preco)}</p>
              
{esgotado
                
? <span className="badge text-bg-danger">Esgotado</span>
                
: <p className="estoque-ok mb-3">{jogo.estoque} em estoque</p>}
              
{/* Prevenção de erros: jogo esgotado não pode ir para o carrinho. */}
              
{!esgotado && maximo > 0 && (
                
<>
                  
<label htmlFor="quantidade" className="form-label small">Quantidade</label>
                  
<select id="quantidade" className="form-select mb-3" value={quantidade}
                          
onChange={(e) => setQuantidade(Number(e.target.value))}>
                    
{Array.from({ length: maximo }, (_, i) => i + 1).map((n) => (
                      
<option key={n} value={n}>{n}</option>
                    
))}
                  
</select>
                  
<div className="d-grid">
                    
<button type="button" className="btn btn-primary" onClick={aoAdicionar}>
                      
Adicionar ao carrinho
                    
</button>
                  
</div>
                
</>
              
)}
              
{!esgotado && maximo === 0 && (
                
<p className="small text-body-secondary mb-0">
                  
Você já tem o máximo permitido deste jogo no carrinho.
                
</p>
              
)}
              
{adicionado && (
                
<div className="alert alert-success mt-3 mb-0 py-2 small" role="status">
                  
Adicionado ao carrinho! <Link to="/carrinho" className="alert-link">Ver carrinho</Link>
                
</div>
              
)}
            
</div>
          
</div>
        
</div>
      
</div>
    
</>
  
)
}
