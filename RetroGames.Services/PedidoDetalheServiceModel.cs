using RetroGames.Model.Model;
namespace RetroGames.Services;
/// <summary>Pedido com os dados que vêm de outras tabelas, combinados com LINQ.</summary>
public class PedidoDetalheServiceModel
{
    
public Pedido Pedido { get; set; } = new();
    
/// <summary>Vem de tb_situacao_pedido.</summary>
    
public string DescricaoSituacaoPedido { get; set; } = string.Empty;
    
/// <summary>Vêm de tb_item_pedido, com o nome de tb_jogo.</summary>
    
public List<ItemPedidoDetalheServiceModel> Itens { get; set; } = [];
}
/// <summary>Item do pedido com o nome do jogo.</summary>
public class ItemPedidoDetalheServiceModel
{
    
public ItemPedido ItemPedido { get; set; } = new();
    
/// <summary>Vem de tb_jogo.</summary>
    
public string NomeJogo { get; set; } = string.Empty;
}
