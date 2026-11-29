using RetroGames.Model.Model;
namespace RetroGames.Services;
public interface IPedidoService
{
    
/// <summary>
    
/// C04: cria o pedido do usuário logado. De cada item, usa só IdJogo e Quantidade:
    
/// o preço vem do banco, nunca do front.
    
/// </summary>
    
Task<PedidoDetalheServiceModel> InserirAsync(List<ItemPedido> itens);
    
/// <summary>C05: pedidos do usuário logado, do mais recente para o mais antigo.</summary>
    
Task<List<PedidoDetalheServiceModel>> ListarMeusAsync();
}
