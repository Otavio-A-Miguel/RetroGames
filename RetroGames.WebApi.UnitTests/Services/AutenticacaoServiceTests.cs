using Microsoft.AspNetCore.Identity;
using Moq;
using RetroGames.Model.Constantes;
using RetroGames.Model.Model;
using RetroGames.Repository;
using RetroGames.Services;
namespace RetroGames.WebApi.UnitTests.Services;
// Testes do cadastro de cliente (C01).
public class AutenticacaoServiceTests
{
    
private readonly Mock<IUsuarioRepository> _usuarioRepository = new();
    
private readonly Mock<IRepositorySet> _repositorio = new();
    
public AutenticacaoServiceTests()
    
{
        
_repositorio.Setup(r => r.Usuario).Returns(_usuarioRepository.Object);
    
}
    
// O PasswordHasher real não usa banco: dá para conferir o hash de verdade.
    
private AutenticacaoService CriarService() => new(_repositorio.Object, new PasswordHasher<Usuario>());
    
[Fact]
    
public async Task CadastrarCliente_EmailJaCadastrado_LancaEmailJaCadastradoENaoInsere()
    
{
        
// Arrange
        
_usuarioRepository.Setup(r => r.BuscarPorEmailAsync("ana@email.com"))
            
.ReturnsAsync(new Usuario { Id = 1, Email = "ana@email.com" });
        
var service = CriarService();
        
// Act
        
var excecao = await Assert.ThrowsAsync<BusinessRuleException>(
            
() => service.CadastrarClienteAsync("Ana", "ana@email.com", "senha123"));
        
// Assert
        
Assert.Equal(BusinessErrors.EMAIL_JA_CADASTRADO, excecao.Erro);
        
_usuarioRepository.Verify(r => r.InserirAsync(It.IsAny<Usuario>()), Times.Never);
    
}
    
[Fact]
    
public async Task CadastrarCliente_RepositoryLancaRegistroDuplicado_LancaEmailJaCadastrado()
    
{
        
// Arrange
        
_usuarioRepository.Setup(r => r.InserirAsync(It.IsAny<Usuario>()))
            
.ThrowsAsync(new RegistroDuplicadoException(new Exception("Duplicate entry")));
        
var service = CriarService();
        
// Act
        
var excecao = await Assert.ThrowsAsync<BusinessRuleException>(
            
() => service.CadastrarClienteAsync("Ana", "ana@email.com", "senha123"));
        
// Assert
        
Assert.Equal(BusinessErrors.EMAIL_JA_CADASTRADO, excecao.Erro);
    
}
    
[Fact]
    
public async Task CadastrarCliente_DadosValidos_CriaClienteAtivoComSenhaEmHash()
    
{
        
// Arrange
        
_usuarioRepository.Setup(r => r.InserirAsync(It.IsAny<Usuario>())).ReturnsAsync(42);
        
var service = CriarService();
        
// Act
        
var cliente = await service.CadastrarClienteAsync("  Ana  ", "Ana@Email.com", "senha123");
        
// Assert
        
Assert.Equal(42, cliente.Id);
        
Assert.Equal("Ana", cliente.Nome);
        
Assert.Equal(PerfilIds.Cliente, cliente.IdPerfil);
        
Assert.True(cliente.Ativo);
        
Assert.NotEqual("senha123", cliente.SenhaHash);   // RS04: nunca a senha em texto
        
Assert.NotEqual(PasswordVerificationResult.Failed,
            
new PasswordHasher<Usuario>().VerifyHashedPassword(cliente, cliente.SenhaHash, "senha123"));
    
}
}
