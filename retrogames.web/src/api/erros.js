// Transforma uma falha de requisição em mensagem para o usuário.
export function obterMensagemErro(erro) {
  // Resposta da nossa API: o envelope traz a mensagem pronta ("Jogo não encontrado.").
  const mensagem = erro?.response?.data?.errorMessage
  if (mensagem) {
    return mensagem
  }

  // Sem resposta, ou resposta sem envelope: não chegamos à API.
  // (Com a API parada, o proxy do Vite responde 500 sem corpo.)
  return 'Não foi possível conectar ao servidor.'
}

// Com o 400 de validação (responseCode 3), a API manda em "data" um objeto
// { campo: ["mensagem", ...] }. Devolve { campo: "primeira mensagem" } para mostrar
// embaixo de cada campo. Em qualquer outro erro, devolve {}.
export function obterErrosDosCampos(erro) {
  const corpo = erro?.response?.data
  if (corpo?.responseCode !== 3 || !corpo.data) {
    return {}
  }

  const errosDosCampos = {}
  for (const [campo, mensagens] of Object.entries(corpo.data)) {
    errosDosCampos[campo] = Array.isArray(mensagens) ? mensagens[0] : mensagens
  }
  return errosDosCampos
}
