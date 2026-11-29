using Moq;
using RetroGames.Model.Consultas;
using RetroGames.Model.Model;
using RetroGames.Repository;
using RetroGames.Services;
namespace RetroGames.WebApi.UnitTests.Services;
// Testes do JogoService: um mock para cada repositório usado, todos entregues pelo IRepositorySet.
public class JogoServiceTests
{
    
private readonly Mock<IJogoRepository> _jogoRepository = new();
    
private readonly Mock<IPlataformaRepository> _plataformaRepository = new();
    
private readonly Mock<ICondicaoJogoRepository> _condicaoJogoRepository = new();
    
private readonly Mock<IGeneroRepository> _generoRepository = new();
    
private readonly Mock<IJogoGeneroRepository> _jogoGeneroRepository = new();
    
private readonly Mock<IRepositorySet> _repositorio = new();
    
private readonly Mock<IUsuarioAtualService> _usuarioAtual = new();
    
public JogoServiceTests()
    
{
        
_repositorio.Setup(r => r.Jogo).Returns(_jogoRepository.Object);
        
_repositorio.Setup(r => r.Plataforma).Returns(_plataformaRepository.Object);
        
_repositorio.Setup(r => r.CondicaoJogo).Returns(_condicaoJogoRepository.Object);
        
_repositorio.Setup(r => r.Genero).Returns(_generoRepository.Object);
        
_repositorio.Setup(r => r.JogoGenero).Returns(_jogoGeneroRepository.Object);
        
// Dados de apoio usados pela maioria dos testes.
        
_plataformaRepository.Setup(r => r.ListarAsync()).ReturnsAsync(
        
[
            
new Plataforma { Id = 1, Nome = "Super Nintendo" },
            
new Plataforma { Id = 2, Nome = "Mega Drive" },
        
]);
        
_plataformaRepository.Setup(r => r.BuscarPorIdAsync(1))
            
.ReturnsAsync(new Plataforma { Id = 1, Nome = "Super Nintendo" });
        
_condicaoJogoRepository.Setup(r => r.ListarAsync()).ReturnsAsync(
        
[
            
new CondicaoJogo { Id = 1, Descricao = "Completo" },
            
new CondicaoJogo { Id = 2, Descricao = "Só o cartucho" },
        
]);
        
_generoRepository.Setup(r => r.ListarAsync()).ReturnsAsync(
        
[
            
new Genero { Id = 1, Nome = "Aventura" },
            
new Genero { Id = 2, Nome = "Plataforma" },
        
]);
        
_jogoGeneroRepository.Setup(r => r.ListarPorJogosAsync(It.IsAny<IReadOnlyCollection<int>>()))
            
.ReturnsAsync([]);
    
}
    
private JogoService CriarService() => new(_repositorio.Object, _usuarioAtual.Object);
    
private static Jogo NovoJogo(int idPlataforma = 1, int idCondicaoJogo = 1) => new()
    
{
        
Nome = "Zelda",
        
AnoLancamento = 1991,
        
Preco = 199.90m,
        
Estoque = 3,
        
IdPlataforma = idPlataforma,
        
IdCondicaoJogo = idCondicaoJogo,
    
};
    
private void ListagemDevolve(params Jogo[] jogos)
    
{
        
_jogoRepository.Setup(r => r.ListarAsync(It.IsAny<JogoFiltro>()))
            
.ReturnsAsync(new PaginaResultado<Jogo> { Itens = [.. jogos], Total = jogos.Length });
    
}
    
[Fact]
    
public async Task Inserir_PlataformaInexistente_LancaPlataformaNaoEncontradaENaoGrava()
    
{
        
// Arrange
        
var service = CriarService();
        
// Act
        
var excecao = await Assert.ThrowsAsync<BusinessRuleException>(
            
() => service.InserirAsync(NovoJogo(idPlataforma: 99), [1]));
        
// Assert
        
Assert.Equal(BusinessErrors.PLATAFORMA_NAO_ENCONTRADA, excecao.Erro);
        
_jogoRepository.Verify(r => r.InserirAsync(It.IsAny<Jogo>()), Times.Never);
    
}
    
[Fact]
    
public async Task Inserir_CondicaoInexistente_LancaCondicaoNaoEncontradaENaoGrava()
    
{
        
// Arrange
        
var service = CriarService();
        
// Act
        
var excecao = await Assert.ThrowsAsync<BusinessRuleException>(
            
() => service.InserirAsync(NovoJogo(idCondicaoJogo: 99), [1]));
        
// Assert
        
Assert.Equal(BusinessErrors.CONDICAO_NAO_ENCONTRADA, excecao.Erro);
        
_jogoRepository.Verify(r => r.InserirAsync(It.IsAny<Jogo>()), Times.Never);
    
}
    
[Fact]
    
public async Task Inserir_GeneroInexistente_LancaGeneroNaoEncontradoENaoGrava()
    
{
        
// Arrange
        
var service = CriarService();
        
// Act
        
var excecao = await Assert.ThrowsAsync<BusinessRuleException>(
            
() => service.InserirAsync(NovoJogo(), [1, 99]));
        
// Assert
        
Assert.Equal(BusinessErrors.GENERO_NAO_ENCONTRADO, excecao.Erro);
        
_jogoRepository.Verify(r => r.InserirAsync(It.IsAny<Jogo>()), Times.Never);
        
_jogoGeneroRepository.Verify(r => r.InserirAsync(It.IsAny<int>(), It.IsAny<IReadOnlyCollection<int>>()), Times.Never);
    
}
    
[Fact]
    
public async Task Listar_FiltrandoPorGenero_EnviaSoOsIdsDosJogosDoGenero()
    
{
        
// Arrange: jogos 10 e 30 são do gênero 2; o jogo 20 é do gênero 1.
        
_jogoGeneroRepository.Setup(r => r.ListarTodosAsync()).ReturnsAsync(
        
[
            
new JogoGenero { IdJogo = 10, IdGenero = 2 },
            
new JogoGenero { IdJogo = 20, IdGenero = 1 },
            
new JogoGenero { IdJogo = 30, IdGenero = 2 },
        
]);
        
ListagemDevolve();
        
var service = CriarService();
        
// Act
        
await service.ListarAsync(new JogoFiltro(), idGenero: 2);
        
// Assert
        
_jogoRepository.Verify(r => r.ListarAsync(It.Is<JogoFiltro>(f =>
            
f.Ids != null && f.Ids.Count == 2 && f.Ids.Contains(10) && f.Ids.Contains(30))), Times.Once);
    
}
    
[Fact]
    
public async Task Listar_SemGenero_NaoConsultaVinculosENaoRestringeIds()
    
{
        
// Arrange
        
ListagemDevolve();
        
var service = CriarService();
        
// Act
        
await service.ListarAsync(new JogoFiltro(), idGenero: null);
        
// Assert
        
_jogoGeneroRepository.Verify(r => r.ListarTodosAsync(), Times.Never);
        
_jogoRepository.Verify(r => r.ListarAsync(It.Is<JogoFiltro>(f => f.Ids == null)), Times.Once);
    
}
    
[Fact]
    
public async Task Listar_PaginaComJogos_MontaNomeDaPlataformaEDescricaoDaCondicao()
    
{
        
// Arrange
        
ListagemDevolve(
            
new Jogo { Id = 10, Nome = "Zelda", IdPlataforma = 1, IdCondicaoJogo = 2, Ativo = true },
            
new Jogo { Id = 11, Nome = "Sonic", IdPlataforma = 2, IdCondicaoJogo = 1, Ativo = true });
        
var service = CriarService();
        
// Act
        
var resultado = await service.ListarAsync(new JogoFiltro(), idGenero: null);
        
// Assert
        
Assert.Equal(2, resultado.Itens.Count);
        
Assert.Equal("Super Nintendo", resultado.Itens[0].NomePlataforma);
        
Assert.Equal("Só o cartucho", resultado.Itens[0].DescricaoCondicaoJogo);
        
Assert.Equal("Mega Drive", resultado.Itens[1].NomePlataforma);
        
Assert.Equal("Completo", resultado.Itens[1].DescricaoCondicaoJogo);
    
}
    
[Fact]
    
public async Task BuscarPorId_IdInexistente_LancaJogoNaoEncontrado()
    
{
        
// Arrange
        
_jogoRepository.Setup(r => r.BuscarPorIdAsync(99)).ReturnsAsync((Jogo?)null);
        
var service = CriarService();
        
// Act
        
var excecao = await Assert.ThrowsAsync<BusinessRuleException>(() => service.BuscarPorIdAsync(99));
        
// Assert
        
Assert.Equal(BusinessErrors.JOGO_NAO_ENCONTRADO, excecao.Erro);
    
}
    
[Fact]
    
public async Task Desativar_IdInexistente_LancaJogoNaoEncontradoENaoDesativa()
    
{
        
// Arrange
        
_jogoRepository.Setup(r => r.BuscarPorIdAsync(99)).ReturnsAsync((Jogo?)null);
        
var service = CriarService();
        
// Act
        
var excecao = await Assert.ThrowsAsync<BusinessRuleException>(() => service.DesativarAsync(99));
        
// Assert
        
Assert.Equal(BusinessErrors.JOGO_NAO_ENCONTRADO, excecao.Erro);
        
_jogoRepository.Verify(r => r.DesativarAsync(It.IsAny<int>()), Times.Never);
    
}
}
