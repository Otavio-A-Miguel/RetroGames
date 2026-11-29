import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  withCredentials: true,
})

const ROTAS_401_ESPERADO = ['/Autenticacao/eu', '/Autenticacao/login']

api.interceptors.response.use(
  (resposta) => resposta,
  (erro) => {
    const url = erro.config?.url ?? ''
    const esperado = ROTAS_401_ESPERADO.some((rota) => url.includes(rota))
    if (erro.response?.status === 401 && !esperado) {
      window.dispatchEvent(new Event('sessao:expirada'))
    }
    return Promise.reject(erro)
  },
)

export default api
