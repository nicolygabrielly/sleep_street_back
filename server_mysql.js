const express= require('express');
const mysql = require('mysql2');
const cors = require('cors');

const app = express();
const port = process.env.PORT || 3000;

 app.use(cors());
 app.use(express.json());


// 1. Configura a conexão com o MySQL
const connection = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'sleep_street'
});

// Conecta ao banco de dados
connection.connect((err) => {
    if (err) {
      console.error('Erro ao conectar ao MySQL: ', err.stack );
      return;
    }
    console.log('Conectado ao MySQL com sucesso!');

    // Cria a tabela 'alunos'  caso ela não exista
    const createTableQuery = `
      CREATE TABLE IF NOT EXISTS alunos(
        id INT AUTO_INCREMENT PRIMARY KEY,
        nome VARCHAR(255) NOT NULL
      )`;
      connection.query( createTableQuery, (err) => {
        if (err) {
          console.error('Erro ao criar tabela: ', err.stack );
          return;
        }
      } );

      // Cria a tabela 'estabelecimento' (Atende ao RF03)
    const createEstabelecimentoQuery = `
    CREATE TABLE IF NOT EXISTS estabelecimento(
      id_estabelecimento INT AUTO_INCREMENT PRIMARY KEY,
      nome VARCHAR(150) NOT NULL,
      categoria ENUM('restaurante', 'mercado', 'atracao', 'hospedagem') NOT NULL,
      faixa_preco ENUM('$', '$$', '$$$', '$$$$') NOT NULL,
      avaliacao_media DECIMAL(3,2),
      latitude DECIMAL(10,8) NOT NULL,
      longitude DECIMAL(11,8) NOT NULL,
      horario_abertura TIME,
      horario_fechamento TIME,
      ativo BOOLEAN
    )`;
    connection.query( createEstabelecimentoQuery, (err) => {
    if (err) {
      console.error('Erro ao criar tabela estabelecimento: ', err.stack );
      return;
    }
    } );

    const createViagemQuery = `
    CREATE TABLE IF NOT EXISTS viagem(
      id_viagem INT AUTO_INCREMENT PRIMARY KEY,
      id_viajante INT NOT NULL,
      titulo_viagem VARCHAR(120) NOT NULL,
      tipo_viagem ENUM('lazer', 'negocios') NOT NULL,
      destino_cidade VARCHAR(100) NOT NULL,
      destino_pais VARCHAR(100) NOT NULL,
      fuso_horario_destino VARCHAR(50),
      data_inicio DATE NOT NULL,
      data_fim DATE NOT NULL,
      orcamento_total DECIMAL(12,2) NOT NULL,
      ativa BOOLEAN,
      data_criacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`;
    connection.query( createViagemQuery, (err) => {
    if (err) {
      console.error('Erro ao criar tabela viagem: ', err.stack );
      return;
    }
    } );


    const createDespesaViagemQuery = `
    CREATE TABLE IF NOT EXISTS despesa_viagem(
      id_despesa INT AUTO_INCREMENT PRIMARY KEY,
      id_viagem INT NOT NULL,
      categoria ENUM('transporte', 'hospedagem', 'alimentacao', 'passeios') NOT NULL,
      descricao VARCHAR(150) NOT NULL,
      valor_despesa DECIMAL(10,2) NOT NULL,
      data_despesa TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (id_viagem) REFERENCES viagem(id_viagem)
    )`;
    connection.query( createDespesaViagemQuery, (err) => {
    if (err) {
      console.error('Erro ao criar tabela despesa_viagem: ', err.stack );
      return;
    }
    } );




});

app.get('/alunos', (req,res) => {
connection.query('SELECT * FROM alunos', (err, results) =>{
  if (err) {
   return res.status(500).json({ err: 'erro ao buscar alunos'}); 
  }
 res.json(results);
 });
});


app.get('/estabelecimentos', (req, res) => {
  const { faixa_preco, categoria } = req.query;
  let sql = 'SELECT * FROM estabelecimento';
  const params = [];

  if (faixa_preco && categoria) {
    sql += ' WHERE faixa_preco = ? AND categoria = ?';
    params.push(faixa_preco, categoria);
  } else if (faixa_preco) {
    sql += ' WHERE faixa_preco = ?';
    params.push(faixa_preco);
  } else if (categoria) {
    sql += ' WHERE categoria = ?';
    params.push(categoria);
  }

  sql += ' ORDER BY avaliacao_media DESC';

  connection.query(sql, params, (err, results) => {
    if (err) {
      return res.status(500).json({ err: 'erro ao buscar estabelecimentos' });
    }
    res.json(results);
  });
});

// Cadastrar estabelecimento
app.post('/estabelecimentos', (req, res) => {
  const { nome, categoria, faixa_preco, avaliacao_media, latitude, longitude, horario_abertura, horario_fechamento, ativo } = req.body;
  const sql = `INSERT INTO estabelecimento (nome, categoria, faixa_preco, avaliacao_media, latitude, longitude, horario_abertura, horario_fechamento, ativo)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`;
  connection.query(sql, [nome, categoria, faixa_preco, avaliacao_media, latitude, longitude, horario_abertura, horario_fechamento, ativo ?? true], (err, result) => {
    if (err) {
      return res.status(500).json({ err: 'erro ao cadastrar estabelecimento' });
    }
    res.status(201).json({ id_estabelecimento: result.insertId, message: 'Estabelecimento cadastrado' });
  });
});


// Listar viagens
app.get('/viagens', (req, res) => {
  connection.query('SELECT * FROM viagem', (err, results) => {
    if (err) {
      return res.status(500).json({ err: 'erro ao buscar viagens' });
    }
    res.json(results);
  });
});

// Cadastrar viagem
app.post('/viagens', (req, res) => {
  const { id_viajante, titulo_viagem, tipo_viagem, destino_cidade, destino_pais, fuso_horario_destino, data_inicio, data_fim, orcamento_total, ativa } = req.body;
  const sql = `INSERT INTO viagem (id_viajante, titulo_viagem, tipo_viagem, destino_cidade, destino_pais, fuso_horario_destino, data_inicio, data_fim, orcamento_total, ativa)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
  connection.query(sql, [id_viajante || 1, titulo_viagem, tipo_viagem, destino_cidade, destino_pais, fuso_horario_destino, data_inicio, data_fim, orcamento_total, ativa ?? true], (err, result) => {
    if (err) {
      return res.status(500).json({ err: 'erro ao cadastrar viagem' });
    }
    res.status(201).json({ id_viagem: result.insertId, message: 'Viagem cadastrada' });
  });
});

// Listar despesas (todas ou filtradas por id_viagem)
app.get('/despesas', (req, res) => {
  const { id_viagem } = req.query;
  let sql = 'SELECT * FROM despesa_viagem';
  const params = [];

  if (id_viagem) {
    sql += ' WHERE id_viagem = ?';
    params.push(id_viagem);
  }

  connection.query(sql, params, (err, results) => {
    if (err) {
      return res.status(500).json({ err: 'erro ao buscar despesas' });
    }
    res.json(results);
  });
});

// Registrar despesa
app.post('/despesas', (req, res) => {
  const { id_viagem, categoria, descricao, valor_despesa } = req.body;
  const sql = 'INSERT INTO despesa_viagem (id_viagem, categoria, descricao, valor_despesa) VALUES (?, ?, ?, ?)';
  connection.query(sql, [id_viagem, categoria, descricao, valor_despesa], (err, result) => {
    if (err) {
      return res.status(500).json({ err: 'erro ao registrar despesa' });
    }
    res.status(201).json({ id_despesa: result.insertId, message: 'Despesa registrada' });
  });
});

// Excluir despesa
app.delete('/despesas/:id', (req, res) => {
  const { id } = req.params;
  connection.query('DELETE FROM despesa_viagem WHERE id_despesa = ?', [id], (err) => {
    if (err) {
      return res.status(500).json({ err: 'erro ao excluir despesa' });
    }
    res.json({ message: 'Despesa removida' });
  });
});

app.get('/consolidacao/:id_viagem', (req, res) => {
  const { id_viagem } = req.params;
  const sql = `
    SELECT 
      v.id_viagem,
      v.titulo_viagem,
      v.orcamento_total,
      COALESCE(SUM(d.valor_despesa), 0) AS total_gasto,
      (v.orcamento_total - COALESCE(SUM(d.valor_despesa), 0)) AS saldo_restante
    FROM viagem v
    LEFT JOIN despesa_viagem d ON v.id_viagem = d.id_viagem
    WHERE v.id_viagem = ?
    GROUP BY v.id_viagem
  `;
  connection.query(sql, [id_viagem], (err, results) => {
    if (err) {
      return res.status(500).json({ err: 'erro ao consolidar despesas' });
    }
    res.json(results[0] || {});
  });
});

app.listen(port, () => {
  console.log(`Servidor rodando em http://localhost:${port}/`);
});