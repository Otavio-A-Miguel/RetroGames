# Sprint: Módulo de Compras (versão básica)
- 
**Objetivo:** o cliente se cadastra, compra e acompanha os pedidos.
- 
**Datas:** início 29/11/2026, fim 29/11/2026 (entrega). Apresentação: 01/12/2026.
- 
**Equipe:** Otávio (grupo de 1 estudante, versão básica: C01 a C05).
- 
**Situações do quadro:** A fazer, Em andamento, Concluído.
Os commits citam a história, por exemplo: `C04: baixa o estoque na transação do pedido`.
---
## C01: Cadastro de cliente
**Como** visitante, **quero** criar minha conta com nome, e-mail e senha, **para** poder comprar na loja.
Critérios de aceite:
- 
Nome obrigatório (até 100), e-mail válido (até 150) e senha com pelo menos 8 caracteres, uma letra e um número. Formato inválido: 400, código 3, com o erro embaixo de cada campo.
- 
E-mail já usado: 409, código 106, "Já existe uma conta com este e-mail.".
- 
Cria usuário ativo com perfil Cliente (co_perfil = 2) e senha só em hash (RS04).
- 
Após o cadastro, a sessão já começa (cookie HttpOnly), e a resposta é 201.
- 
Rota `POST /api/Autenticacao/cadastrar`, pública (`[AllowAnonymous]`). Tela `/cadastro`, com link na tela de Login.
Tarefas:
- 
[ ] API: CadastrarUsuarioRequestApiModel e validator (Otávio)
- 
[ ] Service: CadastrarClienteAsync no AutenticacaoService, erro 106 (Otávio)
- 
[ ] Endpoint: POST /api/Autenticacao/cadastrar com SignIn (Otávio)
- 
[ ] Testes: e-mail duplicado (2 casos) e caminho feliz com hash (Otávio)
- 
[ ] Tela: Cadastro.jsx e link no Login (Otávio)
## C02: Cliente logado
**Como** cliente, **quero** ver no menu o Carrinho e Meus pedidos, **para** chegar rápido às minhas compras.
Critérios de aceite:
- 
Cliente logado vê "Olá, nome", Sair, Carrinho (com contador) e Meus pedidos.
- 
Cliente não vê o menu Administração; o administrador continua vendo.
- 
Visitante vê Entrar e Criar conta.
Tarefas:
- 
[ ] Tela: Layout com menu conforme o perfil e contador do carrinho (Otávio)
## C03: Carrinho
**Como** cliente, **quero** montar um carrinho, **para** comprar vários jogos de uma vez.
Critérios de aceite:
- 
Adicionar a partir do detalhe do jogo; jogo esgotado não tem o botão.
- 
Alterar quantidade de 1 a 10 (e nunca acima do estoque), remover itens e ver o total.
- 
Fica no navegador (localStorage, chave `retrogames.carrinho`); guarda só jogos e quantidades, não é token de sessão (RS01).
- 
Tela `/carrinho` exige login: sem sessão, vai ao Login e volta depois.
Tarefas:
- 
[ ] Front: CarrinhoProvider, useCarrinho e localStorage (Otávio)
- 
[ ] Tela: botão "Adicionar ao carrinho" no DetalheJogo (Otávio)
- 
[ ] Tela: Carrinho.jsx com quantidades, remover, resumo e total (Otávio)
## C04: Finalizar compra
**Como** cliente, **quero** finalizar a compra do carrinho, **para** receber meus jogos.
Critérios de aceite:
- 
Só com sessão: 401, código 4.
- 
Ao menos um item e quantidade de 1 a 10: 400, código 3.
- 
Jogo inexistente ou inativo: 400, código 110.
- 
Estoque insuficiente: 409, código 111, e nada é gravado.
- 
O preço vem do banco, nunca do front. O pedido nasce Pendente, com data em UTC e total calculado no Service.
- 
Pedido, itens e baixa de estoque em uma só transação (TransactionScope no Service).
- 
Rota `POST /api/Pedido` (usuário logado), resposta 201.
Tarefas:
- 
[ ] Banco: script 05 com tb_situacao_pedido, tb_pedido e tb_item_pedido (Otávio)
- 
[ ] Repository: PedidoRepository, ItemPedidoRepository, SituacaoPedidoRepository; ListarPorIdsAsync e BaixarEstoqueAsync no JogoRepository (Otávio)
- 
[ ] Service: PedidoService.InserirAsync com erros 110 e 111 e transação (Otávio)
- 
[ ] Endpoint: POST /api/Pedido e validator (Otávio)
- 
[ ] Testes: jogo inexistente, inativo, estoque insuficiente (2 casos), preço do banco, Pendente/UTC e baixa de estoque (Otávio)
- 
[ ] Tela: botão "Finalizar compra" com "Finalizando..." e mensagens de erro (Otávio)
## C05: Meus pedidos
**Como** cliente, **quero** ver meus pedidos, **para** acompanhar o que comprei.
Critérios de aceite:
- 
Lista só os pedidos do cliente logado, do mais recente para o mais antigo.
- 
Mostra situação, data (dd/mm/aaaa), total e itens (jogo, quantidade e preço pago).
- 
Rota `GET /api/Pedido/meus` (usuário logado). Tela `/meus-pedidos` exige login.
Tarefas:
- 
[ ] Repository: ListarPorUsuarioAsync ordenado por data (Otávio)
- 
[ ] Service: ListarMeusAsync com composição em LINQ (Otávio)
- 
[ ] Endpoint: GET /api/Pedido/meus (Otávio)
- 
[ ] Testes: só os pedidos do usuário e montagem de situação e itens (Otávio)
- 
[ ] Tela: MeusPedidos.jsx com estados de carregando, vazio e erro (Otávio)
## Interface (todas as histórias)
- 
[ ] Identidade visual: cores, fontes (Press Start 2P e Rubik), logotipo e capas ilustradas (Otávio)
- 
[ ] Responsivo: testar em 360 px e 1366 px (Otávio)
- 
[ ] Revisar as heurísticas de Nielsen (ver docs/MODULO_COMPRAS.md) (Otávio)
---
## Revisão da sprint (preencher no fim)
| História | Situação | Observação |
| --- | --- | --- |
| C01 | | |
| C02 | | |
| C03 | | |
| C04 | | |
| C05 | | |
O que ficou pronto, o que não ficou e por quê:
