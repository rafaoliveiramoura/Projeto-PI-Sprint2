const database = require("../database/config");

// lista todas as coletas de um apiário, da mais antiga para a mais recente
function listar(idEndereco) {
    const instrucaoSql = `
        SELECT idcoleta AS id,
               DATE_FORMAT(data_registro, '%d/%m/%Y') AS data,
               YEAR(data_registro) AS ano,
               qtd_colhida AS quantidade
        FROM coleta
        WHERE fkcoletaendereco = ?
        ORDER BY data_registro, idcoleta;
    `;
    console.log("Executando a instrução SQL (listar coletas de mel): \n" + instrucaoSql);
    return database.executar(instrucaoSql, [idEndereco]);
}

// registra uma nova coleta (data no formato AAAA-MM-DD)
function cadastrar(dataColeta, quantidade, idEndereco) {
    const instrucaoSql = `
        INSERT INTO coleta (data_registro, qtd_colhida, fkcoletaendereco)
        VALUES (?, ?, ?);
    `;
    console.log("Executando a instrução SQL (cadastrar coleta de mel): \n" + instrucaoSql);
    return database.executar(instrucaoSql, [dataColeta, quantidade, idEndereco]);
}

module.exports = {
    listar,
    cadastrar
};
