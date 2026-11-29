using FluentValidation;
using RetroGames.WebApi.ApiModels;
namespace RetroGames.WebApi.Validators;
public class InserirPedidoRequestValidator : AbstractValidator<InserirPedidoRequestApiModel>
{
    
public InserirPedidoRequestValidator()
    
{
        
RuleFor(x => x.Itens)
            
.NotEmpty().WithMessage("O pedido precisa ter ao menos um item.")
            
.Must(itens => itens.Select(i => i.IdJogo).Distinct().Count() == itens.Count)
            
.WithMessage("Cada jogo só pode aparecer uma vez no pedido.");
        
RuleForEach(x => x.Itens).ChildRules(item =>
        
{
            
item.RuleFor(i => i.IdJogo)
                
.GreaterThan(0).WithMessage("Informe o jogo.");
            
item.RuleFor(i => i.Quantidade)
                
.InclusiveBetween(1, 10).WithMessage("A quantidade deve ser de 1 a 10.");
        
});
    
}
}
