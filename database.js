const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'matrizes.db');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Erro ao conectar ao banco de dados:', err);
  } else {
    console.log('Conectado ao banco de dados SQLite');
  }
});

// Criar tabelas
db.serialize(() => {
  // Tabela de Matrizes
  db.run(`
    CREATE TABLE IF NOT EXISTS matrizes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT NOT NULL,
      dimensao_linhas INTEGER NOT NULL,
      dimensao_colunas INTEGER NOT NULL,
      valores TEXT NOT NULL,
      descricao TEXT,
      data_criacao DATETIME DEFAULT CURRENT_TIMESTAMP,
      data_atualizacao DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Tabela de Operações com Matrizes
  db.run(`
    CREATE TABLE IF NOT EXISTS operacoes_matrizes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome_operacao TEXT NOT NULL,
      tipo_operacao TEXT NOT NULL,
      matriz1_id INTEGER,
      matriz2_id INTEGER,
      resultado TEXT,
      determinante REAL,
      descricao TEXT,
      data_criacao DATETIME DEFAULT CURRENT_TIMESTAMP,
      data_atualizacao DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(matriz1_id) REFERENCES matrizes(id),
      FOREIGN KEY(matriz2_id) REFERENCES matrizes(id)
    )
  `);
});

module.exports = db;
