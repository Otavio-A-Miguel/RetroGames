using RetroGames.Model.Model;
namespace RetroGames.Services;
public interface IAutenticacaoService
{
    
/// <summary>
    
/// Devolve o usuário, ou nulo se o e-mail não existe, a senha não confere
    
/// ou o usuário está inativo. Os três casos dão o mesmo resultado, de propósito.
    
/// </summary>
    
Task<Usuario?> AutenticarAsync(string email, string senha);
    
/// <summary>Cria o administrador inicial se ainda não houver nenhum.</summary>
    
Task GarantirAdministradorInicialAsync(string email, string senha);
    
/// <summary>
    
/// C01: cadastra um cliente ativo, com a senha em hash (RS04).
    
/// E-mail já usado: EMAIL_JA_CADASTRADO.
    
/// </summary>
    
Task<Usuario> CadastrarClienteAsync(string nome, string email, string senha);
}
