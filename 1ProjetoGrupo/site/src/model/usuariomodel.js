const database = require("../database/config");

function autenticar(email, senha) {
    var instrucaoSql = `
        SELECT idusuario AS id, nome, email,
        (SELECT idendereco FROM endereco WHERE fkenderecoempresa = fkcodempresa LIMIT 1) AS idEndereco
        FROM usuario WHERE email = ? AND senha = ?;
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
    // Cadastrando o admin da empresa
    var instrucaoSql = `
        INSERT INTO usuario (nome, email, senha, cpf, telefone, fkcodempresa) VALUES (?, ?, ?, ?, ?, ?);
    `;
    console.log("Executando a instrução SQL: \n" + instrucaoSql);
    return database.executar(instrucaoSql, [nome, email, senha, cpf, telefone, codEmpresa]);
}

//Cadastro das empresas
function cadastrarempres(nomeempresa, emailempresa, telefoneempresa, codigo, cnpj, razaosocial) {
    var entre = `INSERT INTO empresa (codempresa, nome_fantasia, razao_social, cnpj, email, telefone) VALUES (?, ?, ?, ?, ?, ?)`;
    console.log("Executando a instrução SQL: \n" + entre);
    return database.executar(entre, [codigo, nomeempresa, razaosocial, cnpj, emailempresa, telefoneempresa]);
}

//cadastro do endereço
function cdastrarenderço(cep, rua, numero, bairro, cidade, estado, fkEmpresa) {
    // 8 colunas -> 8 interrogações -> 8 valores (removido o fkEmpresa que valia 1)
    var endereco = `INSERT INTO endereco (cep, logradouro, numero, complemento, bairro, cidade, estado, fkEnderecoEmpresa) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`;
    console.log(`Inserindo o endereço: ${endereco}`);
    return database.executar(endereco, [cep, rua, numero, '', bairro, cidade, estado, fkEmpresa]);
}

function validarsenha(email) {
    var instrucaoSql = `SELECT idusuario AS id, email, senha FROM usuario WHERE email = ?;`;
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
