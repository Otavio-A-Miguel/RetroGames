using RetroGames.Model.Model;
using RetroGames.Services;
using RetroGames.WebApi.ApiModels;
namespace RetroGames.WebApi.Mappers;
public static class PedidoMapper
{
    
// Entrada → modelo: só o jogo e a quantidade. Preço, pedido e id são do Service e do banco.
    
public static List<ItemPedido> ParaItens(this InserirPedidoRequestApiModel request) =>
        
request.Itens.Select(i => new ItemPedido { IdJogo = i.IdJogo, Quantidade = i.Quantidade }).ToList();
    
public static ListarPedidoResponseApiModel ParaResponse(this PedidoDetalheServiceModel detalhe) => new()
    
{
        
Id = detalhe.Pedido.Id,
        
Data = detalhe.Pedido.Data,
        
Total = detalhe.Pedido.Total,
        
IdSituacaoPedido = detalhe.Pedido.IdSituacaoPedido,
        
DescricaoSituacaoPedido = detalhe.DescricaoSituacaoPedido,
        
Itens = detalhe.Itens.Select(i => new ListarItemPedidoResponseApiModel
        
{
            
IdJogo = i.ItemPedido.IdJogo,
            
NomeJogo = i.NomeJogo,
            
Quantidade = i.ItemPedido.Quantidade,
            
ValorUnitario = i.ItemPedido.ValorUnitario,
        
}).ToList(),
    
};
}
