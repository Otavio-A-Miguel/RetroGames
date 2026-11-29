using RetroGames.Model.Consultas;
using RetroGames.Model.Model;
namespace RetroGames.Repository;
public interface IJogoRepository
{
    
Task<PaginaResultado<Jogo>> ListarAsync(JogoFiltro filtro);
    
Task<Jogo?> BuscarPorIdAsync(int id);
    
Task<int> InserirAsync(Jogo jogo);
    
Task AlterarAsync(Jogo jogo);
    
Task DesativarAsync(int id);
    
/// <summary>Jogos com os ids informados (ativos ou não). Usado no pedido.</summary>
    
Task<List<Jogo>> ListarPorIdsAsync(IReadOnlyCollection<int> ids);
    
/// <summary>
    
/// Baixa o estoque só se houver quantidade suficiente.
    
/// Devolve falso quando o estoque não dava (nenhuma linha alterada).
    
/// </summary>
    
Task<bool> BaixarEstoqueAsync(int id, int quantidade);
}
