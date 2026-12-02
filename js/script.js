let equipamentos = [];

const form = document.getElementById('form-equipamento');
const listaContainer = document.getElementById('lista-equipamentos');
const totalKwhElement = document.getElementById('total-kwh');
const labelConsumoPrincipal = document.getElementById('label-consumo-principal');
const totalCustoElement = document.getElementById('total-custo');
const blocoCusto = document.getElementById('bloco-custo');
const btnLimpar = document.getElementById('btn-limpar');

const inputPessoas = document.getElementById('num-pessoas');
const inputTarifa = document.getElementById('tarifa');
const inputGeracao = document.getElementById('geracao-propria');
const inputMetaPessoal = document.getElementById('meta-pessoal');

const detalheGeracao = document.getElementById('detalhe-geracao');
const consumoBrutoTxt = document.getElementById('consumo-bruto-txt');
const geracaoTxt = document.getElementById('geracao-txt');
const creditoSolarTxt = document.getElementById('credito-solar-txt');

const painelMetaPessoal = document.getElementById('painel-meta-pessoal');
const metaPessoalValor = document.getElementById('meta-pessoal-valor');
const metaPessoalStatus = document.getElementById('meta-pessoal-status');
const badgeMetaPessoal = document.getElementById('badge-meta-pessoal');
const boxSugestoes = document.getElementById('box-sugestoes');
const listaSugestoes = document.getElementById('lista-sugestoes');

const valorMetaElement = document.getElementById('valor-meta');
const barraProgresso = document.getElementById('barra-progresso');
const badgeStatus = document.getElementById('badge-status');
const textoCasasIdeais = document.getElementById('texto-casas-ideais');

if (inputPessoas) inputPessoas.addEventListener('input', atualizarInterface);
if (inputTarifa) inputTarifa.addEventListener('input', atualizarInterface);
if (inputGeracao) inputGeracao.addEventListener('input', atualizarInterface);
if (inputMetaPessoal) inputMetaPessoal.addEventListener('input', atualizarInterface);

function preencherAtalho(nome, potencia, horas, dias) {
    document.getElementById('nome').value = nome;
    document.getElementById('potencia').value = potencia;
    document.getElementById('quantidade').value = 1;
    document.getElementById('horas').value = horas;
    document.getElementById('dias').value = dias;
    document.getElementById('potencia').focus();
}

if (form) {
    form.addEventListener('submit', function(event) {
        event.preventDefault();

        const nome = document.getElementById('nome').value.trim();
        const potencia = parseFloat(document.getElementById('potencia').value);
        const quantidade = parseInt(document.getElementById('quantidade').value);
        const horas = parseFloat(document.getElementById('horas').value);
        const dias = parseInt(document.getElementById('dias').value);

        const consumoKwh = (potencia * horas * dias * quantidade) / 1000;

        const aparelho = {
            id: Date.now(),
            nome: nome,
            potencia: potencia,
            quantidade: quantidade,
            horas: horas,
            dias: dias,
            consumo: consumoKwh
        };

        equipamentos.push(aparelho);
        form.reset();
        document.getElementById('quantidade').value = 1;
        document.getElementById('dias').value = 30;

        atualizarInterface();
    });
}

function ehAparelhoContinuo(nome) {
    const n = nome.toLowerCase();
    return n.includes('geladeira') || n.includes('freezer') || n.includes('frigobar') || n.includes('refrigerador');
}

function ehChuveiro(nome) {
    const n = nome.toLowerCase();
    return n.includes('chuveiro') || n.includes('ducha');
}

function gerarPlanoDeAcao(excessoKwh, listaOrdenada) {
    const sugestoes = [];

    const chuveiro = listaOrdenada.find(item => ehChuveiro(item.nome));
    if (chuveiro) {
        const economiaModo = chuveiro.consumo * 0.25;
        sugestoes.push({
            categoria: 'Ajuste de Potência Térmica',
            texto: `Utilizar o <strong>${chuveiro.nome}</strong> na posição verão/morna em dias mais quentes reduz o consumo em cerca de 25% (economia estimada de <strong>${economiaModo.toFixed(1)} kWh/mês</strong>), sem comprometer o uso diário.`
        });
    }

    const ajustavel = listaOrdenada.find(item => !ehAparelhoContinuo(item.nome) && !ehChuveiro(item.nome) && item.horas > 0.5);
    if (ajustavel) {
        const economiaTempo = ajustavel.consumo * 0.25;
        const novasHoras = (ajustavel.horas * 0.75).toFixed(1);
        sugestoes.push({
            categoria: 'Otimização de Uso',
            texto: `Reduzir o tempo diário de uso de <strong>${ajustavel.nome}</strong> de ${ajustavel.horas}h para cerca de ${novasHoras}h (evitando funcionamento ocioso) economiza <strong>${economiaTempo.toFixed(1)} kWh/mês</strong>.`
        });
    }

    sugestoes.push({
        categoria: 'Eficiência de Equipamentos',
        texto: `Caso algum dos eletrodomésticos de uso intenso da residência seja mais antigo, a substituição futura por modelos com <strong>Selo Procel A</strong> ou tecnologia <strong>Inverter</strong> pode reduzir significativamente o gasto mensal sem alterar a rotina da casa.`
    });

    const placasEstimadas = Math.max(1, Math.ceil(excessoKwh / 45));
    sugestoes.push({
        categoria: 'Geração Própria (Energia Solar)',
        texto: `A instalação de geração fotovoltaica dimensionada para produzir cerca de <strong>${excessoKwh.toFixed(1)} kWh/mês</strong> (aproximadamente ${placasEstimadas} placa(s) solar(es)) compensa integralmente o valor excedente da sua meta.`
    });

    return sugestoes;
}

function atualizarInterface() {
    const tarifa = parseFloat(inputTarifa.value) || 0;
    const geracaoPropria = parseFloat(inputGeracao.value) || 0;
    const metaPessoal = parseFloat(inputMetaPessoal.value) || 0;

    let consumoBruto = 0;
    for (let i = 0; i < equipamentos.length; i++) {
        consumoBruto += equipamentos[i].consumo;
    }

    const consumoLiquido = Math.max(0, consumoBruto - geracaoPropria);
    const creditoExcedente = geracaoPropria > consumoBruto ? (geracaoPropria - consumoBruto) : 0;

    totalKwhElement.textContent = consumoLiquido.toFixed(2);

    if (geracaoPropria > 0) {
        labelConsumoPrincipal.textContent = 'Consumo Líquido da Rede';
        detalheGeracao.style.display = 'flex';
        consumoBrutoTxt.textContent = `${consumoBruto.toFixed(2)} kWh`;
        geracaoTxt.textContent = `-${geracaoPropria.toFixed(2)} kWh`;

        if (creditoExcedente > 0) {
            creditoSolarTxt.style.display = 'inline';
            creditoSolarTxt.innerHTML = `Crédito excedente: <strong>${creditoExcedente.toFixed(2)} kWh</strong>`;
        } else {
            creditoSolarTxt.style.display = 'none';
        }
    } else {
        labelConsumoPrincipal.textContent = 'Consumo Mensal Estimado';
        detalheGeracao.style.display = 'none';
    }

    // 3. Custo estimado em cima do consumo líquido da rede
    if (tarifa > 0 && consumoLiquido > 0) {
        const custoTotal = consumoLiquido * tarifa;
        totalCustoElement.textContent = `R$ ${custoTotal.toFixed(2).replace('.', ',')}`;
        blocoCusto.style.display = 'block';
    } else {
        blocoCusto.style.display = 'none';
    }

    equipamentos.sort((a, b) => b.consumo - a.consumo);

    // 4. Painel de Meta Pessoal
    if (metaPessoal > 0) {
        painelMetaPessoal.style.display = 'block';
        metaPessoalValor.textContent = metaPessoal.toFixed(0);

        if (consumoLiquido <= metaPessoal) {
            const folga = metaPessoal - consumoLiquido;
            painelMetaPessoal.classList.remove('alerta');
            badgeMetaPessoal.textContent = 'Meta atingida';
            badgeMetaPessoal.className = 'badge-status verde';
            metaPessoalStatus.textContent = `Dentro da meta estabelecida (margem de ${folga.toFixed(1)} kWh/mês).`;
            boxSugestoes.style.display = 'none';
        } else {
            const excesso = consumoLiquido - metaPessoal;
            painelMetaPessoal.classList.add('alerta');
            badgeMetaPessoal.textContent = 'Acima da meta';
            badgeMetaPessoal.className = 'badge-status ambar';
            metaPessoalStatus.textContent = `Necessário reduzir ${excesso.toFixed(1)} kWh/mês para atingir sua meta.`;

            const sugestoes = gerarPlanoDeAcao(excesso, equipamentos);
            listaSugestoes.innerHTML = sugestoes
                .map(s => `
                    <div class="sugestao-item">
                        <span class="sugestao-categoria">${s.categoria}</span>
                        <p>${s.texto}</p>
                    </div>
                `)
                .join('');
            boxSugestoes.style.display = 'block';
        }
    } else {
        painelMetaPessoal.style.display = 'none';
    }

    const numPessoas = parseInt(inputPessoas.value) || 1;
    const metaIdeal = numPessoas * 150;
    valorMetaElement.textContent = metaIdeal;

    const proporcaoCasas = metaIdeal > 0 ? consumoLiquido / metaIdeal : 0;
    textoCasasIdeais.innerHTML = `Você consome o equivalente a <strong>${proporcaoCasas.toFixed(1)}</strong> casas ideais.`;

    let porcentagemMeta = proporcaoCasas * 100;
    if (porcentagemMeta > 100) porcentagemMeta = 100;
    barraProgresso.style.width = porcentagemMeta + '%';

    if (consumoLiquido > metaIdeal) {
        barraProgresso.style.backgroundColor = '#dc2626';
        badgeStatus.textContent = 'Acima do ideal';
        badgeStatus.className = 'badge-status vermelho';
        textoCasasIdeais.style.color = '#dc2626';
    } else {
        barraProgresso.style.backgroundColor = '#0f766e';
        badgeStatus.textContent = 'Dentro do ideal';
        badgeStatus.className = 'badge-status verde';
        textoCasasIdeais.style.color = 'inherit';
    }

    // 6. Renderizar Ranking
    listaContainer.innerHTML = '';

    if (equipamentos.length === 0) {
        btnLimpar.style.display = 'none';
        listaContainer.innerHTML = '<p class="mensagem-vazia">Nenhum equipamento cadastrado ainda. Adicione um ao lado para ver o ranking.</p>';
        return;
    }

    btnLimpar.style.display = 'inline-block';

    equipamentos.forEach(function(item, index) {
        const porcentagem = consumoBruto > 0 ? ((item.consumo / consumoBruto) * 100).toFixed(1) : 0;
        const custoItemHtml = tarifa > 0
            ? `<span class="item-custo-unit">R$ ${(item.consumo * tarifa).toFixed(2).replace('.', ',')}/mês</span>`
            : '';

        const card = document.createElement('div');
        card.className = 'item-equipamento';
        card.innerHTML = `
            <div class="item-linha-principal">
                <div class="item-info">
                    <h4><span class="item-posicao">#${index + 1}</span> ${item.nome}</h4>
                    <p>${item.quantidade}x • ${item.potencia}W • ${item.horas}h/dia • ${item.dias} dias/mês</p>
                </div>
                <div class="item-valores">
                    <span class="item-kwh">${item.consumo.toFixed(2)} kWh</span>
                    ${custoItemHtml}
                    <div class="item-acoes">
                        <span class="item-porcentagem">${porcentagem}%</span>
                        <button type="button" class="btn-remover" onclick="removerEquipamento(${item.id})">Remover</button>
                    </div>
                </div>
            </div>
            <div class="barra-item-fundo">
                <div class="barra-item-preenchimento" style="width: ${porcentagem}%"></div>
            </div>
        `;
        listaContainer.appendChild(card);
    });
}

function removerEquipamento(id) {
    equipamentos = equipamentos.filter(item => item.id !== id);
    atualizarInterface();
}

function limparTudo() {
    equipamentos = [];
    atualizarInterface();
}