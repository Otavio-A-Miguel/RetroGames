import { useState } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { obterMensagemErro } from '../../api/erros'
import useAutenticacao from '../../hooks/useAutenticacao'
// Só aceita destinos internos ("/admin/jogos"). Evita que um link malicioso
// leve o usuário para outro site depois do login (open redirect).
function destinoSeguro(voltarPara) {
  
if (voltarPara && voltarPara.startsWith('/') && !voltarPara.startsWith('//')) {
    
return voltarPara
  
}
  
return '/'
}
export default function Login() {
  
const { entrar, estaAutenticado } = useAutenticacao()
  
const navigate = useNavigate()
  
const [searchParams] = useSearchParams()
  
const voltarPara = searchParams.get('voltarPara')
  
const destino = destinoSeguro(voltarPara)
  
const [email, setEmail] = useState('')
  
const [senha, setSenha] = useState('')
  
const [enviando, setEnviando] = useState(false)
  
const [erro, setErro] = useState(null)
  
// Quem já está logado não precisa ver o formulário.
  
if (estaAutenticado && !enviando) {
    
return <Navigate to={destino} replace />
  
}
  
async function aoEnviar(evento) {
    
evento.preventDefault()
    
setEnviando(true)
    
setErro(null)
    
try {
      
await entrar(email.trim(), senha)
      
navigate(destino, { replace: true })
    
} catch (e) {
      
// 401 (código 6): "E-mail ou senha inválidos." vem pronto da API.
      
setErro(obterMensagemErro(e))
      
setEnviando(false)
    
}
  
}
  
const linkCadastro = voltarPara ? `/cadastro?voltarPara=${encodeURIComponent(voltarPara)}` : '/cadastro'
  
return (
    
<div className="row justify-content-center">
      
<div className="col-12 col-sm-10 col-md-6 col-lg-4">
        
<div className="card painel">
          
<div className="card-body p-4">
            
<h1 className="h3 mb-1 text-center">Entrar</h1>
            
<p className="text-center text-body-secondary mb-4">Bem-vindo de volta, jogador!</p>
            
{erro && <div className="alert alert-danger" role="alert">{erro}</div>}
            
<form onSubmit={aoEnviar} noValidate>
              
<div className="mb-3">
                
<label htmlFor="email" className="form-label">E-mail</label>
                
<input id="email" type="email" className="form-control" autoComplete="email"
                       
required autoFocus value={email} onChange={(e) => setEmail(e.target.value)} />
              
</div>
              
<div className="mb-4">
                
<label htmlFor="senha" className="form-label">Senha</label>
                
<input id="senha" type="password" className="form-control" autoComplete="current-password"
                       
required value={senha} onChange={(e) => setSenha(e.target.value)} />
              
</div>
              
<div className="d-grid">
                
<button type="submit" className="btn btn-primary btn-lg" disabled={enviando}>
                  
{enviando ? 'Entrando...' : 'Entrar'}
                
</button>
              
</div>
            
</form>
            
<p className="text-center mt-4 mb-0">
              
Ainda não tem conta? <Link to={linkCadastro}>Cadastre-se</Link>
            
</p>
          
</div>
        
</div>
      
</div>
    
</div>
  
)
}
