using Moq;
using RetroGames.Model.Constantes;
using RetroGames.Model.Model;
using RetroGames.Repository;
using RetroGames.Services;
namespace RetroGames.WebApi.UnitTests.Services;
// Testes do PedidoService (C04 e C05). Repositórios simulados com Moq: nada vai ao banco.
public class PedidoServiceTests
{
    
private const int IdCliente = 5;
    
private readonly Mock<IJogoRepository> _jogoRepository = new();
    
private readonly Mock<IPedidoRepository> _pedidoRepository = new();
    
private readonly Mock<IItemPedidoRepository> _itemPedidoRepository = new();
    
private readonly Mock<ISituacaoPedidoRepository> _situacaoPedidoRepository = new();
    
private readonly Mock<IRepositorySet> _repositorio = new();
    
private readonly Mock<IUsuarioAtualService> _usuarioAtual = new();
    
public PedidoServiceTests()
    
{
        
_repositorio.Setup(r => r.Jogo).Returns(_jogoRepository.Object);
        
_repositorio.Setup(r => r.Pedido).Returns(_pedidoRepository.Object);
        
_repositorio.Setup(r => r.ItemPedido).Returns(_itemPedidoRepository.Object);
        
_repositorio.Setup(r => r.SituacaoPedido).Returns(_situacaoPedidoRepository.Object);
        
_usuarioAtual.Setup(u => u.Id).Returns(IdCliente);
        
_usuarioAtual.Setup(u => u.EstaAutenticado).Returns(true);
        
_situacaoPedidoRepository.Setup(r => r.ListarAsync()).ReturnsAsync(
        
[
            
new SituacaoPedido { Id = 1, Descricao = "Pendente" },
            
new SituacaoPedido { Id = 2, Descricao = "Pago" },
        
]);
        
// Caminho feliz por padrão: o pedido recebe o id 100 e a baixa de estoque dá certo.
        
_pedidoRepository.Setup(r => r.InserirAsync(It.IsAny<Pedido>())).ReturnsAsync(100);
        
_jogoRepository.Setup(r => r.BaixarEstoqueAsync(It.IsAny<int>(), It.IsAny<int>())).ReturnsAsync(true);
        
_itemPedidoRepository.Setup(r => r.ListarPorPedidosAsync(It.IsAny<IReadOnlyCollection<int>>()))
            
.ReturnsAsync([]);
    
}
    
private PedidoService CriarService() => new(_repositorio.Object, _usuarioAtual.Object);
    
private void JogosNoBanco(params Jogo[] jogos)
    
{
        
_jogoRepository.Setup(r => r.ListarPorIdsAsync(It.IsAny<IReadOnlyCollection<int>>()))
            
.ReturnsAsync([.. jogos]);
    
}
    
private static Jogo Jogo(int id, decimal preco, int estoque, bool ativo = true) => new()
    
{
        
Id = id,
        
Nome = $"Jogo {id}",
        
Preco = preco,
        
Estoque = estoque,
        
Ativo = ativo,
    
};
    
private static ItemPedido Item(int idJogo, int quantidade, decimal valorUnitario = 0m) => new()
    
{
        
IdJogo = idJogo,
        
Quantidade = quantidade,
        
ValorUnitario = valorUnitario,
    
};
    
private void VerificarQueNadaFoiGravado()
    
{
        
_pedidoRepository.Verify(r => r.InserirAsync(It.IsAny<Pedido>()), Times.Never);
        
_itemPedidoRepository.Verify(r => r.InserirAsync(It.IsAny<ItemPedido>()), Times.Never);
        
_jogoRepository.Verify(r => r.BaixarEstoqueAsync(It.IsAny<int>(), It.IsAny<int>()), Times.Never);
    
}
    
[Fact]
    
public async Task Inserir_JogoInexistente_LancaJogoIndisponivelENaoGrava()
    
{
        
// Arrange: o banco só conhece o jogo 1; o pedido pede também o 99.
        
JogosNoBanco(Jogo(1, 100m, 5));
        
var service = CriarService();
        
// Act
        
var excecao = await Assert.ThrowsAsync<BusinessRuleException>(
            
() => service.InserirAsync([Item(1, 1), Item(99, 1)]));
        
// Assert
        
Assert.Equal(BusinessErrors.JOGO_INDISPONIVEL, excecao.Erro);
        
VerificarQueNadaFoiGravado();
    
}
    
[Fact]
    
public async Task Inserir_JogoInativo_LancaJogoIndisponivelENaoGrava()
    
{
        
// Arrange
        
JogosNoBanco(Jogo(1, 100m, 5, ativo: false));
        
var service = CriarService();
        
// Act
        
var excecao = await Assert.ThrowsAsync<BusinessRuleException>(() => service.InserirAsync([Item(1, 1)]));
        
// Assert
        
Assert.Equal(BusinessErrors.JOGO_INDISPONIVEL, excecao.Erro);
        
VerificarQueNadaFoiGravado();
    
}
    
[Fact]
    
public async Task Inserir_QuantidadeMaiorQueEstoque_LancaEstoqueInsuficienteENaoGrava()
    
{
        
// Arrange
        
JogosNoBanco(Jogo(1, 100m, estoque: 2));
        
var service = CriarService();
        
// Act
        
var excecao = await Assert.ThrowsAsync<BusinessRuleException>(() => service.InserirAsync([Item(1, 3)]));
        
// Assert
        
Assert.Equal(BusinessErrors.ESTOQUE_INSUFICIENTE, excecao.Erro);
        
VerificarQueNadaFoiGravado();
    
}
    
[Fact]
    
public async Task Inserir_EstoqueAcabaDuranteAGravacao_LancaEstoqueInsuficiente()
    
{
        
// Arrange: a conferência passa, mas outra compra levou o estoque antes do UPDATE.
        
JogosNoBanco(Jogo(1, 100m, 5));
        
_jogoRepository.Setup(r => r.BaixarEstoqueAsync(1, 2)).ReturnsAsync(false);
        
var service = CriarService();
        
// Act
        
var excecao = await Assert.ThrowsAsync<BusinessRuleException>(() => service.InserirAsync([Item(1, 2)]));
        
// Assert: a exceção sai de dentro do TransactionScope, sem o Complete(): tudo é desfeito.
        
Assert.Equal(BusinessErrors.ESTOQUE_INSUFICIENTE, excecao.Erro);
    
}
    
[Fact]
    
public async Task Inserir_PedidoValido_UsaPrecoDoBancoECalculaOTotal()
    
{
        
// Arrange: o front mandou valores falsos (1 centavo); o Service deve ignorá-los.
        
JogosNoBanco(Jogo(1, 150m, 5), Jogo(2, 80.50m, 5));
        
var pedidoGravado = (Pedido?)null;
        
var itensGravados = new List<ItemPedido>();
        
_pedidoRepository.Setup(r => r.InserirAsync(It.IsAny<Pedido>()))
            
.Callback<Pedido>(p => pedidoGravado = p).ReturnsAsync(100);
        
_itemPedidoRepository.Setup(r => r.InserirAsync(It.IsAny<ItemPedido>()))
            
.Callback<ItemPedido>(itensGravados.Add);
        
var service = CriarService();
        
// Act
        
await service.InserirAsync([Item(1, 2, valorUnitario: 0.01m), Item(2, 1, valorUnitario: 0.01m)]);
        
// Assert
        
Assert.NotNull(pedidoGravado);
        
Assert.Equal(380.50m, pedidoGravado.Total);   // 2 x 150,00 + 1 x 80,50
        
Assert.Equal(150m, itensGravados.Single(i => i.IdJogo == 1).ValorUnitario);
        
Assert.Equal(80.50m, itensGravados.Single(i => i.IdJogo == 2).ValorUnitario);
        
Assert.All(itensGravados, i => Assert.Equal(100, i.IdPedido));
    
}
    
[Fact]
    
public async Task Inserir_PedidoValido_NascePendenteComDataUtcEUsuarioLogado()
    
{
        
// Arrange
        
JogosNoBanco(Jogo(1, 100m, 5));
        
var pedidoGravado = (Pedido?)null;
        
_pedidoRepository.Setup(r => r.InserirAsync(It.IsAny<Pedido>()))
            
.Callback<Pedido>(p => pedidoGravado = p).ReturnsAsync(100);
        
var service = CriarService();
        
// Act
        
var detalhe = await service.InserirAsync([Item(1, 1)]);
        
// Assert
        
Assert.NotNull(pedidoGravado);
        
Assert.Equal(SituacaoPedidoIds.Pendente, pedidoGravado.IdSituacaoPedido);
        
Assert.Equal(DateTimeKind.Utc, pedidoGravado.Data.Kind);
        
Assert.Equal(IdCliente, pedidoGravado.IdUsuario);
        
Assert.Equal(100, detalhe.Pedido.Id);
        
Assert.Equal("Pendente", detalhe.DescricaoSituacaoPedido);
    
}
    
[Fact]
    
public async Task Inserir_PedidoValido_BaixaOEstoqueDeCadaItem()
    
{
        
// Arrange
        
JogosNoBanco(Jogo(1, 100m, 5), Jogo(2, 50m, 5));
        
var service = CriarService();
        
// Act
        
await service.InserirAsync([Item(1, 2), Item(2, 3)]);
        
// Assert
        
_jogoRepository.Verify(r => r.BaixarEstoqueAsync(1, 2), Times.Once);
        
_jogoRepository.Verify(r => r.BaixarEstoqueAsync(2, 3), Times.Once);
        
_itemPedidoRepository.Verify(r => r.InserirAsync(It.IsAny<ItemPedido>()), Times.Exactly(2));
    
}
    
[Fact]
    
public async Task ListarMeus_UsuarioLogado_ConsultaSoOsPedidosDele()
    
{
        
// Arrange
        
_pedidoRepository.Setup(r => r.ListarPorUsuarioAsync(IdCliente)).ReturnsAsync([]);
        
var service = CriarService();
        
// Act
        
await service.ListarMeusAsync();
        
// Assert
        
_pedidoRepository.Verify(r => r.ListarPorUsuarioAsync(IdCliente), Times.Once);
        
_pedidoRepository.Verify(r => r.ListarPorUsuarioAsync(It.Is<int>(id => id != IdCliente)), Times.Never);
    
}
    
[Fact]
    
public async Task ListarMeus_PedidosComItens_MontaSituacaoENomeDoJogo()
    
{
        
// Arrange: a ordem (mais recente primeiro) vem do Repository e é mantida.
        
_pedidoRepository.Setup(r => r.ListarPorUsuarioAsync(IdCliente)).ReturnsAsync(
        
[
            
new Pedido { Id = 11, IdUsuario = IdCliente, IdSituacaoPedido = 2, Total = 100m },
            
new Pedido { Id = 10, IdUsuario = IdCliente, IdSituacaoPedido = 1, Total = 50m },
        
]);
        
_itemPedidoRepository.Setup(r => r.ListarPorPedidosAsync(It.IsAny<IReadOnlyCollection<int>>())).ReturnsAsync(
        
[
            
new ItemPedido { IdPedido = 10, IdJogo = 1, Quantidade = 1, ValorUnitario = 50m },
            
new ItemPedido { IdPedido = 11, IdJogo = 2, Quantidade = 2, ValorUnitario = 50m },
        
]);
        
JogosNoBanco(Jogo(1, 50m, 0), Jogo(2, 60m, 0));
        
var service = CriarService();
        
// Act
        
var pedidos = await service.ListarMeusAsync();
        
// Assert
        
Assert.Equal([11, 10], pedidos.Select(p => p.Pedido.Id));
        
Assert.Equal("Pago", pedidos[0].DescricaoSituacaoPedido);
        
Assert.Equal("Jogo 2", pedidos[0].Itens.Single().NomeJogo);
        
Assert.Equal(50m, pedidos[0].Itens.Single().ItemPedido.ValorUnitario);   // preço pago, não o atual
        
Assert.Equal("Pendente", pedidos[1].DescricaoSituacaoPedido);
    
}
}
