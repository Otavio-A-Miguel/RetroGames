using Moq;
using RetroGames.Model.Model;
using RetroGames.Repository;
using RetroGames.Services;
namespace RetroGames.WebApi.UnitTests.Services;
public class GeneroServiceTests
{
    
[Fact]
    
public async Task Listar_RepositoryComGeneros_DevolveOsGeneros()
    
{
        
// Arrange
        
var generoRepository = new Mock<IGeneroRepository>();
        
generoRepository.Setup(r => r.ListarAsync()).ReturnsAsync(
        
[
            
new Genero { Id = 1, Nome = "Aventura" },
            
new Genero { Id = 2, Nome = "Corrida" },
        
]);
        
var repositorio = new Mock<IRepositorySet>();
        
repositorio.Setup(r => r.Genero).Returns(generoRepository.Object);
        
var service = new GeneroService(repositorio.Object);
        
// Act
        
var generos = await service.ListarAsync();
        
// Assert
        
Assert.Equal(2, generos.Count);
        
Assert.Equal("Aventura", generos[0].Nome);
        
Assert.Equal("Corrida", generos[1].Nome);
    
}
}
