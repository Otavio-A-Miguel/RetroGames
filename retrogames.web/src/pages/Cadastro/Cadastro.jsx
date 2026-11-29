import { useState } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { obterErrosDosCampos, obterMensagemErro } from '../../api/erros'
import useAutenticacao from '../../hooks/useAutenticacao'
// Mesmo cuidado do Login: só volta para endereços internos.
function destinoSeguro(voltarPara) {
  
if (voltarPara && voltarPara.startsWith('/') && !voltarPara.startsWith('//')) {
    
return voltarPara
  
}
  
return '/'
}
// C01: cadastro de cliente (/cadastro). Ao terminar, o cliente já está logado.
export default function Cadastro() {
  
const { cadastrar, estaAutenticado } = useAutenticacao()
  
const navigate = useNavigate()
  
const [searchParams] = useSearchParams()
  
const voltarPara = searchParams.get('voltarPara')
  
const destino = destinoSeguro(voltarPara)
  
const [formulario, setFormulario] = useState({ nome: '', email: '', senha: '', confirmacao: '' })
  
const [enviando, setEnviando] = useState(false)
  
const [errosCampos, setErrosCampos] = useState({})
  
const [erro, setErro] = useState(null)
  
if (estaAutenticado && !enviando) {
    
return <Navigate to={destino} replace />
  
}
  
function alterarCampo(evento) {
    
const { name, value } = evento.target
    
setFormulario((anterior) => ({ ...anterior, [name]: value }))
  
}
  
async function aoEnviar(evento) {
    
evento.preventDefault()
    
setErro(null)
    
setErrosCampos({})
    
// Prevenção de erro: confere a digitação da senha antes de enviar.
    
if (formulario.senha !== formulario.confirmacao) {
      
setErrosCampos({ confirmacao: 'As senhas não conferem.' })
      
return
    
}
    
setEnviando(true)
    
try {
      
await cadastrar(formulario.nome.trim(), formulario.email.trim(), formulario.senha)
      
navigate(destino, { replace: true })
    
} catch (e) {
      
// 400 código 3: erro por campo. 409 código 106: e-mail já cadastrado.
      
const porCampo = obterErrosDosCampos(e)
      
setErrosCampos(porCampo)
      
if (Object.keys(porCampo).length === 0) {
        
setErro(obterMensagemErro(e))
      
}
      
setEnviando(false)
    
}
  
}
  
function classe(campo) {
    
return `form-control ${errosCampos[campo] ? 'is-invalid' : ''}`
  
}
  
const linkLogin = voltarPara ? `/login?voltarPara=${encodeURIComponent(voltarPara)}` : '/login'
  
return (
    
<div className="row justify-content-center">
      
<div className="col-12 col-sm-10 col-md-7 col-lg-5">
        
<div className="card painel">
          
<div className="card-body p-4">
            
<h1 className="h3 mb-1 text-center">Criar conta</h1>
            
<p className="text-center text-body-secondary mb-4">Cadastre-se para comprar e acompanhar seus pedidos.</p>
            
{erro && <div className="alert alert-danger" role="alert">{erro}</div>}
            
<form onSubmit={aoEnviar} noValidate>
              
<div className="mb-3">
                
<label htmlFor="nome" className="form-label">Nome</label>
                
<input id="nome" name="nome" className={classe('nome')} autoComplete="name" autoFocus
                       
value={formulario.nome} onChange={alterarCampo} />
                
<div className="invalid-feedback">{errosCampos.nome}</div>
              
</div>
              
<div className="mb-3">
                
<label htmlFor="email" className="form-label">E-mail</label>
                
<input id="email" name="email" type="email" className={classe('email')} autoComplete="email"
                       
value={formulario.email} onChange={alterarCampo} />
                
<div className="invalid-feedback">{errosCampos.email}</div>
              
</div>
              
<div className="mb-3">
                
<label htmlFor="senha" className="form-label">Senha</label>
                
<input id="senha" name="senha" type="password" className={classe('senha')}
                       
autoComplete="new-password" aria-describedby="regrasSenha"
                       
value={formulario.senha} onChange={alterarCampo} />
                
<div className="invalid-feedback">{errosCampos.senha}</div>
                
{/* Ajuda e documentação: as regras aparecem antes do erro. */}
                
<div id="regrasSenha" className="form-text">
                  
Pelo menos 8 caracteres, com uma letra e um número.
                
</div>
              
</div>
              
<div className="mb-4">
                
<label htmlFor="confirmacao" className="form-label">Confirme a senha</label>
                
<input id="confirmacao" name="confirmacao" type="password" className={classe('confirmacao')}
                       
autoComplete="new-password" value={formulario.confirmacao} onChange={alterarCampo} />
                
<div className="invalid-feedback">{errosCampos.confirmacao}</div>
              
</div>
              
<div className="d-grid">
                
<button type="submit" className="btn btn-primary btn-lg" disabled={enviando}>
                  
{enviando ? 'Criando conta...' : 'Criar conta'}
                
</button>
              
</div>
            
</form>
            
<p className="text-center mt-4 mb-0">
              
Já tem conta? <Link to={linkLogin}>Entrar</Link>
            
</p>
          
</div>
        
</div>
      
</div>
    
</div>
  
)
}
