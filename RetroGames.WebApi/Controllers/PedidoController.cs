using Microsoft.AspNetCore.Mvc;
using RetroGames.Services;
using RetroGames.WebApi.ApiModels;
using RetroGames.WebApi.Mappers;
namespace RetroGames.WebApi.Controllers;
// Sem [AllowAnonymous]: vale a política padrão, que exige usuário logado (401, código 4).
[ApiController]
[Route("api/[controller]")]
public class PedidoController(IPedidoService pedidoService) : ControllerBase
{
    
// POST /api/Pedido  (C04: finalizar a compra)
    
[HttpPost]
    
public async Task<ActionResult<RetroGamesResponseApiModel<ListarPedidoResponseApiModel>>> Inserir(
        
InserirPedidoRequestApiModel request)
    
{
        
var criado = await pedidoService.InserirAsync(request.ParaItens());
        
return StatusCode(StatusCodes.Status201Created,
            
new RetroGamesResponseApiModel<ListarPedidoResponseApiModel>(criado.ParaResponse()));
    
}
    
// GET /api/Pedido/meus  (C05: só os pedidos do usuário logado)
    
[HttpGet("meus")]
    
public async Task<ActionResult<RetroGamesResponseApiModel<List<ListarPedidoResponseApiModel>>>> ListarMeus()
    
{
        
var pedidos = await pedidoService.ListarMeusAsync();
        
return Ok(new RetroGamesResponseApiModel<List<ListarPedidoResponseApiModel>>(
            
pedidos.Select(p => p.ParaResponse()).ToList()));
    
}
}
