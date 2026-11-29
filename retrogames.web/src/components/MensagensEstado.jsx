// Os três estados de toda tela que busca dados: carregando, erro e vazio.
// Fazem parte do visual: mesmo cuidado das telas com dados.
export function Carregando({ texto = 'Carregando...' }) {
  
return (
    
<div className="carregando d-flex align-items-center justify-content-center gap-2 my-5" role="status">
      
<div className="spinner-border" aria-hidden="true"></div>
      
<span>{texto}</span>
    
</div>
  
)
}
export function MensagemErro({ mensagem, aoTentarNovamente }) {
  
return (
    
<div className="alert alert-danger d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-3" role="alert">
      
<span>{mensagem}</span>
      
{aoTentarNovamente && (
        
<button type="button" className="btn btn-outline-light btn-sm" onClick={aoTentarNovamente}>
          
Tentar novamente
        
</button>
      
)}
    
</div>
  
)
}
export function EstadoVazio({ titulo, children }) {
  
return (
    
<div className="estado-vazio text-center my-4">
      
<span className="estado-vazio-icone" aria-hidden="true">?_?</span>
      
<h2 className="h5">{titulo}</h2>
      
<div className="text-body-secondary">{children}</div>
    
</div>
  
)
}
