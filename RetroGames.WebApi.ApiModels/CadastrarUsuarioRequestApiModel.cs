namespace RetroGames.WebApi.ApiModels;
/// <summary>Cadastro de cliente (C01). O perfil é sempre Cliente: não vem do front.</summary>
public class CadastrarUsuarioRequestApiModel
{
    
public string Nome { get; set; } = string.Empty;
    
public string Email { get; set; } = string.Empty;
    
public string Senha { get; set; } = string.Empty;
}
