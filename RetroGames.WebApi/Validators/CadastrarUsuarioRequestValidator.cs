using FluentValidation;
using RetroGames.WebApi.ApiModels;
namespace RetroGames.WebApi.Validators;
public class CadastrarUsuarioRequestValidator : AbstractValidator<CadastrarUsuarioRequestApiModel>
{
    
public CadastrarUsuarioRequestValidator()
    
{
        
RuleFor(x => x.Nome)
            
.NotEmpty().WithMessage("Informe o nome.")
            
.MaximumLength(100).WithMessage("O nome deve ter no máximo 100 caracteres.");
        
RuleFor(x => x.Email)
            
.NotEmpty().WithMessage("Informe o e-mail.")
            
.EmailAddress().WithMessage("Informe um e-mail válido.")
            
.MaximumLength(150).WithMessage("O e-mail deve ter no máximo 150 caracteres.");
        
RuleFor(x => x.Senha)
            
.NotEmpty().WithMessage("Informe a senha.")
            
.MinimumLength(8).WithMessage("A senha deve ter pelo menos 8 caracteres.")
            
.MaximumLength(100).WithMessage("A senha deve ter no máximo 100 caracteres.")
            
.Matches("[A-Za-z]").WithMessage("A senha deve ter pelo menos uma letra.")
            
.Matches("[0-9]").WithMessage("A senha deve ter pelo menos um número.");
    
}
}
