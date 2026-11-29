-- RetroGames: consultas de conferência do Módulo de Compras
USE retrogames;
-- Situações fixas
SELECT co_situacao_pedido, ds_situacao_pedido FROM tb_situacao_pedido ORDER BY co_situacao_pedido;
-- Clientes cadastrados (perfil 2), sem o hash da senha
SELECT co_seq_usuario, no_usuario, ds_email, dt_cadastro FROM tb_usuario WHERE co_perfil = 2;
-- Pedidos, do mais recente para o mais antigo
SELECT co_seq_pedido, dt_pedido, vl_total, co_usuario, co_situacao_pedido
FROM tb_pedido ORDER BY dt_pedido DESC, co_seq_pedido DESC;
-- Itens de um pedido (troque o 1 pelo número do pedido)
SELECT co_seq_item_pedido, co_jogo, qt_item, vl_unitario FROM tb_item_pedido WHERE co_pedido = 1;
-- Conferência do total: soma dos itens de cada pedido (deve bater com vl_total)
SELECT co_pedido, SUM(qt_item * vl_unitario) AS total_itens FROM tb_item_pedido GROUP BY co_pedido;
-- Estoque dos jogos, para conferir a baixa depois de uma compra
SELECT co_seq_jogo, no_jogo, qt_estoque FROM tb_jogo ORDER BY no_jogo;
