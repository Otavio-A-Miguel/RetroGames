namespace RetroGames.WebApi.ApiModels;
/// <summary>Pedido enviado pelo carrinho (C04). Só ids e quantidades: o preço vem do banco.</summary>
public class InserirPedidoRequestApiModel
{
    
public List<InserirItemPedidoRequestApiModel> Itens { get; set; } = [];
}
public class InserirItemPedidoRequestApiModel
{
    
public int IdJogo { get; set; }
    
public int Quantidade { get; set; }
}
