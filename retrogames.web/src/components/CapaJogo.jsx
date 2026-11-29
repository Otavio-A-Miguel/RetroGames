// Capa ilustrada do jogo, gerada a partir do nome e da plataforma (o banco não guarda imagens).
// A cor muda conforme a plataforma, para o cliente reconhecer a plataforma de relance.
const PALETAS = [
  
['#7c3aed', '#22d3ee'],
  
['#db2777', '#f59e0b'],
  
['#2563eb', '#10b981'],
  
['#dc2626', '#f97316'],
  
['#0891b2', '#a3e635'],
  
['#9333ea', '#ec4899'],
]
function paleta(texto) {
  
let soma = 0
  
for (const letra of texto ?? '') soma = (soma * 31 + letra.charCodeAt(0)) % 997
  
return PALETAS[soma % PALETAS.length]
}
function iniciais(nome) {
  
return (nome ?? '?').split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join('')
}
export default function CapaJogo({ nome, plataforma, pequena = false }) {
  
const [cor1, cor2] = paleta(plataforma)
  
return (
    
<div className={`capa-jogo ${pequena ? 'capa-pequena' : ''}`}
         
style={{ '--capa-cor1': cor1, '--capa-cor2': cor2 }} aria-hidden="true">
      
<span className="capa-iniciais">{iniciais(nome)}</span>
      
{!pequena && <span className="capa-plataforma">{plataforma}</span>}
    
</div>
  
)
}
