# Especificação: Módulo de Compras (versão básica, C01 a C05)
Complementa a especificação do RetroGames com o que foi construído no desafio.
## 1. Tabelas (script `database/05_modulo_compras.sql`)
| Tabela | Colunas | Observações |
| --- | --- | --- |
| tb_situacao_pedido | co_situacao_pedido (PK), ds_situacao_pedido (UNIQUE) | Dados fixos: 1 Pendente, 2 Pago, 3 Enviado, 4 Cancelado |
| tb_pedido | co_seq_pedido (PK), dt_pedido, vl_total, co_usuario (FK tb_usuario), co_situacao_pedido (FK) | dt_pedido em UTC |
| tb_item_pedido | co_seq_item_pedido (PK), qt_item, vl_unitario, co_pedido (FK), co_jogo (FK) | UNIQUE (co_pedido, co_jogo); vl_unitario é o preço no momento da compra |
Sem trigger, function, CHECK ou ação referencial. Consultas de conferência em `database/06_consultas_compras.sql`.
## 2. Endpoints
| Método | Rota | Acesso | Sucesso | Erros |
| --- | --- | --- | --- | --- |
| POST | /api/Autenticacao/cadastrar | Público (`[AllowAnonymous]`) | 201, usuário logado | 400 (3), 409 (106) |
| POST | /api/Pedido | Usuário logado | 201, pedido criado | 401 (4), 400 (3), 400 (110), 409 (111) |
| GET | /api/Pedido/meus | Usuário logado | 200, lista de pedidos | 401 (4) |
Todas as respostas usam o envelope `{ responseCode, data, errorMessage }`.
## 3. Códigos de erro novos (BusinessErrors)
| Código | Status | Constante | Mensagem |
| --- | --- | --- | --- |
| 106 | 409 | EMAIL_JA_CADASTRADO | Já existe uma conta com este e-mail. |
| 110 | 400 | JOGO_INDISPONIVEL | Um ou mais jogos não estão disponíveis para venda. |
| 111 | 409 | ESTOQUE_INSUFICIENTE | Estoque insuficiente. |
## 4. Regras de negócio
| Código | Regra | Onde |
| --- | --- | --- |
| C01 | Cliente nasce ativo, perfil Cliente, senha só em hash (RS04); e-mail único | AutenticacaoService.CadastrarClienteAsync |
| C04-a | Jogo inexistente ou inativo não pode ser vendido | PedidoService.InserirAsync |
| C04-b | Quantidade não pode passar do estoque | PedidoService.InserirAsync (conferência) e JogoRepository.BaixarEstoqueAsync (`WHERE qt_estoque >= @quantidade`) |
| C04-c | Preço vem do banco; total calculado no Service | PedidoService.InserirAsync |
| C04-d | Pedido nasce Pendente, com data em UTC | PedidoService.InserirAsync |
| C04-e | Pedido, itens e baixa de estoque em uma transação | PedidoService.InserirAsync (TransactionScope) |
| C05 | Cliente vê só os próprios pedidos, do mais recente para o mais antigo | PedidoService.ListarMeusAsync e PedidoRepository.ListarPorUsuarioAsync |
Formato (quantidade de 1 a 10, ao menos um item, jogo sem repetição, regras da senha) fica nos validators.
## 7.1 Rastreabilidade
| História | Endpoint | Service | Testes | Tela |
| --- | --- | --- | --- | --- |
| C01 | POST /api/Autenticacao/cadastrar | AutenticacaoService.CadastrarClienteAsync | AutenticacaoServiceTests (3) | /cadastro |
| C02 | GET /api/Autenticacao/eu | (sessão) | — | Layout (menu) |
| C03 | — (carrinho no navegador) | — | — | DetalheJogo, /carrinho |
| C04 | POST /api/Pedido | PedidoService.InserirAsync | PedidoServiceTests (7) | /carrinho |
| C05 | GET /api/Pedido/meus | PedidoService.ListarMeusAsync | PedidoServiceTests (2) | /meus-pedidos |
## 8. Heurísticas de Nielsen no projeto
| Heurística | Onde aparece |
| --- | --- |
| 1. Visibilidade do status | Contador do carrinho no topo; "Finalizando...", "Entrando...", "Carregando seus pedidos..." |
| 2. Correspondência com o mundo real | Preço em R$, data dd/mm/aaaa, "Esgotado", situação "Pendente" |
| 3. Controle e liberdade | Remover item, Cancelar nos formulários, "Continuar comprando", "Voltar ao catálogo" |
| 4. Consistência e padrões | Botão principal sempre roxo; Excluir/Remover sempre vermelho; mesma cor para cada situação |
| 5. Prevenção de erros | Quantidade de 1 a 10 limitada ao estoque; jogo esgotado sem botão; confirmação antes de excluir; confirmação de senha |
| 6. Reconhecer em vez de lembrar | Resumo do pedido antes de finalizar; listas de plataformas e gêneros nos filtros |
| 7. Flexibilidade e eficiência | Filtros na URL (link compartilhável); Enter envia a busca; volta ao destino depois do login |
| 8. Estética e minimalismo | Cartão do jogo com capa, nome, plataforma, preço e um botão |
| 9. Diagnosticar e corrigir erros | Erro embaixo do campo; mensagem da API com orientação ("Confira as quantidades abaixo") |
| 10. Ajuda e documentação | Regras da senha no cadastro; lista vazia que diz o próximo passo |
