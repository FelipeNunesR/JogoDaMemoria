// --- Estruturas de Dados e Configuração ---

const tabuleiro = document.getElementById('tabuleiro');
const statusMsg = document.getElementById('status-msg');

// Estruturas de Dados: Array de Objetos contendo as imagens (placeholder)
// VOCÊ PODE ALTERAR OS LINKS DAS IMAGENS AQUI
const cardData = [
    { name: 'framework1', img: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQd3MP--rBRlHyIQp7bPaC-BiQ3kDJXGHTlyA&s' },
    { name: 'framework2', img: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRG83BQoRo9ToOPpmn3KQGAsi-dP1IPJapo6w&s' },
    { name: 'framework3', img: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTXV_FhqDfBt2Rsr3ZMmj7bPf0Tv9uzDgy3-w&s' },
    { name: 'framework4', img: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRYVYcZxpuGWOo3xJfppaYdbmE87bT7MvZc8w&s' },
    { name: 'framework5', img: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR478LKHbR1Ib9o8Fv18FeT9AttW5ua5X6gJw&s' },
    { name: 'framework6', img: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSI24Vy_pHgQu_JT6t_dUXuEBYHHJ2T-Lw8Lw&s' },
    { name: 'framework7', img: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS0_C3W0vTgTR1UDaNBJ26wmbA9-UheY1ryaQ&s' },
    { name: 'framework8', img: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRYDm6XkjMWmlnac8MJ3D6NtdqJ0rzDU7leKA&s' },
    { name: 'framework9', img: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRYDm6XkjMWmlnac8MJ3D6NtdqJ0rzDU7leKA&s' },
    { name: 'framework10', img: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSpCQ655oITtqM0nLYl3SG5OSRrplXxEtSddQ&s' }
];

// Controle de Fluxo: Variáveis de estado
let hasFlippedCard = false;
let lockBoard = false; // "Flag" para impedir cliques durante animação
let firstCard, secondCard;
let cardsFound = 0;
let totalPairs = 0;

// --- Função Principal: Iniciar Jogo ---
function iniciarJogo(numCartas) {
    // Resetar estado
    tabuleiro.innerHTML = '';
    cardsFound = 0;
    totalPairs = numCartas / 2;
    hasFlippedCard = false;
    lockBoard = false;
    firstCard = null;
    secondCard = null;
    statusMsg.innerText = `Modo ${numCartas} cartas iniciado!`;

    // 1. Selecionar imagens necessárias baseadas na dificuldade
    // Estruturas de Dados: Slice para pegar apenas a qtd necessária
    let selectedImages = cardData.slice(0, totalPairs);
    
    // 2. Duplicar para formar pares (Spread operator)
    let gameCards = [...selectedImages, ...selectedImages];

    // Algoritmos: Lógica de embaralhamento (Shuffle)
    gameCards.sort(() => Math.random() - 0.5);

    // 3. Gerar HTML dinamicamente
    gameCards.forEach(card => {
        criarCartaHTML(card, numCartas);
    });

    // Eventos: Adicionar Listeners nas cartas recém-criadas
    const cards = document.querySelectorAll('.memory-card');
    cards.forEach(card => card.addEventListener('click', flipCard));
}

// --- Manipulação do DOM ---
function criarCartaHTML(item, totalCartas) {
    const cardElement = document.createElement('div');
    cardElement.classList.add('memory-card');
    
    // Atributos HTML5: Dataset para identificar o par
    cardElement.dataset.name = item.name;

    // Ajuste dinâmico de tamanho (CSS via JS)
    if (totalCartas === 6) {
        cardElement.style.width = 'calc(33.33% - 10px)';
        cardElement.style.height = 'calc(50% - 10px)';
    } else if (totalCartas === 20) {
        cardElement.style.width = 'calc(20% - 10px)';
        cardElement.style.height = 'calc(25% - 10px)';
    } else {
        // Normal (12)
        cardElement.style.width = 'calc(25% - 10px)';
        cardElement.style.height = 'calc(33.33% - 10px)';
    }

    // Template String para o conteúdo interno
    // A imagem de "fundo" é um ícone genérico (code-slash) para representar o verso
    cardElement.innerHTML = `
        <img class="front-face" src="${item.img}" alt="${item.name}">
        <div class="back-face" style="display:flex; justify-content:center; align-items:center; font-size:40px; color:white;">?</div>
    `;

    tabuleiro.appendChild(cardElement);
}

// --- Lógica do Jogo e "this" ---
function flipCard() {
    // Controle de Fluxo: Se o tabuleiro estiver travado, para a execução
    if (lockBoard) return;
    
    // Escopo e this: 'this' refere-se ao elemento clicado (.memory-card)
    if (this === firstCard) return; // Evita duplo clique na mesma carta

    // Manipulação do DOM: Adiciona classe para animação CSS
    this.classList.add('flip');

    if (!hasFlippedCard) {
        // Primeiro clique
        hasFlippedCard = true;
        firstCard = this;
        return;
    }

    // Segundo clique
    secondCard = this;
    checkForMatch();
}

// --- Lógica Condicional ---
function checkForMatch() {
    // Atributos HTML5: Acessando dataset.name
    let isMatch = firstCard.dataset.name === secondCard.dataset.name;

    // Lógica Condicional: Ternário ou if/else simples
    isMatch ? disableCards() : unflipCards();
}

function disableCards() {
    // Eventos: Remove listener para evitar cliques futuros nas cartas acertadas
    firstCard.removeEventListener('click', flipCard);
    secondCard.removeEventListener('click', flipCard);

    resetBoard();
    cardsFound++;

    if (cardsFound === totalPairs) {
        statusMsg.innerText = "Parabéns! Você venceu!";
    }
}

// --- Assincronismo Básico ---
function unflipCards() {
    lockBoard = true; // Trava o tabuleiro

    // setTimeout: Aguarda 1.5s antes de desvirar
    setTimeout(() => {
        firstCard.classList.remove('flip');
        secondCard.classList.remove('flip');

        resetBoard();
    }, 1500);
}

function resetBoard() {
    // Destructuring assignment para resetar variáveis
    [hasFlippedCard, lockBoard] = [false, false];
    [firstCard, secondCard] = [null, null];
}