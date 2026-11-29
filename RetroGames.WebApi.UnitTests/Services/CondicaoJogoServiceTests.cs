using Moq;
using RetroGames.Model.Model;
using RetroGames.Repository;
using RetroGames.Services;
namespace RetroGames.WebApi.UnitTests.Services;
public class CondicaoJogoServiceTests
{
    
[Fact]
    
public async Task Listar_RepositoryComCondicoes_DevolveAsCondicoes()
    
{
        
// Arrange
        
var condicaoJogoRepository = new Mock<ICondicaoJogoRepository>();
        
condicaoJogoRepository.Setup(r => r.ListarAsync()).ReturnsAsync(
        
[
            
new CondicaoJogo { Id = 1, Descricao = "Completo" },
            
new CondicaoJogo { Id = 2, Descricao = "Só o cartucho" },
        
]);
        
var repositorio = new Mock<IRepositorySet>();
        
repositorio.Setup(r => r.CondicaoJogo).Returns(condicaoJogoRepository.Object);
        
var service = new CondicaoJogoService(repositorio.Object);
        
// Act
        
var condicoes = await service.ListarAsync();
        
// Assert
        
Assert.Equal(2, condicoes.Count);
        
Assert.Equal("Completo", condicoes[0].Descricao);
        
Assert.Equal("Só o cartucho", condicoes[1].Descricao);
    
}
}
