import { Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import RotaProtegida from './components/RotaProtegida'
import Catalogo from './pages/Catalogo/Catalogo'
import DetalheJogo from './pages/Catalogo/DetalheJogo'
import Login from './pages/Login/Login'
import Cadastro from './pages/Cadastro/Cadastro'
import Carrinho from './pages/Carrinho/Carrinho'
import MeusPedidos from './pages/Pedidos/MeusPedidos'
import Jogos from './pages/Administracao/Jogos'
import FormularioJogo from './pages/Administracao/FormularioJogo'
import Plataforma from './pages/Auxiliares/Plataforma'
import NaoEncontrada from './pages/NaoEncontrada'
export default function App() {
  
return (
    
<Routes>
      
{/* Todas as páginas aparecem dentro do Layout, no lugar do <Outlet />. */}
      
<Route element={<Layout />}>
        
{/* Rotas públicas */}
        
<Route path="/" element={<Catalogo />} />
        
<Route path="/jogos/:id" element={<DetalheJogo />} />
        
<Route path="/login" element={<Login />} />
        
<Route path="/cadastro" element={<Cadastro />} />
        
{/* Compras: exigem login. Sem sessão, vão ao Login e voltam depois. */}
        
<Route element={<RotaProtegida />}>
          
<Route path="/carrinho" element={<Carrinho />} />
          
<Route path="/meus-pedidos" element={<MeusPedidos />} />
        
</Route>
        
{/* Administração: só para o administrador */}
        
<Route path="/admin" element={<RotaProtegida somenteAdministrador />}>
          
<Route path="jogos" element={<Jogos />} />
          
<Route path="jogos/novo" element={<FormularioJogo />} />
          
<Route path="jogos/:id/editar" element={<FormularioJogo />} />
          
<Route path="plataformas" element={<Plataforma />} />
        
</Route>
        
{/* Qualquer outro endereço */}
        
<Route path="*" element={<NaoEncontrada />} />
      
</Route>
    
</Routes>
  
)
}
