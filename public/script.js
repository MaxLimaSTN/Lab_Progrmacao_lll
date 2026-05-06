const API_URL = 'http://localhost:3000/api';

// ==================== INICIALIZAÇÃO ====================
document.addEventListener('DOMContentLoaded', () => {
    carregarMatrizes();
    carregarOperacoes();
    carregarOpcoesMatrizSelect();
    configurarTabs();
    configurarFormularios();
    atualizarInputMatriz();
});

// ==================== CONFIGURAÇÃO GERAL ====================
function configurarTabs() {
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');

    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const tabName = btn.getAttribute('data-tab');
            
            tabBtns.forEach(b => b.classList.remove('active'));
            tabContents.forEach(c => c.classList.remove('active'));
            
            btn.classList.add('active');
            document.getElementById(`${tabName}-tab`).classList.add('active');
        });
    });
}

function configurarFormularios() {
    document.getElementById('matrizForm').addEventListener('submit', salvarMatriz);
    document.getElementById('operacaoForm').addEventListener('submit', salvarOperacao);
    document.getElementById('matrizLinhas').addEventListener('change', atualizarInputMatriz);
    document.getElementById('matrizColunas').addEventListener('change', atualizarInputMatriz);
}

// ==================== MATRIZES ====================

// GET - Carregar todas as matrizes
async function carregarMatrizes() {
    try {
        const response = await fetch(`${API_URL}/matrizes`);
        const matrizes = await response.json();
        exibirMatrizes(matrizes);
    } catch (error) {
        console.error('Erro ao carregar matrizes:', error);
    }
}

// Exibir matrizes na lista
function exibirMatrizes(matrizes) {
    const listContainer = document.getElementById('matrizList');
    
    if (matrizes.length === 0) {
        listContainer.innerHTML = '<p style="text-align: center; color: #999;">Nenhuma matriz cadastrada</p>';
        return;
    }

    listContainer.innerHTML = matrizes.map(matriz => `
        <div class="item">
            <div class="item-header">
                <div>
                    <div class="item-title">${matriz.nome}</div>
                    <div class="item-meta">Dimensões: ${matriz.dimensao_linhas} × ${matriz.dimensao_colunas}</div>
                    <div class="item-meta">Criada em: ${new Date(matriz.data_criacao).toLocaleDateString('pt-BR')}</div>
                </div>
            </div>
            ${matriz.descricao ? `<div class="item-description">${matriz.descricao}</div>` : ''}
            <div class="item-actions">
                <button class="btn btn-view" onclick="visualizarMatriz(${matriz.id})">Visualizar</button>
                <button class="btn btn-edit" onclick="editarMatriz(${matriz.id})">Editar</button>
                <button class="btn btn-danger" onclick="deletarMatriz(${matriz.id})">Deletar</button>
            </div>
        </div>
    `).join('');
}

// Atualizar inputs da matriz
function atualizarInputMatriz() {
    const linhas = parseInt(document.getElementById('matrizLinhas').value) || 2;
    const colunas = parseInt(document.getElementById('matrizColunas').value) || 2;
    const container = document.getElementById('matrizInputContainer');
    
    let html = '<label class="matriz-input-label">Valores da Matriz:</label>';
    
    for (let i = 0; i < linhas; i++) {
        html += '<div class="matriz-row">';
        for (let j = 0; j < colunas; j++) {
            html += `<input type="number" id="valor_${i}_${j}" step="0.01" placeholder="[${i},${j}]" value="0">`;
        }
        html += '</div>';
    }
    
    container.innerHTML = html;
}

// POST - Salvar nova matriz ou atualizar existente
async function salvarMatriz(e) {
    e.preventDefault();
    
    const id = document.getElementById('matrizId').value;
    const nome = document.getElementById('matrizNome').value;
    const linhas = parseInt(document.getElementById('matrizLinhas').value);
    const colunas = parseInt(document.getElementById('matrizColunas').value);
    const descricao = document.getElementById('matrizDescricao').value;
    
    // Coletar valores
    const valores = [];
    for (let i = 0; i < linhas; i++) {
        valores[i] = [];
        for (let j = 0; j < colunas; j++) {
            const valor = parseFloat(document.getElementById(`valor_${i}_${j}`).value) || 0;
            valores[i][j] = valor;
        }
    }
    
    const data = { nome, dimensao_linhas: linhas, dimensao_colunas: colunas, valores, descricao };
    
    try {
        const method = id ? 'PUT' : 'POST';
        const url = id ? `${API_URL}/matrizes/${id}` : `${API_URL}/matrizes`;
        
        const response = await fetch(url, {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        
        if (response.ok) {
            alert(`Matriz ${id ? 'atualizada' : 'criada'} com sucesso!`);
            limparFormMatriz();
            carregarMatrizes();
            carregarOpcoesMatrizSelect();
        } else {
            alert('Erro ao salvar matriz');
        }
    } catch (error) {
        console.error('Erro:', error);
        alert('Erro ao salvar matriz');
    }
}

// GET - Editar matriz
async function editarMatriz(id) {
    try {
        const response = await fetch(`${API_URL}/matrizes/${id}`);
        const matriz = await response.json();
        
        document.getElementById('matrizId').value = id;
        document.getElementById('matrizNome').value = matriz.nome;
        document.getElementById('matrizLinhas').value = matriz.dimensao_linhas;
        document.getElementById('matrizColunas').value = matriz.dimensao_colunas;
        document.getElementById('matrizDescricao').value = matriz.descricao || '';
        
        atualizarInputMatriz();
        
        // Preencher valores
        for (let i = 0; i < matriz.dimensao_linhas; i++) {
            for (let j = 0; j < matriz.dimensao_colunas; j++) {
                document.getElementById(`valor_${i}_${j}`).value = matriz.valores[i][j];
            }
        }
        
        // Scroll para formulário
        document.querySelector('.form-section').scrollIntoView({ behavior: 'smooth' });
    } catch (error) {
        console.error('Erro:', error);
        alert('Erro ao carregar matriz');
    }
}

// DELETE - Deletar matriz
async function deletarMatriz(id) {
    if (!confirm('Tem certeza que quer deletar esta matriz?')) return;
    
    try {
        const response = await fetch(`${API_URL}/matrizes/${id}`, { method: 'DELETE' });
        
        if (response.ok) {
            alert('Matriz deletada com sucesso!');
            carregarMatrizes();
            carregarOpcoesMatrizSelect();
        }
    } catch (error) {
        console.error('Erro:', error);
        alert('Erro ao deletar matriz');
    }
}

// Visualizar matriz em modal
async function visualizarMatriz(id) {
    try {
        const response = await fetch(`${API_URL}/matrizes/${id}`);
        const matriz = await response.json();
        
        let htmlMatriz = '<table>';
        for (let i = 0; i < matriz.dimensao_linhas; i++) {
            htmlMatriz += '<tr>';
            for (let j = 0; j < matriz.dimensao_colunas; j++) {
                htmlMatriz += `<td>${matriz.valores[i][j]}</td>`;
            }
            htmlMatriz += '</tr>';
        }
        htmlMatriz += '</table>';
        
        const modal = document.getElementById('modalMatriz');
        document.getElementById('modalTitulo').textContent = `Matriz: ${matriz.nome}`;
        document.getElementById('modalCorpo').innerHTML = `
            <div class="resultado-container">
                <h3>${matriz.nome}</h3>
                <p><strong>Dimensões:</strong> ${matriz.dimensao_linhas} × ${matriz.dimensao_colunas}</p>
                <p><strong>Descrição:</strong> ${matriz.descricao || 'Sem descrição'}</p>
                <p><strong>Criada em:</strong> ${new Date(matriz.data_criacao).toLocaleDateString('pt-BR')}</p>
                <h4 style="margin-top: 15px;">Valores:</h4>
                <div class="matriz-display">
                    ${htmlMatriz}
                </div>
            </div>
        `;
        modal.classList.add('show');
    } catch (error) {
        console.error('Erro:', error);
        alert('Erro ao visualizar matriz');
    }
}

function limparFormMatriz() {
    document.getElementById('matrizForm').reset();
    document.getElementById('matrizId').value = '';
    document.getElementById('matrizLinhas').value = 2;
    document.getElementById('matrizColunas').value = 2;
    atualizarInputMatriz();
}

// ==================== OPERAÇÕES ====================

// GET - Carregar todas as operações
async function carregarOperacoes() {
    try {
        const response = await fetch(`${API_URL}/operacoes`);
        const operacoes = await response.json();
        exibirOperacoes(operacoes);
    } catch (error) {
        console.error('Erro ao carregar operações:', error);
    }
}

// Exibir operações na lista
function exibirOperacoes(operacoes) {
    const listContainer = document.getElementById('operacaoList');
    
    if (operacoes.length === 0) {
        listContainer.innerHTML = '<p style="text-align: center; color: #999;">Nenhuma operação realizada</p>';
        return;
    }

    listContainer.innerHTML = operacoes.map(op => `
        <div class="item">
            <div class="item-header">
                <div>
                    <div class="item-title">${op.nome_operacao}</div>
                    <div class="item-meta">Tipo: <strong>${op.tipo_operacao}</strong></div>
                    <div class="item-meta">Criada em: ${new Date(op.data_criacao).toLocaleDateString('pt-BR')}</div>
                </div>
            </div>
            ${op.descricao ? `<div class="item-description">${op.descricao}</div>` : ''}
            <div class="item-actions">
                <button class="btn btn-view" onclick="visualizarOperacao(${op.id})">Visualizar</button>
                <button class="btn btn-edit" onclick="editarOperacao(${op.id})">Editar</button>
                <button class="btn btn-danger" onclick="deletarOperacao(${op.id})">Deletar</button>
            </div>
        </div>
    `).join('');
}

// Carregar opções de matrizes nos selects
async function carregarOpcoesMatrizSelect() {
    try {
        const response = await fetch(`${API_URL}/matrizes`);
        const matrizes = await response.json();
        
        const select1 = document.getElementById('operacaoMatriz1');
        const select2 = document.getElementById('operacaoMatriz2');
        
        const options = matrizes.map(m => `<option value="${m.id}">${m.nome} (${m.dimensao_linhas}×${m.dimensao_colunas})</option>`).join('');
        
        select1.innerHTML = '<option value="">-- Selecione uma matriz --</option>' + options;
        select2.innerHTML = '<option value="">-- Selecione uma matriz --</option>' + options;
    } catch (error) {
        console.error('Erro ao carregar matrizes:', error);
    }
}

// Atualizar opções de matrizes conforme tipo de operação
function atualizarOpcoesBaterMatrizes() {
    const tipo = document.getElementById('operacaoTipo').value;
    const grupo = document.getElementById('matriz2Group');
    
    if (['soma', 'multiplicacao'].includes(tipo)) {
        grupo.style.display = 'block';
        document.getElementById('operacaoMatriz2').required = true;
    } else {
        grupo.style.display = 'none';
        document.getElementById('operacaoMatriz2').required = false;
    }
}

// POST - Salvar nova operação ou atualizar
async function salvarOperacao(e) {
    e.preventDefault();
    
    const id = document.getElementById('operacaoId').value;
    const nome_operacao = document.getElementById('operacaoNome').value;
    const tipo_operacao = document.getElementById('operacaoTipo').value;
    const matriz1_id = document.getElementById('operacaoMatriz1').value ? parseInt(document.getElementById('operacaoMatriz1').value) : null;
    const matriz2_id = document.getElementById('operacaoMatriz2').value ? parseInt(document.getElementById('operacaoMatriz2').value) : null;
    const descricao = document.getElementById('operacaoDescricao').value;
    
    if (!nome_operacao || !tipo_operacao || !matriz1_id) {
        alert('Preencha os campos obrigatórios');
        return;
    }
    
    const data = { nome_operacao, tipo_operacao, matriz1_id, matriz2_id, descricao };
    
    try {
        const method = id ? 'PUT' : 'POST';
        const url = id ? `${API_URL}/operacoes/${id}` : `${API_URL}/operacoes`;
        
        const response = await fetch(url, {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        
        if (response.ok) {
            alert(`Operação ${id ? 'atualizada' : 'criada'} com sucesso!`);
            limparFormOperacao();
            carregarOperacoes();
        } else {
            alert('Erro ao salvar operação');
        }
    } catch (error) {
        console.error('Erro:', error);
        alert('Erro ao salvar operação');
    }
}

// GET - Editar operação
async function editarOperacao(id) {
    try {
        const response = await fetch(`${API_URL}/operacoes/${id}`);
        const op = await response.json();
        
        document.getElementById('operacaoId').value = id;
        document.getElementById('operacaoNome').value = op.nome_operacao;
        document.getElementById('operacaoTipo').value = op.tipo_operacao;
        document.getElementById('operacaoMatriz1').value = op.matriz1_id || '';
        document.getElementById('operacaoMatriz2').value = op.matriz2_id || '';
        document.getElementById('operacaoDescricao').value = op.descricao || '';
        
        atualizarOpcoesBaterMatrizes();
        document.querySelector('.form-section').scrollIntoView({ behavior: 'smooth' });
    } catch (error) {
        console.error('Erro:', error);
        alert('Erro ao carregar operação');
    }
}

// DELETE - Deletar operação
async function deletarOperacao(id) {
    if (!confirm('Tem certeza que quer deletar esta operação?')) return;
    
    try {
        const response = await fetch(`${API_URL}/operacoes/${id}`, { method: 'DELETE' });
        
        if (response.ok) {
            alert('Operação deletada com sucesso!');
            carregarOperacoes();
        }
    } catch (error) {
        console.error('Erro:', error);
        alert('Erro ao deletar operação');
    }
}

// Visualizar operação em modal
async function visualizarOperacao(id) {
    try {
        const response = await fetch(`${API_URL}/operacoes/${id}`);
        const op = await response.json();
        
        let conteudo = `
            <div class="resultado-container">
                <h3>${op.nome_operacao}</h3>
                <p><strong>Tipo:</strong> ${op.tipo_operacao}</p>
                <p><strong>Descrição:</strong> ${op.descricao || 'Sem descrição'}</p>
        `;
        
        if (op.determinante !== null) {
            conteudo += `<div class="determinante-resultado"><strong>Determinante:</strong> ${op.determinante.toFixed(2)}</div>`;
        }
        
        if (op.resultado) {
            const res = op.resultado;
            let htmlMatriz = '<table>';
            for (let i = 0; i < res.length; i++) {
                htmlMatriz += '<tr>';
                for (let j = 0; j < res[i].length; j++) {
                    const valor = typeof res[i][j] === 'number' ? res[i][j].toFixed(2) : res[i][j];
                    htmlMatriz += `<td>${valor}</td>`;
                }
                htmlMatriz += '</tr>';
            }
            htmlMatriz += '</table>';
            conteudo += `<h4 style="margin-top: 15px;">Resultado:</h4><div class="matriz-display">${htmlMatriz}</div>`;
        }
        
        conteudo += `<p style="margin-top: 15px;"><strong>Criada em:</strong> ${new Date(op.data_criacao).toLocaleDateString('pt-BR')}</p></div>`;
        
        const modal = document.getElementById('modalMatriz');
        document.getElementById('modalTitulo').textContent = `Operação: ${op.nome_operacao}`;
        document.getElementById('modalCorpo').innerHTML = conteudo;
        modal.classList.add('show');
    } catch (error) {
        console.error('Erro:', error);
        alert('Erro ao visualizar operação');
    }
}

function limparFormOperacao() {
    document.getElementById('operacaoForm').reset();
    document.getElementById('operacaoId').value = '';
    document.getElementById('matriz2Group').style.display = 'none';
}

// ==================== MODAL ====================
function fecharModal(modalId) {
    document.getElementById(modalId).classList.remove('show');
}

window.addEventListener('click', (event) => {
    const modal = document.getElementById('modalMatriz');
    if (event.target === modal) {
        modal.classList.remove('show');
    }
});
