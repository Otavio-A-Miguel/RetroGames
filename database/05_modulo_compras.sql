-- RetroGames: Módulo de Compras (Desafio, versão básica: C01 a C05)
-- Novo script: os anteriores já foram executados e não são alterados.
-- Só estrutura: PK, FK com comportamento padrão, tipos, NOT NULL e UNIQUE.
USE retrogames;
-- Tabela de domínio: chave fixa (sem AUTO_INCREMENT)
CREATE TABLE tb_situacao_pedido (
    
co_situacao_pedido INT NOT NULL,
    
ds_situacao_pedido VARCHAR(50) NOT NULL,
    
PRIMARY KEY (co_situacao_pedido),
    
UNIQUE (ds_situacao_pedido)
);
INSERT INTO tb_situacao_pedido (co_situacao_pedido, ds_situacao_pedido) VALUES
    
(1, 'Pendente'),
    
(2, 'Pago'),
    
(3, 'Enviado'),
    
(4, 'Cancelado');
CREATE TABLE tb_pedido (
    
co_seq_pedido INT NOT NULL AUTO_INCREMENT,
    
dt_pedido DATETIME NOT NULL,
    
vl_total DECIMAL(10,2) NOT NULL,
    
co_usuario INT NOT NULL,
    
co_situacao_pedido INT NOT NULL,
    
PRIMARY KEY (co_seq_pedido),
    
CONSTRAINT fk_pedido_usuario FOREIGN KEY (co_usuario)
        
REFERENCES tb_usuario (co_seq_usuario),
    
CONSTRAINT fk_pedido_situacao_pedido FOREIGN KEY (co_situacao_pedido)
        
REFERENCES tb_situacao_pedido (co_situacao_pedido)
);
CREATE TABLE tb_item_pedido (
    
co_seq_item_pedido INT NOT NULL AUTO_INCREMENT,
    
qt_item INT NOT NULL,
    
vl_unitario DECIMAL(10,2) NOT NULL,   -- preço no momento da compra
    
co_pedido INT NOT NULL,
    
co_jogo INT NOT NULL,
    
PRIMARY KEY (co_seq_item_pedido),
    
UNIQUE (co_pedido, co_jogo),          -- um jogo aparece uma só vez em cada pedido
    
CONSTRAINT fk_item_pedido_pedido FOREIGN KEY (co_pedido)
        
REFERENCES tb_pedido (co_seq_pedido),
    
CONSTRAINT fk_item_pedido_jogo FOREIGN KEY (co_jogo)
        
REFERENCES tb_jogo (co_seq_jogo)
);
