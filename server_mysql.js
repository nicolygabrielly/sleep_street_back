const express = require('express');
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

// Conecta ao banco de dados e cria as tabelas oficiais do DER
connection.connect((err) => {
  if (err) {
    console.error('Erro ao conectar ao MySQL: ', err.stack);
    return;
  }
  console.log('Conectado ao MySQL com sucesso!');

  const createViajanteQuery = `
    CREATE TABLE IF NOT EXISTS viajante(
      id_viajante INT AUTO_INCREMENT PRIMARY KEY,
      nome VARCHAR(150) NOT NULL,
      email VARCHAR(150) NOT NULL UNIQUE,
      senha VARCHAR(255) NOT NULL,
      data_nascimento DATE NOT NULL,
      data_criacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`;
  connection.query(createViajanteQuery, (err) => {
    if (err) console.error('Erro ao criar tabela viajante: ', err.stack);
  });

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
  connection.query(createEstabelecimentoQuery, (err) => {
    if (err) console.error('Erro ao criar tabela estabelecimento: ', err.stack);
  });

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
      ativa BOOLEAN DEFAULT TRUE,
      data_criacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`;
  connection.query(createViagemQuery, (err) => {
    if (err) console.error('Erro ao criar tabela viagem: ', err.stack);
  });

  const createDespesaViagemQuery = `
    CREATE TABLE IF NOT EXISTS despesa_viagem(
      id_despesa INT AUTO_INCREMENT PRIMARY KEY,
      id_viagem INT NOT NULL,
      categoria ENUM('transporte', 'hospedagem', 'alimentacao', 'passeios') NOT NULL,
      descricao VARCHAR(150) NOT NULL,
      valor_despesa DECIMAL(10,2) NOT NULL,
      data_despesa TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (id_viagem) REFERENCES viagem(id_viagem) ON DELETE CASCADE
    )`;
  connection.query(createDespesaViagemQuery, (err) => {
    if (err) console.error('Erro ao criar tabela despesa_viagem: ', err.stack);
  });
});

// ================= ROTAS DE AUTENTICAÇÃO (RF01) =================
app.post('/viajantes', (req, res) => {
  const { nome, email, senha, data_nascimento } = req.body;
  const sql = 'INSERT INTO viajante (nome, email, senha, data_nascimento) VALUES (?, ?, ?, ?)';
  connection.query(sql, [nome, email, senha, data_nascimento], (err, result) => {
    if (err) {
      return res.status(500).json({ erro: 'Erro ao cadastrar viajante (e-mail já existe ou dados inválidos).' });
    }
    res.status(201).json({ id_viajante: result.insertId, message: 'Viajante cadastrado com sucesso!' });
  });
});

app.post('/login', (req, res) => {
  const { email, senha } = req.body;
  const sql = 'SELECT id_viajante, nome, email, data_nascimento FROM viajante WHERE email = ? AND senha = ?';
  connection.query(sql, [email, senha], (err, results) => {
    if (err) {
      return res.status(500).json({ erro: 'Erro interno no servidor.' });
    }
    if (results.length === 0) {
      return res.status(401).json({ erro: 'E-mail ou senha incorretos.' });
    }
    res.json({ viajante: results[0] });
  });
});

// ================= ROTAS DE ESTABELECIMENTOS (RF03) =================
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

app.post('/estabelecimentos', (req, res) => {
  const { nome, categoria, faixa_preco, avaliacao_media, latitude, longitude, horario_abertura, horario_fechamento, ativo } = req.body;
  const sql = `INSERT INTO estabelecimento (nome, categoria, faixa_preco, avaliacao_media, latitude, longitude, horario_abertura, horario_fechamento, ativo)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`;
  connection.query(sql, [nome, categoria, faixa_preco, avaliacao_media, latitude ?? -27.5954, longitude ?? -48.5480, horario_abertura, horario_fechamento, ativo ?? true], (err, result) => {
    if (err) {
      return res.status(500).json({ err: 'erro ao cadastrar estabelecimento' });
    }
    res.status(201).json({ id_estabelecimento: result.insertId, message: 'Estabelecimento cadastrado' });
  });
});

// ================= ROTAS DE VIAGENS (RF02 / RF04) =================
// Listar viagens com o total já gasto somado da tabela despesa_viagem
app.get('/viagens', (req, res) => {
  const sql = `
    SELECT 
      v.*,
      COALESCE(SUM(d.valor_despesa), 0) AS total_gasto
    FROM viagem v
    LEFT JOIN despesa_viagem d ON v.id_viagem = d.id_viagem
    GROUP BY v.id_viagem
    ORDER BY v.id_viagem DESC
  `;
  connection.query(sql, (err, results) => {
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
  connection.query(
    sql,
    [
      id_viajante || 1,
      titulo_viagem,
      tipo_viagem,
      destino_cidade,
      destino_pais || 'Brasil',
      fuso_horario_destino || 'America/Sao_Paulo',
      data_inicio,
      data_fim,
      orcamento_total,
      ativa ?? true
    ],
    (err, result) => {
      if (err) {
        return res.status(500).json({ err: 'erro ao cadastrar viagem', detalhes: err.message });
      }
      res.status(201).json({ id_viagem: result.insertId, message: 'Viagem cadastrada' });
    }
  );
});

// Atualizar viagem (editar dados ou cancelar/desativar)
app.put('/viagens/:id', (req, res) => {
  const { id } = req.params;
  const { titulo_viagem, tipo_viagem, destino_cidade, destino_pais, orcamento_total, ativa } = req.body;

  if (ativa !== undefined && titulo_viagem === undefined) {
    connection.query('UPDATE viagem SET ativa = ? WHERE id_viagem = ?', [ativa, id], (err) => {
      if (err) return res.status(500).json({ err: 'erro ao atualizar status da viagem' });
      res.json({ message: 'Status da viagem atualizado' });
    });
    return;
  }

  const sql = `
    UPDATE viagem 
    SET titulo_viagem = ?, tipo_viagem = ?, destino_cidade = ?, destino_pais = ?, orcamento_total = ?
    WHERE id_viagem = ?
  `;
  connection.query(
    sql,
    [titulo_viagem, tipo_viagem, destino_cidade, destino_pais || 'Brasil', orcamento_total, id],
    (err) => {
      if (err) {
        return res.status(500).json({ err: 'erro ao atualizar viagem' });
      }
      res.json({ message: 'Viagem atualizada com sucesso' });
    }
  );
});

// Excluir viagem (DELETE)
app.delete('/viagens/:id', (req, res) => {
  const { id } = req.params;
  connection.query('DELETE FROM viagem WHERE id_viagem = ?', [id], (err) => {
    if (err) {
      return res.status(500).json({ err: 'erro ao excluir viagem' });
    }
    res.json({ message: 'Viagem excluída com sucesso' });
  });
});

// ================= ROTAS DE DESPESAS (RF04) =================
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