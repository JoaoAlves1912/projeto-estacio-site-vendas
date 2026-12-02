SET NAMES utf8mb4;
CREATE DATABASE IF NOT EXISTS cyberpointstore CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE cyberpointstore;

CREATE TABLE produtos (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    nome VARCHAR(120) NOT NULL,
    categoria ENUM('notebooks', 'monitores', 'perifericos', 'audio') NOT NULL,
    descricao VARCHAR(255) NOT NULL,
    preco DECIMAL(10,2) NOT NULL,
    estoque INT UNSIGNED NOT NULL DEFAULT 0,
    imagem VARCHAR(180) NOT NULL,
    disponivel TINYINT(1) NOT NULL DEFAULT 1,
    criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    atualizado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    CONSTRAINT chk_produtos_preco CHECK (preco >= 0),
    CONSTRAINT chk_produtos_estoque CHECK (estoque >= 0),
    CONSTRAINT chk_produtos_disponivel CHECK (disponivel IN (0, 1))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO produtos (nome, categoria, descricao, preco, estoque, imagem, disponivel) VALUES
('TechBook Pro 14', 'notebooks', 'Notebook leve para estudos, trabalho e criação.', 3499.90, 10, 'assets/notebook.svg', 1),
('TechBook Start 15', 'notebooks', 'Praticidade e autonomia para o dia a dia.', 2499.90, 15, 'assets/notebook.svg', 1),
('Vision Monitor 24"', 'monitores', 'Imagem nítida Full HD para produzir melhor.', 899.90, 8, 'assets/monitor.svg', 1),
('Teclado Strike Mecânico', 'perifericos', 'Conforto e resposta rápida em cada tecla.', 249.90, 20, 'assets/teclado.svg', 1),
('Mouse Precision Air', 'perifericos', 'Precisão sem fio para sua mesa ficar livre.', 149.90, 30, 'assets/mouse.svg', 1),
('Headset SoundWave', 'audio', 'Som envolvente e microfone para conversar.', 159.90, 12, 'assets/headset.svg', 1);
