using System.Data.Common;
using RetroGames.Model.Model;
namespace RetroGames.Repository;
public class PedidoRepository(RepositoryConfig config) : RepositoryBase(config), IPedidoRepository
{
    
private const string SelectPedido =
        
"SELECT co_seq_pedido, dt_pedido, vl_total, co_usuario, co_situacao_pedido FROM tb_pedido";
    
public async Task<int> InserirAsync(Pedido pedido)
    
{
        
await using var conexao = await CriarConexaoAsync();
        
await using var comando = CriarComando(conexao,
            
"INSERT INTO tb_pedido (dt_pedido, vl_total, co_usuario, co_situacao_pedido) " +
            
"VALUES (@data, @total, @idUsuario, @idSituacaoPedido)");
        
AdicionarParametro(comando, "@data", pedido.Data);
        
AdicionarParametro(comando, "@total", pedido.Total);
        
AdicionarParametro(comando, "@idUsuario", pedido.IdUsuario);
        
AdicionarParametro(comando, "@idSituacaoPedido", pedido.IdSituacaoPedido);
        
return (int)await ExecutarGravacaoAsync(comando);
    
}
    
public async Task<List<Pedido>> ListarPorUsuarioAsync(int idUsuario)
    
{
        
await using var conexao = await CriarConexaoAsync();
        
await using var comando = CriarComando(conexao,
            
SelectPedido + " WHERE co_usuario = @idUsuario ORDER BY dt_pedido DESC, co_seq_pedido DESC");
        
AdicionarParametro(comando, "@idUsuario", idUsuario);
        
await using var leitor = await comando.ExecuteReaderAsync();
        
var pedidos = new List<Pedido>();
        
while (await leitor.ReadAsync())
        
{
            
pedidos.Add(Mapear(leitor));
        
}
        
return pedidos;
    
}
    
private static Pedido Mapear(DbDataReader leitor) => new()
    
{
        
Id = leitor.GetInt32(leitor.GetOrdinal("co_seq_pedido")),
        
Data = DateTime.SpecifyKind(leitor.GetDateTime(leitor.GetOrdinal("dt_pedido")), DateTimeKind.Utc),
        
Total = leitor.GetDecimal(leitor.GetOrdinal("vl_total")),
        
IdUsuario = leitor.GetInt32(leitor.GetOrdinal("co_usuario")),
        
IdSituacaoPedido = leitor.GetInt32(leitor.GetOrdinal("co_situacao_pedido")),
    
};
}
