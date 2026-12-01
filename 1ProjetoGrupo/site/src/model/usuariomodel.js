const database = require("../database/config");

function autenticar(email, senha) {
    var instrucaoSql = `
        SELECT f.idfuncionario AS id, f.nome, l.email, f.fkcodempresa AS codEmpresa,
               (SELECT e.idendereco FROM endereco e
                 WHERE e.fkenderecoempresa = f.fkcodempresa
                 ORDER BY e.idendereco LIMIT 1) AS idEndereco
          FROM login l
          JOIN funcionario f ON f.idfuncionario = l.fkfuncionario
         WHERE l.email = ? AND l.senha = ?;
    `;
    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql, [email, senha]);
}

function autenticarempres(emailempresa, codigo) {
    var instrucaoSql = `SELECT codempresa AS codigo, nome_fantasia, email AS emailempresa FROM empresa WHERE email = ? AND codempresa = ?;`;
    console.log("Executando a instrução SQL de autenticação empresa: \n" + instrucaoSql);
    return database.executar(instrucaoSql, [emailempresa, codigo]);
}

function cadastrar(nome, email, senha, cpf, telefone, codEmpresa) {
    var insertFuncionario = `
        INSERT INTO funcionario (nome, cpf, telefone, fkcodempresa) VALUES (?, ?, ?, ?);
    `;
    var insertLogin = `
        INSERT INTO login (email, senha, fkfuncionario) VALUES (?, ?, ?);
    `;
    console.log("Executando a instrução SQL: \n" + insertFuncionario + insertLogin);

    return database.executar(insertFuncionario, [nome, cpf, telefone, codEmpresa])
        .then(function (resultado) {
            var idFuncionario = resultado.insertId;

            return database.executar(insertLogin, [email, senha, idFuncionario])
                .then(function () {
                    return { idFuncionario: idFuncionario, email: email };
                })
                .catch(function (erro) {
                    return database.executar(`DELETE FROM funcionario WHERE idfuncionario = ?;`, [idFuncionario])
                        .then(function () { throw erro; });
                });
        });
}

function cadastrarempres(nomeempresa, emailempresa, telefoneempresa, codigo, cnpj, razaosocial) {
    var entre = `INSERT INTO empresa (codempresa, nome_fantasia, razao_social, cnpj, email, telefone) VALUES (?, ?, ?, ?, ?, ?)`;
    console.log("Executando a instrução SQL: \n" + entre);
    return database.executar(entre, [
        codigo, nomeempresa, razaosocial, cnpj, emailempresa, telefoneempresa
    ]);
}

function cdastrarenderço(cep, rua, numero, bairro, cidade, estado, fkEmpresa) {
    var endereco = `INSERT INTO endereco (cep, logradouro, numero, complemento, bairro, cidade, estado, fkenderecoempresa) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`;
    console.log(`Inserindo o endereço: ${endereco}`);
    return database.executar(endereco, [cep, rua, numero, '', bairro, cidade, estado, fkEmpresa]);
}

function validarsenha(email) {
    var instrucaoSql = `SELECT fkfuncionario AS id, email, senha FROM login WHERE email = ?;`;
    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql, [email]).then(function (resultado) {
        if (resultado.length > 0) {
            return resultado[0].senha;
        } else {
            console.error("Usuario não encotrado no BD");
            return null;
        }
    });
}

module.exports = {
    autenticar,
    cadastrar,
    cadastrarempres,
    validarsenha,
    cdastrarenderço,
    autenticarempres
};
