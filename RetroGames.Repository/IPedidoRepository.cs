using RetroGames.Model.Model;
namespace RetroGames.Repository;
public interface IPedidoRepository
{
    
Task<int> InserirAsync(Pedido pedido);
    
/// <summary>Pedidos de um usuário, do mais recente para o mais antigo.</summary>
    
Task<List<Pedido>> ListarPorUsuarioAsync(int idUsuario);
}
