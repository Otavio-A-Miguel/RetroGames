import { useEffect, useState } from 'react'
import { plataformaApi } from '../../api/servicos'
import { obterErrosDosCampos, obterMensagemErro } from '../../api/erros'
import { Carregando, EstadoVazio, MensagemErro } from '../../components/MensagensEstado'
const FORMULARIO_VAZIO = { nome: '', fabricante: '', anoLancamento: '' }
// Lista, inclusão, alteração e exclusão de plataformas (/admin/plataformas).
// A tela não repete as regras: mostra o que a API respondeu.
export default function Plataforma() {
  
const [plataformas, setPlataformas] = useState([])
  
const [carregando, setCarregando] = useState(true)
  
const [erroLista, setErroLista] = useState(null)
  
const [tentativa, setTentativa] = useState(0)
  
const [formulario, setFormulario] = useState(FORMULARIO_VAZIO)
  
const [idEmEdicao, setIdEmEdicao] = useState(null)   // null = incluindo
  
const [salvando, setSalvando] = useState(false)
  
const [errosCampos, setErrosCampos] = useState({})
  
const [erroFormulario, setErroFormulario] = useState(null)
  
const [aviso, setAviso] = useState(null)              // mensagem de sucesso ou de erro da exclusão
  
useEffect(() => {
    
let atual = true
    
plataformaApi.listar()
      
.then((dados) => { if (atual) { setPlataformas(dados); setErroLista(null) } })
      
.catch((e) => { if (atual) setErroLista(obterMensagemErro(e)) })
      
.finally(() => { if (atual) setCarregando(false) })
    
return () => { atual = false }
  
}, [tentativa])
  
function recarregar() {
    
setTentativa((t) => t + 1)
  
}
  
function alterarCampo(evento) {
    
const { name, value } = evento.target
    
setFormulario((anterior) => ({ ...anterior, [name]: value }))
  
}
  
function limparFormulario() {
    
setFormulario(FORMULARIO_VAZIO)
    
setIdEmEdicao(null)
    
setErrosCampos({})
    
setErroFormulario(null)
  
}
  
function editar(plataforma) {
    
setFormulario({
      
nome: plataforma.nome,
      
fabricante: plataforma.fabricante,
      
anoLancamento: String(plataforma.anoLancamento),
    
})
    
setIdEmEdicao(plataforma.id)
    
setErrosCampos({})
    
setErroFormulario(null)
    
setAviso(null)
    
window.scrollTo(0, 0)
  
}
  
async function salvar(evento) {
    
evento.preventDefault()
    
setSalvando(true)
    
setErrosCampos({})
    
setErroFormulario(null)
    
setAviso(null)
    
// Os campos devolvem texto: o ano vai como número.
    
const dados = {
      
nome: formulario.nome.trim(),
      
fabricante: formulario.fabricante.trim(),
      
anoLancamento: Number(formulario.anoLancamento),
    
}
    
try {
      
if (idEmEdicao) {
        
await plataformaApi.alterar(idEmEdicao, dados)
        
setAviso({ tipo: 'success', texto: 'Plataforma alterada.' })
      
} else {
        
await plataformaApi.inserir(dados)
        
setAviso({ tipo: 'success', texto: 'Plataforma incluída.' })
      
}
      
limparFormulario()
      
recarregar()
    
} catch (e) {
      
// 400 código 3: erro embaixo de cada campo. 409 (101): mensagem única.
      
const porCampo = obterErrosDosCampos(e)
      
setErrosCampos(porCampo)
      
if (Object.keys(porCampo).length === 0) {
        
setErroFormulario(obterMensagemErro(e))
      
}
    
} finally {
      
setSalvando(false)
    
}
  
}
  
async function excluir(plataforma) {
    
if (!window.confirm(`Excluir a plataforma "${plataforma.nome}"?`)) {
      
return
    
}
    
setAviso(null)
    
try {
      
await plataformaApi.excluir(plataforma.id)
      
if (idEmEdicao === plataforma.id) {
        
limparFormulario()
      
}
      
setAviso({ tipo: 'success', texto: 'Plataforma excluída.' })
      
recarregar()
    
} catch (e) {
      
// 409 código 102: plataforma com jogos não é excluída.
      
setAviso({ tipo: 'danger', texto: obterMensagemErro(e) })
    
}
  
}
  
function classeCampo(campo) {
    
return `form-control ${errosCampos[campo] ? 'is-invalid' : ''}`
  
}
  
let lista
  
if (carregando) {
    
lista = <Carregando texto="Carregando plataformas..." />
  
} else if (erroLista) {
    
lista = <MensagemErro mensagem={erroLista} aoTentarNovamente={recarregar} />
  
} else if (plataformas.length === 0) {
    
lista = (
      
<EstadoVazio titulo="Nenhuma plataforma cadastrada">
        
<p>Use o formulário para incluir a primeira.</p>
      
</EstadoVazio>
    
)
  
} else {
    
lista = (
      
<div className="table-responsive">
        
<table className="table table-hover align-middle">
          
<thead>
            
<tr>
              
<th>Nome</th>
              
<th>Fabricante</th>
              
<th>Ano</th>
              
<th className="text-end">Ações</th>
            
</tr>
          
</thead>
          
<tbody>
            
{plataformas.map((plataforma) => (
              
<tr key={plataforma.id} className={plataforma.id === idEmEdicao ? 'table-active' : ''}>
                
<td>{plataforma.nome}</td>
                
<td>{plataforma.fabricante}</td>
                
<td>{plataforma.anoLancamento}</td>
                
<td className="text-end text-nowrap">
                  
<button type="button" className="btn btn-outline-primary btn-sm me-2"
                          
onClick={() => editar(plataforma)}>
                    
Editar
                  
</button>
                  
<button type="button" className="btn btn-outline-danger btn-sm"
                          
onClick={() => excluir(plataforma)}>
                    
Excluir
                  
</button>
                
</td>
              
</tr>
            
))}
          
</tbody>
        
</table>
      
</div>
    
)
  
}
  
return (
    
<>
      
<h1 className="h3 mb-3">Plataformas</h1>
      
{aviso && (
        
<div className={`alert alert-${aviso.tipo} alert-dismissible`} role="alert">
          
{aviso.texto}
          
<button type="button" className="btn-close" aria-label="Fechar" onClick={() => setAviso(null)}></button>
        
</div>
      
)}
      
<div className="row g-4">
        
<div className="col-12 col-lg-4">
          
<div className="card">
            
<div className="card-body">
              
<h2 className="h5 mb-3">{idEmEdicao ? 'Alterar plataforma' : 'Nova plataforma'}</h2>
              
{erroFormulario && <div className="alert alert-danger" role="alert">{erroFormulario}</div>}
              
<form onSubmit={salvar} noValidate>
                
<div className="mb-3">
                  
<label htmlFor="nome" className="form-label">Nome</label>
                  
<input id="nome" name="nome" className={classeCampo('nome')}
                         
value={formulario.nome} onChange={alterarCampo} />
                  
<div className="invalid-feedback">{errosCampos.nome}</div>
                
</div>
                
<div className="mb-3">
                  
<label htmlFor="fabricante" className="form-label">Fabricante</label>
                  
<input id="fabricante" name="fabricante" className={classeCampo('fabricante')}
                         
value={formulario.fabricante} onChange={alterarCampo} />
                  
<div className="invalid-feedback">{errosCampos.fabricante}</div>
                
</div>
                
<div className="mb-3">
                  
<label htmlFor="anoLancamento" className="form-label">Ano de lançamento</label>
                  
<input id="anoLancamento" name="anoLancamento" type="number" inputMode="numeric"
                         
className={classeCampo('anoLancamento')}
                         
value={formulario.anoLancamento} onChange={alterarCampo} />
                  
<div className="invalid-feedback">{errosCampos.anoLancamento}</div>
                
</div>
                
<div className="d-flex gap-2">
                  
<button type="submit" className="btn btn-primary" disabled={salvando}>
                    
{salvando ? 'Salvando...' : 'Salvar'}
                  
</button>
                  
{idEmEdicao && (
                    
<button type="button" className="btn btn-outline-secondary" onClick={limparFormulario}
                            
disabled={salvando}>
                      
Cancelar
                    
</button>
                  
)}
                
</div>
              
</form>
            
</div>
          
</div>
        
</div>
        
<div className="col-12 col-lg-8">{lista}</div>
      
</div>
    
</>
  
)
}
