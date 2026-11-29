import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { jogoApi } from '../../api/servicos'
import { obterMensagemErro } from '../../api/erros'
import { formatarPreco } from '../../lib/formato'
import Paginacao from '../../components/Paginacao'
import { Carregando, EstadoVazio, MensagemErro } from '../../components/MensagensEstado'

const TAMANHO_PAGINA = 10

// Lista de jogos da administração (/admin/jogos). Mostra também os inativos (RN04).
export default function Jogos() {
  const [searchParams, setSearchParams] = useSearchParams()
  const busca = searchParams.get('busca') ?? ''
  const pagina = Number(searchParams.get('pagina')) || 1

  const [termo, setTermo] = useState(busca)
  const [resultado, setResultado] = useState(null)
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState(null)
  const [aviso, setAviso] = useState(null)
  const [tentativa, setTentativa] = useState(0)

  useEffect(() => {
    let atual = true
    jogoApi.listar({
      busca: busca || undefined,
      pagina,
      tamanhoPagina: TAMANHO_PAGINA,
      incluirInativos: true,   // só tem efeito para o administrador: a API confere o perfil
    })
      .then((dados) => { if (atual) { setResultado(dados); setErro(null) } })
      .catch((e) => { if (atual) setErro(obterMensagemErro(e)) })
      .finally(() => { if (atual) setCarregando(false) })
    return () => { atual = false }
  }, [busca, pagina, tentativa])

  function aoBuscar(evento) {
    evento.preventDefault()
    const novos = new URLSearchParams()
    if (termo.trim()) {
      novos.set('busca', termo.trim())
    }
    setCarregando(true)
    setSearchParams(novos)
  }

  function mudarPagina(numero) {
    const novos = new URLSearchParams(searchParams)
    if (numero > 1) {
      novos.set('pagina', String(numero))
    } else {
      novos.delete('pagina')
    }
    setCarregando(true)
    setSearchParams(novos)
    window.scrollTo(0, 0)
  }

  async function desativar(jogo) {
    if (!window.confirm(`Desativar o jogo "${jogo.nome}"? Ele sai do catálogo, mas continua aqui como Inativo.`)) {
      return
    }
    setAviso(null)
    try {
      await jogoApi.desativar(jogo.id)
      setAviso({ tipo: 'success', texto: `"${jogo.nome}" foi desativado.` })
      setTentativa((t) => t + 1)
    } catch (e) {
      setAviso({ tipo: 'danger', texto: obterMensagemErro(e) })
    }
  }

  let conteudo
  if (carregando && !resultado) {
    conteudo = <Carregando texto="Carregando jogos..." />
  } else if (erro) {
    conteudo = <MensagemErro mensagem={erro} aoTentarNovamente={() => setTentativa((t) => t + 1)} />
  } else if (!resultado || resultado.itens.length === 0) {
    conteudo = (
      <EstadoVazio titulo="Nenhum jogo encontrado">
        <p>Tente outra busca ou cadastre um jogo novo.</p>
      </EstadoVazio>
    )
  } else {
    conteudo = (
      <>
        <p className="text-muted small">{resultado.totalItens} jogo(s)</p>
        <div className="table-responsive">
          <table className="table table-hover align-middle">
            <thead>
              <tr>
                <th>Nome</th>
                <th>Plataforma</th>
                <th className="text-end">Preço</th>
                <th className="text-end">Estoque</th>
                <th>Situação</th>
                <th className="text-end">Ações</th>
              </tr>
            </thead>
            <tbody>
              {resultado.itens.map((jogo) => (
                <tr key={jogo.id} className={jogo.ativo ? '' : 'text-muted'}>
                  <td>{jogo.nome}</td>
                  <td>{jogo.nomePlataforma}</td>
                  <td className="text-end text-nowrap">{formatarPreco(jogo.preco)}</td>
                  <td className="text-end">{jogo.estoque}</td>
                  <td>
                    {jogo.ativo
                      ? <span className="badge text-bg-success">Ativo</span>
                      : <span className="badge text-bg-secondary">Inativo</span>}
                  </td>
                  <td className="text-end text-nowrap">
                    <Link to={`/admin/jogos/${jogo.id}/editar`} className="btn btn-outline-primary btn-sm me-2">
                      Editar
                    </Link>
                    {jogo.ativo && (
                      <button type="button" className="btn btn-outline-danger btn-sm"
                              onClick={() => desativar(jogo)}>
                        Desativar
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Paginacao pagina={resultado.pagina} totalPaginas={resultado.totalPaginas} aoMudar={mudarPagina} />
      </>
    )
  }

  return (
    <>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <h1 className="h3 mb-0">Jogos</h1>
        <Link to="/admin/jogos/novo" className="btn btn-primary">Novo jogo</Link>
      </div>

      {aviso && (
        <div className={`alert alert-${aviso.tipo} alert-dismissible`} role="alert">
          {aviso.texto}
          <button type="button" className="btn-close" aria-label="Fechar" onClick={() => setAviso(null)}></button>
        </div>
      )}

      <form className="row g-2 mb-3" onSubmit={aoBuscar}>
        <div className="col-12 col-md-8 col-lg-6">
          <input type="search" className="form-control" placeholder="Buscar pelo nome"
                 aria-label="Buscar pelo nome" value={termo} onChange={(e) => setTermo(e.target.value)} />
        </div>
        <div className="col-12 col-md-auto d-grid">
          <button type="submit" className="btn btn-outline-primary">Buscar</button>
        </div>
      </form>

      {conteudo}
    </>
  )
}
