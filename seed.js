const db = require('./database');

// Aguardar um pouco para ter certeza que o banco foi criado
setTimeout(() => {
  // Limpar dados anteriores
  db.exec(`
    DELETE FROM operacoes_matrizes;
    DELETE FROM matrizes;
  `, (err) => {
    if (err) {
      console.error('Erro ao limpar dados:', err);
      return;
    }

    // Inserir matrizes de exemplo
    const matrizes = [
      {
        nome: 'Matriz Identidade 2x2',
        dimensao_linhas: 2,
        dimensao_colunas: 2,
        valores: [[1, 0], [0, 1]],
        descricao: 'Matriz identidade de ordem 2'
      },
      {
        nome: 'Matriz A',
        dimensao_linhas: 2,
        dimensao_colunas: 2,
        valores: [[1, 2], [3, 4]],
        descricao: 'Matriz simples para cálculos'
      },
      {
        nome: 'Matriz B',
        dimensao_linhas: 2,
        dimensao_colunas: 2,
        valores: [[5, 6], [7, 8]],
        descricao: 'Outra matriz para cálculos'
      },
      {
        nome: 'Matriz C 3x3',
        dimensao_linhas: 3,
        dimensao_colunas: 3,
        valores: [[1, 2, 3], [4, 5, 6], [7, 8, 9]],
        descricao: 'Matriz 3x3 para operações'
      },
      {
        nome: 'Matriz D 2x3',
        dimensao_linhas: 2,
        dimensao_colunas: 3,
        valores: [[1, 2, 3], [4, 5, 6]],
        descricao: 'Matriz retangular 2x3'
      },
      {
        nome: 'Matriz E 3x2',
        dimensao_linhas: 3,
        dimensao_colunas: 2,
        valores: [[1, 4], [2, 5], [3, 6]],
        descricao: 'Matriz retangular 3x2'
      }
    ];

    let matrizIds = [];
    let contador = 0;

    matrizes.forEach((matriz, index) => {
      const sql = `INSERT INTO matrizes (nome, dimensao_linhas, dimensao_colunas, valores, descricao) 
                   VALUES (?, ?, ?, ?, ?)`;
      db.run(sql, [
        matriz.nome,
        matriz.dimensao_linhas,
        matriz.dimensao_colunas,
        JSON.stringify(matriz.valores),
        matriz.descricao
      ], function(err) {
        if (err) {
          console.error('Erro ao inserir matriz:', err);
        } else {
          matrizIds[index] = this.lastID;
          console.log(`✓ Matriz '${matriz.nome}' criada com ID ${this.lastID}`);
        }
        contador++;

        if (contador === matrizes.length) {
          inserirOperacoes(matrizIds);
        }
      });
    });

    function inserirOperacoes(ids) {
      const operacoes = [
        {
          nome_operacao: 'Transposição da Matriz A',
          tipo_operacao: 'transposicao',
          matriz1_id: ids[1],
          matriz2_id: null,
          descricao: 'Transposição de matriz 2x2'
        },
        {
          nome_operacao: 'Determinante da Matriz A',
          tipo_operacao: 'determinante_2x2',
          matriz1_id: ids[1],
          matriz2_id: null,
          descricao: 'Cálculo do determinante'
        },
        {
          nome_operacao: 'Soma A + B',
          tipo_operacao: 'soma',
          matriz1_id: ids[1],
          matriz2_id: ids[2],
          descricao: 'Soma de duas matrizes 2x2'
        },
        {
          nome_operacao: 'Multiplicação A × B',
          tipo_operacao: 'multiplicacao',
          matriz1_id: ids[1],
          matriz2_id: ids[2],
          descricao: 'Multiplicação de duas matrizes 2x2'
        },
        {
          nome_operacao: 'Rotação 90° da Matriz C',
          tipo_operacao: 'rotacao_90',
          matriz1_id: ids[3],
          matriz2_id: null,
          descricao: 'Rotação de 90 graus no sentido anti-horário'
        },
        {
          nome_operacao: 'Multiplicação D × E',
          tipo_operacao: 'multiplicacao',
          matriz1_id: ids[4],
          matriz2_id: ids[5],
          descricao: 'Multiplicação de matriz 2x3 por 3x2'
        }
      ];

      let contadorOp = 0;
      operacoes.forEach((op) => {
        // Buscar matriz 1 para calcular resultado se necessário
        db.get('SELECT * FROM matrizes WHERE id = ?', [op.matriz1_id], (err, matriz1) => {
          if (err || !matriz1) {
            console.error('Erro ao buscar matriz 1');
            return;
          }

          let resultado = null;
          let determinante = null;

          if (op.tipo_operacao === 'transposicao') {
            resultado = transporMatriz(JSON.parse(matriz1.valores), matriz1.dimensao_linhas, matriz1.dimensao_colunas);
          } else if (op.tipo_operacao === 'determinante_2x2') {
            const valores = JSON.parse(matriz1.valores);
            if (matriz1.dimensao_linhas === 2 && matriz1.dimensao_colunas === 2) {
              determinante = valores[0][0] * valores[1][1] - valores[0][1] * valores[1][0];
            }
          } else if (op.tipo_operacao === 'rotacao_90') {
            resultado = rodaCimal90Graus(JSON.parse(matriz1.valores), matriz1.dimensao_linhas, matriz1.dimensao_colunas);
          } else if (op.tipo_operacao === 'soma' && op.matriz2_id) {
            db.get('SELECT * FROM matrizes WHERE id = ?', [op.matriz2_id], (err2, matriz2) => {
              if (err2 || !matriz2) return;
              resultado = somaMatrizes(JSON.parse(matriz1.valores), JSON.parse(matriz2.valores), matriz1.dimensao_linhas, matriz1.dimensao_colunas);
              salvarOperacao();
              return;
            });
            return;
          } else if (op.tipo_operacao === 'multiplicacao' && op.matriz2_id) {
            db.get('SELECT * FROM matrizes WHERE id = ?', [op.matriz2_id], (err2, matriz2) => {
              if (err2 || !matriz2) return;
              resultado = multiplicaMatrizes(JSON.parse(matriz1.valores), JSON.parse(matriz2.valores), 
                                           matriz1.dimensao_linhas, matriz1.dimensao_colunas, 
                                           matriz2.dimensao_linhas, matriz2.dimensao_colunas);
              salvarOperacao();
              return;
            });
            return;
          }

          salvarOperacao();

          function salvarOperacao() {
            const sql = `INSERT INTO operacoes_matrizes (nome_operacao, tipo_operacao, matriz1_id, matriz2_id, resultado, determinante, descricao) 
                         VALUES (?, ?, ?, ?, ?, ?, ?)`;
            const resultadoJSON = resultado ? JSON.stringify(resultado) : null;

            db.run(sql, [op.nome_operacao, op.tipo_operacao, op.matriz1_id, op.matriz2_id, resultadoJSON, determinante, op.descricao], function(err) {
              if (err) {
                console.error('Erro ao inserir operação:', err);
              } else {
                console.log(`✓ Operação '${op.nome_operacao}' criada com ID ${this.lastID}`);
              }
              contadorOp++;

              if (contadorOp === operacoes.length) {
                setTimeout(() => {
                  console.log('\n✅ Banco de dados populado com sucesso!');
                  process.exit(0);
                }, 500);
              }
            });
          }
        });
      });
    }
  });
}, 1000);

// Funções matemáticas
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
    return { erro: 'Dimensões incompatíveis' };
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
