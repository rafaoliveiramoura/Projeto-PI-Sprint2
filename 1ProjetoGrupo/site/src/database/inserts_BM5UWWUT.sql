-- =====================================================================
-- Inserts de teste para a empresa BM5UWWUT
-- Rodar DEPOIS do script_tetria.sql (MySQL 8+)
-- Os IDs são capturados com LAST_INSERT_ID(), então funciona mesmo
-- que já existam outros dados no banco.
-- =====================================================================
USE tetria;

-- ---------------------------------------------------------------------
-- EMPRESA (INSERT IGNORE: se a empresa já foi cadastrada pelo site, é ignorado)
-- ---------------------------------------------------------------------
INSERT IGNORE INTO empresa (codempresa, nome_fantasia, razao_social, cnpj, email, telefone)
VALUES ('BM5UWWUT', 'Mel do Vale', 'Mel do Vale Apicultura LTDA', '12345678000190', 'contato@meldovale.com.br', '(11)98765-4321');

-- ---------------------------------------------------------------------
-- FUNCIONÁRIOS + LOGIN
-- ---------------------------------------------------------------------
INSERT INTO funcionario (nome, cpf, telefone, fkcodempresa)
VALUES ('Carlos Andrade', '123.456.789-00', '(11)91111-1111', 'BM5UWWUT');
SET @gestor = LAST_INSERT_ID();

INSERT INTO login (email, senha, fkfuncionario)
VALUES ('carlos@meldovale.com.br', 'Senha@123', @gestor);

INSERT INTO funcionario (nome, cpf, telefone, fkcodempresa, fkresponsavel)
VALUES ('Mariana Souza', '987.654.321-00', '(11)92222-2222', 'BM5UWWUT', @gestor);
SET @func2 = LAST_INSERT_ID();

INSERT INTO login (email, senha, fkfuncionario)
VALUES ('mariana@meldovale.com.br', 'Senha@123', @func2);

-- ---------------------------------------------------------------------
-- ENDEREÇOS (APIÁRIOS)
-- ---------------------------------------------------------------------
-- apiário 1: reaproveita o endereço já cadastrado pelo site (se não houver, cria um)
INSERT INTO endereco (cep, numero, complemento, logradouro, bairro, cidade, estado, fkenderecoempresa)
SELECT '13100-000', '450', 'Sítio Boa Vista', 'Estrada Municipal do Mel', 'Zona Rural', 'Campinas', 'SP', 'BM5UWWUT'
 WHERE NOT EXISTS (SELECT 1 FROM endereco WHERE fkenderecoempresa = 'BM5UWWUT');
SET @end1 = (SELECT MIN(idendereco) FROM endereco WHERE fkenderecoempresa = 'BM5UWWUT');

INSERT INTO endereco (cep, numero, complemento, logradouro, bairro, cidade, estado, fkenderecoempresa)
VALUES ('13900-000', '1200', 'Fazenda Florada', 'Rodovia SP-340 km 150', 'Zona Rural', 'Mogi Mirim', 'SP', 'BM5UWWUT');
SET @end2 = LAST_INSERT_ID();

-- ---------------------------------------------------------------------
-- CONFIGURAÇÕES (uma por endereço)
-- ---------------------------------------------------------------------
INSERT INTO configuracoes (temp_min_ideal, temp_max_ideal, temp_alerta_frio, temp_alerta_calor,
                           umid_min_ideal, umid_max_ideal, umid_alerta_seco, umid_alerta_excessiva,
                           fkenderecoconfiguracoes)
VALUES (33.00, 36.00, 30.00, 38.00, 50.00, 70.00, 40.00, 80.00, @end1),
       (33.00, 36.00, 30.00, 38.00, 50.00, 70.00, 40.00, 80.00, @end2);

-- ---------------------------------------------------------------------
-- COLETAS DE MEL
-- ---------------------------------------------------------------------
INSERT INTO coleta (data_registro, qtd_colhida, fkcoletaendereco) VALUES
('2025-03-15', 42.50, @end1),
('2025-06-20', 38.00, @end1),
('2025-09-18', 51.20, @end1),
('2025-12-10', 47.80, @end1),
('2026-03-12', 55.30, @end1),
('2026-06-22', 44.10, @end1),
('2026-09-15', 58.70, @end1),
('2025-04-05', 30.00, @end2),
('2025-10-02', 35.60, @end2),
('2026-04-08', 39.90, @end2),
('2026-10-01', 41.20, @end2);

-- ---------------------------------------------------------------------
-- COLMEIAS
-- ---------------------------------------------------------------------
INSERT INTO colmeia (codigo, localizacao, statuss, fkendereco) VALUES ('CLM-001', 'Fileira A - Posição 1', 1, @end1);
SET @c1 = LAST_INSERT_ID();
INSERT INTO colmeia (codigo, localizacao, statuss, fkendereco) VALUES ('CLM-002', 'Fileira A - Posição 2', 1, @end1);
SET @c2 = LAST_INSERT_ID();
INSERT INTO colmeia (codigo, localizacao, statuss, fkendereco) VALUES ('CLM-003', 'Fileira B - Posição 1', 1, @end1);
SET @c3 = LAST_INSERT_ID();
INSERT INTO colmeia (codigo, localizacao, statuss, fkendereco) VALUES ('CLM-004', 'Fileira B - Posição 2', 0, @end1); -- inativa
SET @c4 = LAST_INSERT_ID();
INSERT INTO colmeia (codigo, localizacao, statuss, fkendereco) VALUES ('CLM-101', 'Galpão Norte - 1', 1, @end2);
SET @c5 = LAST_INSERT_ID();
INSERT INTO colmeia (codigo, localizacao, statuss, fkendereco) VALUES ('CLM-102', 'Galpão Norte - 2', 1, @end2);
SET @c6 = LAST_INSERT_ID();

-- ---------------------------------------------------------------------
-- RESPONSÁVEIS PELAS COLMEIAS
-- ---------------------------------------------------------------------
INSERT INTO responsavel_colmeia (fkfuncionario, fkcolmeia) VALUES
(@gestor, @c1), (@gestor, @c2), (@func2, @c3), (@func2, @c4), (@gestor, @c5), (@func2, @c6);

-- ---------------------------------------------------------------------
-- SENSORES (interno = dentro da colmeia, externo = ambiente do apiário)
-- ---------------------------------------------------------------------
INSERT INTO sensor (nome, tiposensor, fkcolmeia) VALUES ('DHT11 - CLM-001', 'interno', @c1);
SET @s1 = LAST_INSERT_ID();
INSERT INTO sensor (nome, tiposensor, fkcolmeia) VALUES ('DHT11 - CLM-002', 'interno', @c2);
SET @s2 = LAST_INSERT_ID();
INSERT INTO sensor (nome, tiposensor, fkcolmeia) VALUES ('DHT11 - CLM-003', 'interno', @c3);
SET @s3 = LAST_INSERT_ID();
INSERT INTO sensor (nome, tiposensor, statussensor, fkcolmeia) VALUES ('DHT11 - CLM-004', 'interno', 'inativo', @c4);
SET @s4 = LAST_INSERT_ID();
INSERT INTO sensor (nome, tiposensor, fkcolmeia) VALUES ('DHT11 - CLM-101', 'interno', @c5);
SET @s5 = LAST_INSERT_ID();
INSERT INTO sensor (nome, tiposensor, fkcolmeia) VALUES ('DHT11 - CLM-102', 'interno', @c6);
SET @s6 = LAST_INSERT_ID();
INSERT INTO sensor (nome, tiposensor, fkendereco_sexterno) VALUES ('DHT11 - Externo Sítio', 'externo', @end1);
SET @se1 = LAST_INSERT_ID();
INSERT INTO sensor (nome, tiposensor, fkendereco_sexterno) VALUES ('DHT11 - Externo Fazenda', 'externo', @end2);
SET @se2 = LAST_INSERT_ID();

-- ---------------------------------------------------------------------
-- LEITURAS: últimos 7 dias, uma a cada 10 minutos, para cada sensor ativo
-- (curva diária com seno + ruído; CLM-002 tem picos de calor e CLM-003
--  fica mais seca, para aparecerem alertas na dashboard)
-- ---------------------------------------------------------------------
SET SESSION cte_max_recursion_depth = 2000;

INSERT INTO coleta_dados (temperatura, umidade, dt_hora, fksensor)
WITH RECURSIVE tempo (n, dt) AS (
    SELECT 0, DATE_SUB(DATE_FORMAT(NOW(), '%Y-%m-%d %H:%i:00'), INTERVAL 7 DAY)
    UNION ALL
    SELECT n + 1, DATE_ADD(dt, INTERVAL 10 MINUTE) FROM tempo WHERE n < 1007
),
sensores (idsensor, base_t, amp_t, base_u, amp_u) AS (
    SELECT @s1,  34.5, 1.0, 60, 5 UNION ALL
    SELECT @s2,  35.5, 2.8, 58, 6 UNION ALL   -- passa de 38 °C à tarde
    SELECT @s3,  34.0, 1.2, 45, 7 UNION ALL   -- umidade baixa
    SELECT @s5,  34.8, 0.9, 62, 4 UNION ALL
    SELECT @s6,  33.8, 1.5, 66, 8 UNION ALL
    SELECT @se1, 23.0, 6.0, 65, 15 UNION ALL
    SELECT @se2, 22.0, 6.5, 70, 15
)
SELECT ROUND(s.base_t + s.amp_t * SIN(2 * PI() * (HOUR(t.dt) - 9) / 24) + (RAND() - 0.5), 2),
       ROUND(s.base_u - s.amp_u * SIN(2 * PI() * (HOUR(t.dt) - 9) / 24) + (RAND() * 4 - 2), 2),
       t.dt,
       s.idsensor
  FROM tempo t
 CROSS JOIN sensores s
 ORDER BY t.dt, s.idsensor;

-- Conferência rápida
SELECT e.codempresa, en.idendereco, c.codigo, s.tiposensor, COUNT(cd.idcoleta) AS leituras
  FROM empresa e
  JOIN endereco en ON en.fkenderecoempresa = e.codempresa
  LEFT JOIN colmeia c ON c.fkendereco = en.idendereco
  LEFT JOIN sensor s ON s.fkcolmeia = c.idcolmeia
  LEFT JOIN coleta_dados cd ON cd.fksensor = s.idsensor
 WHERE e.codempresa = 'BM5UWWUT'
 GROUP BY e.codempresa, en.idendereco, c.codigo, s.tiposensor;
