// Logotipo do RetroGames: controle em pixel art + nome. Desenhado em SVG, sem imagem externa.
export default function Logo() {
  
return (
    
<span className="logo d-inline-flex align-items-center gap-2">
      
<svg width="34" height="24" viewBox="0 0 17 12" aria-hidden="true" shapeRendering="crispEdges">
        
<path fill="var(--rg-roxo)" d="M3 1h11v1h1v1h1v6h-1v1h-3v-1h-1V8H6v1H5v1H2V9H1V3h1V2h1z" />
        
<path fill="var(--rg-ciano)" d="M4 4h1v1h1v1H5v1H4V6H3V5h1z" />
        
<path fill="var(--rg-rosa)" d="M12 4h1v1h-1zM13 5h1v1h-1z" />
        
<path fill="var(--rg-amarelo)" d="M11 6h1v1h-1z" />
      
</svg>
      
<span className="logo-texto">Retro<span className="logo-destaque">Games</span></span>
    
</span>
  
)
}
