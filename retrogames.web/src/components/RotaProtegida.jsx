import { Navigate, Outlet, useLocation } from 'react-router-dom'
import useAutenticacao from '../hooks/useAutenticacao'
import { Carregando } from './MensagensEstado'

// Só melhora a navegação: quem protege de verdade é a API (RS03), que responde 401/403.
export default function RotaProtegida({ somenteAdministrador = false }) {
  const { carregando, estaAutenticado, ehAdministrador } = useAutenticacao()
  const location = useLocation()

  // No F5, espera o GET /eu responder antes de decidir (senão mandaria ao login à toa).
  if (carregando) {
    return <Carregando texto="Verificando sessão..." />
  }

  if (!estaAutenticado) {
    const voltarPara = encodeURIComponent(location.pathname + location.search)
    return <Navigate to={`/login?voltarPara=${voltarPara}`} replace />
  }

  if (somenteAdministrador && !ehAdministrador) {
    return <Navigate to="/" replace />
  }

  return <Outlet />
}
