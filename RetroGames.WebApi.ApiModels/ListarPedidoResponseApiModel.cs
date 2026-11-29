namespace RetroGames.WebApi.ApiModels;
/// <summary>Um pedido com seus itens (C05).</summary>
public class ListarPedidoResponseApiModel
{
    
public int Id { get; set; }
    
public DateTime Data { get; set; }
    
public decimal Total { get; set; }
    
public int IdSituacaoPedido { get; set; }
    
public string DescricaoSituacaoPedido { get; set; } = string.Empty;
    
public List<ListarItemPedidoResponseApiModel> Itens { get; set; } = [];
}
public class ListarItemPedidoResponseApiModel
{
    
public int IdJogo { get; set; }
    
public string NomeJogo { get; set; } = string.Empty;
    
public int Quantidade { get; set; }
    
public decimal ValorUnitario { get; set; }
}
