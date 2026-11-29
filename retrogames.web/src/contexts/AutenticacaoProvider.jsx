import { useCallback, useEffect, useMemo, useState } from 'react'
import { autenticacaoApi } from '../api/servicos'
import { AutenticacaoContext } from './autenticacaoContext'
export default function AutenticacaoProvider({ children }) {
  
const [usuario, setUsuario] = useState(null)
  
const [carregando, setCarregando] = useState(true)
  
useEffect(() => {
    
let atual = true
    
autenticacaoApi.usuarioAtual()
      
.then((dados) => { if (atual) setUsuario(dados) })
      
.catch(() => { if (atual) setUsuario(null) })
      
.finally(() => { if (atual) setCarregando(false) })
    
return () => { atual = false }
  
}, [])
  
useEffect(() => {
    
function aoExpirarSessao() {
      
setUsuario(null)
    
}
    
window.addEventListener('sessao:expirada', aoExpirarSessao)
    
return () => window.removeEventListener('sessao:expirada', aoExpirarSessao)
  
}, [])
  
const entrar = useCallback(async (email, senha) => {
    
const dados = await autenticacaoApi.entrar(email, senha)
    
setUsuario(dados)
    
return dados
  
}, [])
  
// C01: o cadastro já devolve o cookie de sessão, então o cliente entra logado.
  
const cadastrar = useCallback(async (nome, email, senha) => {
    
const dados = await autenticacaoApi.cadastrar(nome, email, senha)
    
setUsuario(dados)
    
return dados
  
}, [])
  
const sair = useCallback(async () => {
    
try {
      
await autenticacaoApi.sair()
    
} finally {
      
setUsuario(null)
    
}
  
}, [])
  
const valor = useMemo(() => ({
    
usuario,
    
carregando,
    
estaAutenticado: usuario !== null,
    
ehAdministrador: usuario?.perfil === 'Administrador',
    
entrar,
    
cadastrar,
    
sair,
  
}), [usuario, carregando, entrar, cadastrar, sair])
  
return <AutenticacaoContext.Provider value={valor}>{children}</AutenticacaoContext.Provider>
}
