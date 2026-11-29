using Moq;
using RetroGames.Model.Model;
using RetroGames.Repository;
using RetroGames.Services;
namespace RetroGames.WebApi.UnitTests.Services;
// Testes do PlataformaService. O Repository é um mock (Moq): nenhum teste usa o banco.
public class PlataformaServiceTests
{
    
private readonly Mock<IPlataformaRepository> _plataformaRepository = new();
    
private readonly Mock<IRepositorySet> _repositorio = new();
    
public PlataformaServiceTests()
    
{
        
// O IRepositorySet simulado entrega o mock de plataformas.
        
_repositorio.Setup(r => r.Plataforma).Returns(_plataformaRepository.Object);
    
}
    
private PlataformaService CriarService() => new(_repositorio.Object);
    
private static Plataforma NovaPlataforma(int id = 0, string nome = "Mega Drive") => new()
    
{
        
Id = id,
        
Nome = nome,
        
Fabricante = "Sega",
        
AnoLancamento = 1988,
    
};
    
[Fact]
    
public async Task BuscarPorId_IdInexistente_LancaNaoEncontrada()
    
{
        
// Arrange
        
_plataformaRepository.Setup(r => r.BuscarPorIdAsync(99)).ReturnsAsync((Plataforma?)null);
        
var service = CriarService();
        
// Act
        
var excecao = await Assert.ThrowsAsync<BusinessRuleException>(() => service.BuscarPorIdAsync(99));
        
// Assert
        
Assert.Equal(BusinessErrors.PLATAFORMA_NAO_ENCONTRADA, excecao.Erro);
    
}
    
[Fact]
    
public async Task Inserir_NomeJaCadastrado_LancaNomeDuplicadoENaoInsere()
    
{
        
// Arrange
        
_plataformaRepository.Setup(r => r.ExisteComNomeAsync("Mega Drive", null)).ReturnsAsync(true);
        
var service = CriarService();
        
// Act
        
var excecao = await Assert.ThrowsAsync<BusinessRuleException>(
            
() => service.InserirAsync(NovaPlataforma()));
        
// Assert
        
Assert.Equal(BusinessErrors.PLATAFORMA_NOME_DUPLICADO, excecao.Erro);
        
_plataformaRepository.Verify(r => r.InserirAsync(It.IsAny<Plataforma>()), Times.Never);
    
}
    
[Fact]
    
public async Task Inserir_RepositoryLancaRegistroDuplicado_LancaNomeDuplicado()
    
{
        
// Arrange: a conferência passa, mas outra requisição gravou o mesmo nome antes do INSERT.
        
_plataformaRepository.Setup(r => r.ExisteComNomeAsync(It.IsAny<string>(), null)).ReturnsAsync(false);
        
_plataformaRepository.Setup(r => r.InserirAsync(It.IsAny<Plataforma>()))
            
.ThrowsAsync(new RegistroDuplicadoException(new Exception("Duplicate entry")));
        
var service = CriarService();
        
// Act
        
var excecao = await Assert.ThrowsAsync<BusinessRuleException>(
            
() => service.InserirAsync(NovaPlataforma()));
        
// Assert
        
Assert.Equal(BusinessErrors.PLATAFORMA_NOME_DUPLICADO, excecao.Erro);
    
}
    
[Fact]
    
public async Task Inserir_NomeLivre_DevolvePlataformaComIdGerado()
    
{
        
// Arrange
        
_plataformaRepository.Setup(r => r.ExisteComNomeAsync(It.IsAny<string>(), null)).ReturnsAsync(false);
        
_plataformaRepository.Setup(r => r.InserirAsync(It.IsAny<Plataforma>())).ReturnsAsync(7);
        
var service = CriarService();
        
// Act
        
var criada = await service.InserirAsync(NovaPlataforma(nome: "  Mega Drive  "));
        
// Assert
        
Assert.Equal(7, criada.Id);
        
Assert.Equal("Mega Drive", criada.Nome);   // o Service tira os espaços
        
_plataformaRepository.Verify(r => r.InserirAsync(It.IsAny<Plataforma>()), Times.Once);
    
}
    
[Fact]
    
public async Task Alterar_MantendoOProprioNome_GravaAlteracao()
    
{
        
// Arrange: a conferência ignora a própria plataforma (idIgnorar = 3).
        
var plataforma = NovaPlataforma(id: 3);
        
_plataformaRepository.Setup(r => r.BuscarPorIdAsync(3)).ReturnsAsync(NovaPlataforma(id: 3));
        
_plataformaRepository.Setup(r => r.ExisteComNomeAsync("Mega Drive", 3)).ReturnsAsync(false);
        
var service = CriarService();
        
// Act
        
var alterada = await service.AlterarAsync(plataforma);
        
// Assert
        
Assert.Equal(3, alterada.Id);
        
_plataformaRepository.Verify(r => r.ExisteComNomeAsync("Mega Drive", 3), Times.Once);
        
_plataformaRepository.Verify(r => r.AlterarAsync(plataforma), Times.Once);
    
}
    
[Fact]
    
public async Task Excluir_PlataformaComJogos_LancaPossuiJogosENaoExclui()
    
{
        
// Arrange
        
_plataformaRepository.Setup(r => r.BuscarPorIdAsync(1)).ReturnsAsync(NovaPlataforma(id: 1));
        
_plataformaRepository.Setup(r => r.PossuiJogosAsync(1)).ReturnsAsync(true);
        
var service = CriarService();
        
// Act
        
var excecao = await Assert.ThrowsAsync<BusinessRuleException>(() => service.ExcluirAsync(1));
        
// Assert
        
Assert.Equal(BusinessErrors.PLATAFORMA_POSSUI_JOGOS, excecao.Erro);
        
_plataformaRepository.Verify(r => r.ExcluirAsync(It.IsAny<int>()), Times.Never);
    
}
}
