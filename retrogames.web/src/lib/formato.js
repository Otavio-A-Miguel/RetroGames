const formatoReal = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })
// 199.9 → "R$ 199,90"
export function formatarPreco(valor) {
  
return formatoReal.format(valor)
}
const formatoDataHora = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' })
// "2026-11-29T20:30:00Z" (UTC, vindo da API) → "29/11/2026, 17:30" (horário local)
export function formatarDataHora(valor) {
  
return formatoDataHora.format(new Date(valor))
}
