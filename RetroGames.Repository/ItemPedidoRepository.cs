using RetroGames.Model.Model;
namespace RetroGames.Repository;
public class ItemPedidoRepository(RepositoryConfig config) : RepositoryBase(config), IItemPedidoRepository
{
    
public async Task InserirAsync(ItemPedido item)
    
{
        
await using var conexao = await CriarConexaoAsync();
        
await using var comando = CriarComando(conexao,
            
"INSERT INTO tb_item_pedido (qt_item, vl_unitario, co_pedido, co_jogo) " +
            
"VALUES (@quantidade, @valorUnitario, @idPedido, @idJogo)");
        
AdicionarParametro(comando, "@quantidade", item.Quantidade);
        
AdicionarParametro(comando, "@valorUnitario", item.ValorUnitario);
        
AdicionarParametro(comando, "@idPedido", item.IdPedido);
        
AdicionarParametro(comando, "@idJogo", item.IdJogo);
        
// (co_pedido, co_jogo) é UNIQUE: usa ExecutarGravacaoAsync.
        
await ExecutarGravacaoAsync(comando);
    
}
    
public async Task<List<ItemPedido>> ListarPorPedidosAsync(IReadOnlyCollection<int> idsPedidos)
    
{
        
// Sem pedidos, o IN () seria erro de SQL: não há o que consultar.
        
if (idsPedidos.Count == 0)
        
{
            
return [];
        
}
        
var ids = idsPedidos.ToList();
        
var nomes = ids.Select((_, i) => $"@pedido{i}").ToList();
        
await using var conexao = await CriarConexaoAsync();
        
await using var comando = CriarComando(conexao,
            
"SELECT co_seq_item_pedido, qt_item, vl_unitario, co_pedido, co_jogo FROM tb_item_pedido " +
            
$"WHERE co_pedido IN ({string.Join(", ", nomes)}) ORDER BY co_pedido, co_seq_item_pedido");
        
for (var i = 0; i < ids.Count; i++)
        
{
            
AdicionarParametro(comando, nomes[i], ids[i]);
        
}
        
await using var leitor = await comando.ExecuteReaderAsync();
        
var itens = new List<ItemPedido>();
        
while (await leitor.ReadAsync())
        
{
            
itens.Add(new ItemPedido
            
{
                
Id = leitor.GetInt32(leitor.GetOrdinal("co_seq_item_pedido")),
                
Quantidade = leitor.GetInt32(leitor.GetOrdinal("qt_item")),
                
ValorUnitario = leitor.GetDecimal(leitor.GetOrdinal("vl_unitario")),
                
IdPedido = leitor.GetInt32(leitor.GetOrdinal("co_pedido")),
                
IdJogo = leitor.GetInt32(leitor.GetOrdinal("co_jogo")),
            
});
        
}
        
return itens;
    
}
}
