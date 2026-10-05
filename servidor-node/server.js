const express= require('express');
const mysql = require('mysql2');

const hostname = express();
const port = 3000;

 // middleware para o express entender JSON no corpo ds requisição(req.body)
 app.use(express.json());


// 1. Configura a conexão com o MySQL
const connection = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'petshopmorango'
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
});

app.get('/alunos', (req,res) => {
connection.query('SELECT * FROM alunos', (err, results) =>{
  if (err) {
   return res.status(500).json({ err: 'erro ao buscar alunos'}); 
  }
 res.json(results);
 });
});



 //const server = http.createServer((req, res) => {

  //if (req.url === '/' ) {
    //res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    //res.end('<h1>Página Inicial</h1>'); // O return impede a execução das linhas de baixo
   // return;
  //}
 
  //if (req.url === '/alunos' && req.method === 'GET') {
    //connection.query('SELECT * FROM alunos;', (err, results) => {
     // if (err) {
        //res.writeHead(500, { 'Content-Type': 'text/json; charset=utf-8' });
        //res.end(JSON.stringify({ erro: err.message }));
       // return;
     // }

      //res.writeHead(200, { 'Content-Type': 'text/json; charset=utf-8' });
      //return res.end(JSON.stringify( results ));        

    //});
   
   
    // res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    // return res.end('<h1>Lista de Alunos</h1>'); // O return impede a execução das linhas de baixo
  //}

  // Se nehuma rota acima for satisfeita, cai no 404
  //res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
 
  // Envia a resposta para o navegador/cliente
  //return res.end('<h1 style="color: red;">404 - rota não encontrada</h1>');


// });

app.listen(port, () => {
  console.log(`Servidor rodando em http://localhost:${port}/`);
});