import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { condicaoJogoApi, generoApi, jogoApi, plataformaApi } from '../../api/servicos'
import { obterErrosDosCampos, obterMensagemErro } from '../../api/erros'
import { Carregando, MensagemErro } from '../../components/MensagensEstado'

const FORMULARIO_VAZIO = {
  nome: '',
  descricao: '',
  anoLancamento: '',
  preco: '',
  estoque: '',
  idPlataforma: '',
  idCondicaoJogo: '',
  idsGeneros: [],
  ativo: true,
}

// Inclui (/admin/jogos/novo) ou altera (/admin/jogos/:id/editar) um jogo.
export default function FormularioJogo() {
  const { id } = useParams()
  const editando = id !== undefined
  const navigate = useNavigate()

  const [plataformas, setPlataformas] = useState([])
  const [condicoes, setCondicoes] = useState([])
  const [generos, setGeneros] = useState([])
  const [formulario, setFormulario] = useState(FORMULARIO_VAZIO)

  const [carregando, setCarregando] = useState(true)
  const [erroCarga, setErroCarga] = useState(null)
  const [tentativa, setTentativa] = useState(0)

  const [salvando, setSalvando] = useState(false)
  const [errosCampos, setErrosCampos] = useState({})
  const [erroFormulario, setErroFormulario] = useState(null)

  // Carrega as listas de seleção e, na edição, o jogo.
  useEffect(() => {
    let atual = true
    Promise.all([
      plataformaApi.listar(),
      condicaoJogoApi.listar(),
      generoApi.listar(),
      editando ? jogoApi.buscarPorId(id) : Promise.resolve(null),
    ])
      .then(([listaPlataformas, listaCondicoes, listaGeneros, jogo]) => {
        if (!atual) return
        setPlataformas(listaPlataformas)
        setCondicoes(listaCondicoes)
        setGeneros(listaGeneros)
        if (jogo) {
          setFormulario({
            nome: jogo.nome,
            descricao: jogo.descricao ?? '',
            anoLancamento: String(jogo.anoLancamento),
            preco: String(jogo.preco),
            estoque: String(jogo.estoque),
            idPlataforma: String(jogo.idPlataforma),
            idCondicaoJogo: String(jogo.idCondicaoJogo),
            idsGeneros: jogo.generos.map((g) => g.id),
            ativo: jogo.ativo,
          })
        }
        setErroCarga(null)
      })
      .catch((e) => { if (atual) setErroCarga(obterMensagemErro(e)) })
      .finally(() => { if (atual) setCarregando(false) })
    return () => { atual = false }
  }, [id, editando, tentativa])

  function alterarCampo(evento) {
    const { name, value, type, checked } = evento.target
    setFormulario((anterior) => ({ ...anterior, [name]: type === 'checkbox' ? checked : value }))
  }

  function alternarGenero(idGenero) {
    setFormulario((anterior) => ({
      ...anterior,
      idsGeneros: anterior.idsGeneros.includes(idGenero)
        ? anterior.idsGeneros.filter((g) => g !== idGenero)
        : [...anterior.idsGeneros, idGenero],
    }))
  }

  async function salvar(evento) {
    evento.preventDefault()
    setSalvando(true)
    setErrosCampos({})
    setErroFormulario(null)

    // Os campos devolvem texto: os números vão convertidos com Number().
    const dados = {
      nome: formulario.nome.trim(),
      descricao: formulario.descricao.trim() || null,
      anoLancamento: Number(formulario.anoLancamento),
      preco: Number(formulario.preco),
      estoque: Number(formulario.estoque),
      idPlataforma: Number(formulario.idPlataforma),
      idCondicaoJogo: Number(formulario.idCondicaoJogo),
      idsGeneros: formulario.idsGeneros,
    }

    try {
      if (editando) {
        await jogoApi.alterar(id, { ...dados, ativo: formulario.ativo })
      } else {
        await jogoApi.inserir(dados)
      }
      navigate('/admin/jogos')
    } catch (e) {
      const porCampo = obterErrosDosCampos(e)
      setErrosCampos(porCampo)
      setErroFormulario(Object.keys(porCampo).length > 0
        ? 'Confira os campos destacados.'
        : obterMensagemErro(e))
      setSalvando(false)
      window.scrollTo(0, 0)
    }
  }

  function classe(base, campo) {
    return `${base} ${errosCampos[campo] ? 'is-invalid' : ''}`
  }

  const titulo = editando ? 'Alterar jogo' : 'Novo jogo'
  const voltar = <Link to="/admin/jogos" className="btn btn-link px-0 mb-2">← Voltar à lista</Link>

  if (carregando) {
    return <>{voltar}<Carregando texto="Carregando formulário..." /></>
  }
  if (erroCarga) {
    return <>{voltar}<MensagemErro mensagem={erroCarga} aoTentarNovamente={() => { setCarregando(true); setTentativa((t) => t + 1) }} /></>
  }

  return (
    <>
      {voltar}
      <h1 className="h3 mb-3">{titulo}</h1>

      {erroFormulario && <div className="alert alert-danger" role="alert">{erroFormulario}</div>}

      <form onSubmit={salvar} noValidate className="row g-3">
        <div className="col-12 col-md-8">
          <label htmlFor="nome" className="form-label">Nome</label>
          <input id="nome" name="nome" className={classe('form-control', 'nome')}
                 value={formulario.nome} onChange={alterarCampo} />
          <div className="invalid-feedback">{errosCampos.nome}</div>
        </div>
        <div className="col-6 col-md-4">
          <label htmlFor="anoLancamento" className="form-label">Ano de lançamento</label>
          <input id="anoLancamento" name="anoLancamento" type="number" inputMode="numeric"
                 className={classe('form-control', 'anoLancamento')}
                 value={formulario.anoLancamento} onChange={alterarCampo} />
          <div className="invalid-feedback">{errosCampos.anoLancamento}</div>
        </div>

        <div className="col-12">
          <label htmlFor="descricao" className="form-label">Descrição (opcional)</label>
          <textarea id="descricao" name="descricao" rows="3" className={classe('form-control', 'descricao')}
                    value={formulario.descricao} onChange={alterarCampo}></textarea>
          <div className="invalid-feedback">{errosCampos.descricao}</div>
        </div>

        <div className="col-6 col-md-3">
          <label htmlFor="preco" className="form-label">Preço (R$)</label>
          <input id="preco" name="preco" type="number" step="0.01" min="0" inputMode="decimal"
                 className={classe('form-control', 'preco')}
                 value={formulario.preco} onChange={alterarCampo} />
          <div className="invalid-feedback">{errosCampos.preco}</div>
        </div>
        <div className="col-6 col-md-3">
          <label htmlFor="estoque" className="form-label">Estoque</label>
          <input id="estoque" name="estoque" type="number" min="0" inputMode="numeric"
                 className={classe('form-control', 'estoque')}
                 value={formulario.estoque} onChange={alterarCampo} />
          <div className="invalid-feedback">{errosCampos.estoque}</div>
        </div>
        <div className="col-12 col-md-3">
          <label htmlFor="idPlataforma" className="form-label">Plataforma</label>
          <select id="idPlataforma" name="idPlataforma" className={classe('form-select', 'idPlataforma')}
                  value={formulario.idPlataforma} onChange={alterarCampo}>
            <option value="">Selecione...</option>
            {plataformas.map((p) => <option key={p.id} value={p.id}>{p.nome}</option>)}
          </select>
          <div className="invalid-feedback">{errosCampos.idPlataforma}</div>
        </div>
        <div className="col-12 col-md-3">
          <label htmlFor="idCondicaoJogo" className="form-label">Condição</label>
          <select id="idCondicaoJogo" name="idCondicaoJogo" className={classe('form-select', 'idCondicaoJogo')}
                  value={formulario.idCondicaoJogo} onChange={alterarCampo}>
            <option value="">Selecione...</option>
            {condicoes.map((c) => <option key={c.id} value={c.id}>{c.descricao}</option>)}
          </select>
          <div className="invalid-feedback">{errosCampos.idCondicaoJogo}</div>
        </div>

        <fieldset className="col-12">
          <legend className="form-label fs-6">Gêneros</legend>
          <div className={`d-flex flex-wrap gap-3 ${errosCampos.idsGeneros ? 'is-invalid' : ''}`}>
            {generos.map((genero) => (
              <div key={genero.id} className="form-check">
                <input id={`genero-${genero.id}`} type="checkbox"
                       className={classe('form-check-input', 'idsGeneros')}
                       checked={formulario.idsGeneros.includes(genero.id)}
                       onChange={() => alternarGenero(genero.id)} />
                <label htmlFor={`genero-${genero.id}`} className="form-check-label">{genero.nome}</label>
              </div>
            ))}
          </div>
          <div className="invalid-feedback">{errosCampos.idsGeneros}</div>
        </fieldset>

        {editando && (
          <div className="col-12">
            <div className="form-check form-switch">
              <input id="ativo" name="ativo" type="checkbox" className="form-check-input"
                     checked={formulario.ativo} onChange={alterarCampo} />
              <label htmlFor="ativo" className="form-check-label">
                Ativo (aparece no catálogo público)
              </label>
            </div>
          </div>
        )}

        <div className="col-12 d-flex gap-2">
          <button type="submit" className="btn btn-primary" disabled={salvando}>
            {salvando ? 'Salvando...' : 'Salvar'}
          </button>
          <Link to="/admin/jogos" className="btn btn-outline-secondary">Cancelar</Link>
        </div>
      </form>
    </>
  )
}
