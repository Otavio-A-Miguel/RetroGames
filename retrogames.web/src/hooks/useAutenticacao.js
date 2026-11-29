import { useContext } from 'react'
import { AutenticacaoContext } from '../contexts/autenticacaoContext'

export default function useAutenticacao() {
  const contexto = useContext(AutenticacaoContext)
  if (!contexto) throw new Error('useAutenticacao precisa ser usado dentro do AutenticacaoProvider.')
  return contexto
}
