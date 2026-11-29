using System.Transactions;
using RetroGames.Model.Constantes;
using RetroGames.Model.Model;
using RetroGames.Repository;
namespace RetroGames.Services;
public class PedidoService(IRepositorySet repositorio, IUsuarioAtualService usuarioAtual) : IPedidoService
{
    
public async Task<PedidoDetalheServiceModel> InserirAsync(List<ItemPedido> itens)
    
{
        
// A rota exige login (política padrão); aqui só lemos quem é o usuário.
        
var idUsuario = usuarioAtual.Id
            
?? throw new InvalidOperationException("Pedido sem usuário logado.");
        
// Os jogos do pedido, numa consulta só.
        
var idsJogos = itens.Select(i => i.IdJogo).Distinct().ToList();
        
var jogos = await repositorio.Jogo.ListarPorIdsAsync(idsJogos);
        
// Jogo inexistente ou inativo não pode ser vendido.
        
if (idsJogos.Any(id => !jogos.Any(j => j.Id == id && j.Ativo)))
        
{
            
throw new BusinessRuleException(BusinessErrors.JOGO_INDISPONIVEL);
        
}
        
// Monta os itens com o preço do banco (LINQ), sem confiar em valor vindo do front.
        
var itensDoPedido = (from item in itens
                             
join jogo in jogos on item.IdJogo equals jogo.Id
                             
select new
                             
{
                                 
Jogo = jogo,
                                 
Item = new ItemPedido
                                 
{
                                     
IdJogo = jogo.Id,
                                     
Quantidade = item.Quantidade,
                                     
ValorUnitario = jogo.Preco,
                                 
},
                             
}).ToList();
        
// Estoque insuficiente: confere antes de gravar qualquer coisa.
        
if (itensDoPedido.Any(x => x.Jogo.Estoque < x.Item.Quantidade))
        
{
            
throw new BusinessRuleException(BusinessErrors.ESTOQUE_INSUFICIENTE);
        
}
        
var pedido = new Pedido
        
{
            
Data = DateTime.UtcNow,
            
IdUsuario = idUsuario,
            
IdSituacaoPedido = SituacaoPedidoIds.Pendente,
            
Total = itensDoPedido.Sum(x => x.Item.Quantidade * x.Item.ValorUnitario),
        
};
        
// Pedido, itens e baixa de estoque: tudo ou nada.
        
var transactionOptions = new TransactionOptions
        
{
            
IsolationLevel = IsolationLevel.ReadCommitted,
            
Timeout = TransactionManager.DefaultTimeout,
        
};
        
using (var transactionScope = new TransactionScope(TransactionScopeOption.Required,
                   
transactionOptions, TransactionScopeAsyncFlowOption.Enabled))
        
{
            
pedido.Id = await repositorio.Pedido.InserirAsync(pedido);
            
foreach (var x in itensDoPedido)
            
{
                
x.Item.IdPedido = pedido.Id;
                
await repositorio.ItemPedido.InserirAsync(x.Item);
                
// Outra compra pode ter levado o estoque entre a conferência e agora.
                
// Sem o Complete(), a transação é desfeita: nada fica gravado.
                
if (!await repositorio.Jogo.BaixarEstoqueAsync(x.Item.IdJogo, x.Item.Quantidade))
                
{
                    
throw new BusinessRuleException(BusinessErrors.ESTOQUE_INSUFICIENTE);
                
}
            
}
            
transactionScope.Complete();   // só depois da última gravação
        
}
        
return (await MontarDetalhesAsync([pedido]))[0];
    
}
    
public async Task<List<PedidoDetalheServiceModel>> ListarMeusAsync()
    
{
        
var idUsuario = usuarioAtual.Id
            
?? throw new InvalidOperationException("Consulta de pedidos sem usuário logado.");
        
// Só os pedidos do próprio usuário: o filtro vai para o SQL.
        
var pedidos = await repositorio.Pedido.ListarPorUsuarioAsync(idUsuario);
        
return await MontarDetalhesAsync(pedidos);
    
}
    
// Monta os detalhes sempre com 3 consultas, qualquer que seja o número de pedidos.
    
private async Task<List<PedidoDetalheServiceModel>> MontarDetalhesAsync(List<Pedido> pedidos)
    
{
        
if (pedidos.Count == 0)
        
{
            
return [];
        
}
        
var situacoes = await repositorio.SituacaoPedido.ListarAsync();
        
var itens = await repositorio.ItemPedido.ListarPorPedidosAsync(pedidos.Select(p => p.Id).ToList());
        
var jogos = await repositorio.Jogo.ListarPorIdsAsync(itens.Select(i => i.IdJogo).Distinct().ToList());
        
return (from pedido in pedidos
                
join situacao in situacoes on pedido.IdSituacaoPedido equals situacao.Id
                
select new PedidoDetalheServiceModel
                
{
                    
Pedido = pedido,
                    
DescricaoSituacaoPedido = situacao.Descricao,
                    
Itens = (from item in itens
                             
where item.IdPedido == pedido.Id
                             
join jogo in jogos on item.IdJogo equals jogo.Id
                             
select new ItemPedidoDetalheServiceModel
                             
{
                                 
ItemPedido = item,
                                 
NomeJogo = jogo.Nome,
                             
}).ToList(),
                
}).ToList();
    
}
}
