const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const db = require('./database');
const path = require('path');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static('public'));

// ==================== ROTAS MATRIZES ====================

// GET - Listar todas as matrizes
app.get('/api/matrizes', (req, res) => {
  db.all('SELECT * FROM matrizes ORDER BY data_criacao DESC', (err, rows) => {
    if (err) {
      return res.status(500).json({ erro: err.message });
    }
    res.json(rows);
  });
});

// GET - Obter uma matriz por ID
app.get('/api/matrizes/:id', (req, res) => {
  const { id } = req.params;
  db.get('SELECT * FROM matrizes WHERE id = ?', [id], (err, row) => {
    if (err) {
      return res.status(500).json({ erro: err.message });
    }
    if (!row) {
      return res.status(404).json({ erro: 'Matriz não encontrada' });
    }
    row.valores = JSON.parse(row.valores);
    res.json(row);
  });
});

// POST - Criar nova matriz
app.post('/api/matrizes', (req, res) => {
  const { nome, dimensao_linhas, dimensao_colunas, valores, descricao } = req.body;

  if (!nome || !dimensao_linhas || !dimensao_colunas || !valores) {
    return res.status(400).json({ erro: 'Campos obrigatórios: nome, dimensao_linhas, dimensao_colunas, valores' });
  }

  const valoresJSON = JSON.stringify(valores);
  const sql = `INSERT INTO matrizes (nome, dimensao_linhas, dimensao_colunas, valores, descricao) 
               VALUES (?, ?, ?, ?, ?)`;

  db.run(sql, [nome, dimensao_linhas, dimensao_colunas, valoresJSON, descricao], function(err) {
    if (err) {
      return res.status(500).json({ erro: err.message });
    }
    res.status(201).json({ id: this.lastID, nome, dimensao_linhas, dimensao_colunas, valores, descricao });
  });
});

// PUT - Atualizar matriz
app.put('/api/matrizes/:id', (req, res) => {
  const { id } = req.params;
  const { nome, dimensao_linhas, dimensao_colunas, valores, descricao } = req.body;

  db.get('SELECT * FROM matrizes WHERE id = ?', [id], (err, row) => {
    if (err) {
      return res.status(500).json({ erro: err.message });
    }
    if (!row) {
      return res.status(404).json({ erro: 'Matriz não encontrada' });
    }

    const novoNome = nome || row.nome;
    const novasDimensoes_linhas = dimensao_linhas || row.dimensao_linhas;
    const novasDimensoes_colunas = dimensao_colunas || row.dimensao_colunas;
    const novosValores = valores ? JSON.stringify(valores) : row.valores;
    const novaDescricao = descricao || row.descricao;

    const sql = `UPDATE matrizes SET nome = ?, dimensao_linhas = ?, dimensao_colunas = ?, valores = ?, 
                 descricao = ?, data_atualizacao = CURRENT_TIMESTAMP WHERE id = ?`;

    db.run(sql, [novoNome, novasDimensoes_linhas, novasDimensoes_colunas, novosValores, novaDescricao, id], function(err) {
      if (err) {
        return res.status(500).json({ erro: err.message });
      }
      res.json({ id, nome: novoNome, dimensao_linhas: novasDimensoes_linhas, dimensao_colunas: novasDimensoes_colunas, valores: JSON.parse(novosValores), descricao: novaDescricao });
    });
  });
});

// DELETE - Deletar matriz
app.delete('/api/matrizes/:id', (req, res) => {
  const { id } = req.params;

  db.get('SELECT * FROM matrizes WHERE id = ?', [id], (err, row) => {
    if (err) {
      return res.status(500).json({ erro: err.message });
    }
    if (!row) {
      return res.status(404).json({ erro: 'Matriz não encontrada' });
    }

    db.run('DELETE FROM matrizes WHERE id = ?', [id], function(err) {
      if (err) {
        return res.status(500).json({ erro: err.message });
      }
      res.json({ mensagem: 'Matriz deletada com sucesso', id });
    });
  });
});

// ==================== ROTAS OPERAÇÕES MATRIZES ====================

// GET - Listar todas as operações
app.get('/api/operacoes', (req, res) => {
  db.all('SELECT * FROM operacoes_matrizes ORDER BY data_criacao DESC', (err, rows) => {
    if (err) {
      return res.status(500).json({ erro: err.message });
    }
    res.json(rows);
  });
});

// GET - Obter uma operação por ID
app.get('/api/operacoes/:id', (req, res) => {
  const { id } = req.params;
  db.get('SELECT * FROM operacoes_matrizes WHERE id = ?', [id], (err, row) => {
    if (err) {
      return res.status(500).json({ erro: err.message });
    }
    if (!row) {
      return res.status(404).json({ erro: 'Operação não encontrada' });
    }
    if (row.resultado) row.resultado = JSON.parse(row.resultado);
    res.json(row);
  });
});

// POST - Criar nova operação
app.post('/api/operacoes', (req, res) => {
  const { nome_operacao, tipo_operacao, matriz1_id, matriz2_id, descricao } = req.body;

  if (!nome_operacao || !tipo_operacao) {
    return res.status(400).json({ erro: 'Campos obrigatórios: nome_operacao, tipo_operacao' });
  }

  // Buscar matrizes
  db.get('SELECT * FROM matrizes WHERE id = ?', [matriz1_id], (err, matriz1) => {
    if (err) {
      return res.status(500).json({ erro: err.message });
    }

    let resultado = null;
    let determinante = null;

    if (tipo_operacao === 'transposicao' && matriz1) {
      resultado = transporMatriz(JSON.parse(matriz1.valores), matriz1.dimensao_linhas, matriz1.dimensao_colunas);
    } else if (tipo_operacao === 'determinante_2x2' && matriz1) {
      const valores = JSON.parse(matriz1.valores);
      if (matriz1.dimensao_linhas === 2 && matriz1.dimensao_colunas === 2) {
        determinante = valores[0][0] * valores[1][1] - valores[0][1] * valores[1][0];
      }
    } else if (tipo_operacao === 'rotacao_90' && matriz1) {
      resultado = rodaCimal90Graus(JSON.parse(matriz1.valores), matriz1.dimensao_linhas, matriz1.dimensao_colunas);
    } else if (tipo_operacao === 'soma' && matriz1 && matriz2_id) {
      db.get('SELECT * FROM matrizes WHERE id = ?', [matriz2_id], (err2, matriz2) => {
        if (err2 || !matriz2) {
          return res.status(400).json({ erro: 'Matriz 2 não encontrada' });
        }
        resultado = somaMatrizes(JSON.parse(matriz1.valores), JSON.parse(matriz2.valores), matriz1.dimensao_linhas, matriz1.dimensao_colunas);
        salvarOperacao();
      });
      return;
    } else if (tipo_operacao === 'multiplicacao' && matriz1 && matriz2_id) {
      db.get('SELECT * FROM matrizes WHERE id = ?', [matriz2_id], (err2, matriz2) => {
        if (err2 || !matriz2) {
          return res.status(400).json({ erro: 'Matriz 2 não encontrada' });
        }
        resultado = multiplicaMatrizes(JSON.parse(matriz1.valores), JSON.parse(matriz2.valores), matriz1.dimensao_linhas, matriz1.dimensao_colunas, matriz2.dimensao_linhas, matriz2.dimensao_colunas);
        salvarOperacao();
      });
      return;
    }

    salvarOperacao();

    function salvarOperacao() {
      const resultadoJSON = resultado ? JSON.stringify(resultado) : null;
      const sql = `INSERT INTO operacoes_matrizes (nome_operacao, tipo_operacao, matriz1_id, matriz2_id, resultado, determinante, descricao) 
                   VALUES (?, ?, ?, ?, ?, ?, ?)`;

      db.run(sql, [nome_operacao, tipo_operacao, matriz1_id, matriz2_id, resultadoJSON, determinante, descricao], function(err) {
        if (err) {
          return res.status(500).json({ erro: err.message });
        }
        res.status(201).json({ 
          id: this.lastID, 
          nome_operacao, 
          tipo_operacao, 
          matriz1_id, 
          matriz2_id, 
          resultado,
          determinante,
          descricao 
        });
      });
    }
  });
});

// PUT - Atualizar operação
app.put('/api/operacoes/:id', (req, res) => {
  const { id } = req.params;
  const { nome_operacao, tipo_operacao, descricao } = req.body;

  db.get('SELECT * FROM operacoes_matrizes WHERE id = ?', [id], (err, row) => {
    if (err) {
      return res.status(500).json({ erro: err.message });
    }
    if (!row) {
      return res.status(404).json({ erro: 'Operação não encontrada' });
    }

    const novoNome = nome_operacao || row.nome_operacao;
    const novoTipo = tipo_operacao || row.tipo_operacao;
    const novaDescricao = descricao || row.descricao;

    const sql = `UPDATE operacoes_matrizes SET nome_operacao = ?, tipo_operacao = ?, descricao = ?, 
                 data_atualizacao = CURRENT_TIMESTAMP WHERE id = ?`;

    db.run(sql, [novoNome, novoTipo, novaDescricao, id], function(err) {
      if (err) {
        return res.status(500).json({ erro: err.message });
      }
      res.json({ id, nome_operacao: novoNome, tipo_operacao: novoTipo, descricao: novaDescricao });
    });
  });
});

// DELETE - Deletar operação
app.delete('/api/operacoes/:id', (req, res) => {
  const { id } = req.params;

  db.get('SELECT * FROM operacoes_matrizes WHERE id = ?', [id], (err, row) => {
    if (err) {
      return res.status(500).json({ erro: err.message });
    }
    if (!row) {
      return res.status(404).json({ erro: 'Operação não encontrada' });
    }

    db.run('DELETE FROM operacoes_matrizes WHERE id = ?', [id], function(err) {
      if (err) {
        return res.status(500).json({ erro: err.message });
      }
      res.json({ mensagem: 'Operação deletada com sucesso', id });
    });
  });
});

// ==================== FUNÇÕES MATEMÁTICAS ====================

function transporMatriz(matriz, linhas, colunas) {
  const resultado = [];
  for (let i = 0; i < colunas; i++) {
    resultado[i] = [];
    for (let j = 0; j < linhas; j++) {
      resultado[i][j] = matriz[j][i];
    }
  }
  return resultado;
}

function rodaCimal90Graus(matriz, linhas, colunas) {
  const resultado = [];
  for (let i = 0; i < colunas; i++) {
    resultado[i] = [];
    for (let j = linhas - 1; j >= 0; j--) {
      resultado[i][linhas - 1 - j] = matriz[j][i];
    }
  }
  return resultado;
}

function somaMatrizes(matriz1, matriz2, linhas, colunas) {
  const resultado = [];
  for (let i = 0; i < linhas; i++) {
    resultado[i] = [];
    for (let j = 0; j < colunas; j++) {
      resultado[i][j] = matriz1[i][j] + matriz2[i][j];
    }
  }
  return resultado;
}

function multiplicaMatrizes(matriz1, matriz2, l1, c1, l2, c2) {
  if (c1 !== l2) {
    return { erro: 'Dimensões incompatíveis para multiplicação' };
  }
  const resultado = [];
  for (let i = 0; i < l1; i++) {
    resultado[i] = [];
    for (let j = 0; j < c2; j++) {
      let soma = 0;
      for (let k = 0; k < c1; k++) {
        soma += matriz1[i][k] * matriz2[k][j];
      }
      resultado[i][j] = soma;
    }
  }
  return resultado;
}

// Rota para servir a interface
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});
