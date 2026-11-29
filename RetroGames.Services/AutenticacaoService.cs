using Microsoft.AspNetCore.Identity;
using RetroGames.Model.Constantes;
using RetroGames.Model.Model;
using RetroGames.Repository;
namespace RetroGames.Services;
public class AutenticacaoService(IRepositorySet repositorio, IPasswordHasher<Usuario> passwordHasher)
    
: IAutenticacaoService
{
    
public async Task<Usuario?> AutenticarAsync(string email, string senha)
    
{
        
var usuario = await repositorio.Usuario.BuscarPorEmailAsync(email.Trim());
        
if (usuario is null || !usuario.Ativo)
        
{
            
return null;
        
}
        
// Gera o hash da senha digitada e compara com o guardado.
        
var resultado = passwordHasher.VerifyHashedPassword(usuario, usuario.SenhaHash, senha);
        
return resultado == PasswordVerificationResult.Failed ? null : usuario;
    
}
    
public async Task GarantirAdministradorInicialAsync(string email, string senha)
    
{
        
if (await repositorio.Usuario.ExisteAdministradorAsync())
        
{
            
return;
        
}
        
var administrador = new Usuario
        
{
            
Nome = "Administrador",
            
Email = email.Trim(),
            
Ativo = true,
            
Cadastro = DateTime.UtcNow,
            
IdPerfil = PerfilIds.Administrador,
        
};
        
administrador.SenhaHash = passwordHasher.HashPassword(administrador, senha);
        
administrador.Id = await repositorio.Usuario.InserirAsync(administrador);
    
}
    
public async Task<Usuario> CadastrarClienteAsync(string nome, string email, string senha)
    
{
        
var cliente = new Usuario
        
{
            
Nome = nome.Trim(),
            
Email = email.Trim().ToLowerInvariant(),
            
Ativo = true,
            
Cadastro = DateTime.UtcNow,
            
IdPerfil = PerfilIds.Cliente,
        
};
        
// O e-mail não pode se repetir.
        
if (await repositorio.Usuario.BuscarPorEmailAsync(cliente.Email) is not null)
        
{
            
throw new BusinessRuleException(BusinessErrors.EMAIL_JA_CADASTRADO);
        
}
        
// RS04: a senha nunca é guardada, só o hash.
        
cliente.SenhaHash = passwordHasher.HashPassword(cliente, senha);
        
try
        
{
            
cliente.Id = await repositorio.Usuario.InserirAsync(cliente);
        
}
        
catch (RegistroDuplicadoException)
        
{
            
// Outra requisição cadastrou o mesmo e-mail entre a conferência e o INSERT.
            
throw new BusinessRuleException(BusinessErrors.EMAIL_JA_CADASTRADO);
        
}
        
return cliente;
    
}
}
