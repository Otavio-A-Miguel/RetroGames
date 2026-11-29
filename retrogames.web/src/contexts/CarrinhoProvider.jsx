import { useCallback, useEffect, useMemo, useState } from 'react'
import { CarrinhoContext } from './carrinhoContext'
// C03: o carrinho fica só no navegador (localStorage). Não é token de sessão:
// guarda apenas jogos e quantidades, então a RS01 continua valendo.
const CHAVE = 'retrogames.carrinho'
export const QUANTIDADE_MAXIMA = 10
function lerCarrinhoSalvo() {
  
try {
    
const salvo = JSON.parse(localStorage.getItem(CHAVE))
    
return Array.isArray(salvo) ? salvo : []
  
} catch {
    
return []
  
}
}
// Limite de cada item: 1 a 10, e nunca mais que o estoque conhecido.
function limitar(quantidade, estoque) {
  
const maximo = Math.max(1, Math.min(QUANTIDADE_MAXIMA, estoque ?? QUANTIDADE_MAXIMA))
  
return Math.min(Math.max(1, Math.trunc(Number(quantidade)) || 1), maximo)
}
export default function CarrinhoProvider({ children }) {
  
const [itens, setItens] = useState(lerCarrinhoSalvo)
  
// Toda mudança vai para o localStorage (sobrevive ao F5).
  
useEffect(() => {
    
localStorage.setItem(CHAVE, JSON.stringify(itens))
  
}, [itens])
  
const adicionar = useCallback((jogo, quantidade = 1) => {
    
setItens((atuais) => {
      
const existente = atuais.find((i) => i.idJogo === jogo.id)
      
if (existente) {
        
return atuais.map((i) => i.idJogo === jogo.id
          
? { ...i, preco: jogo.preco, estoque: jogo.estoque, quantidade: limitar(i.quantidade + quantidade, jogo.estoque) }
          
: i)
      
}
      
return [...atuais, {
        
idJogo: jogo.id,
        
nome: jogo.nome,
        
nomePlataforma: jogo.nomePlataforma,
        
preco: jogo.preco,
        
estoque: jogo.estoque,
        
quantidade: limitar(quantidade, jogo.estoque),
      
}]
    
})
  
}, [])
  
const alterarQuantidade = useCallback((idJogo, quantidade) => {
    
setItens((atuais) => atuais.map((i) => i.idJogo === idJogo
      
? { ...i, quantidade: limitar(quantidade, i.estoque) }
      
: i))
  
}, [])
  
// Atualiza preço e estoque com os dados mais recentes da API (o preço final é sempre o do banco).
  
const atualizarJogo = useCallback((jogo) => {
    
setItens((atuais) => atuais.map((i) => i.idJogo === jogo.id
      
? { ...i, nome: jogo.nome, preco: jogo.preco, estoque: jogo.estoque }
      
: i))
  
}, [])
  
const remover = useCallback((idJogo) => {
    
setItens((atuais) => atuais.filter((i) => i.idJogo !== idJogo))
  
}, [])
  
const limpar = useCallback(() => setItens([]), [])
  
const valor = useMemo(() => ({
    
itens,
    
quantidadeTotal: itens.reduce((soma, i) => soma + i.quantidade, 0),
    
total: itens.reduce((soma, i) => soma + i.quantidade * i.preco, 0),
    
adicionar,
    
alterarQuantidade,
    
atualizarJogo,
    
remover,
    
limpar,
  
}), [itens, adicionar, alterarQuantidade, atualizarJogo, remover, limpar])
  
return <CarrinhoContext.Provider value={valor}>{children}</CarrinhoContext.Provider>
}
