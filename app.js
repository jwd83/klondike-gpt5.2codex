const suits = ["hearts", "diamonds", "clubs", "spades"];
const suitSymbols = {
  hearts: "♥",
  diamonds: "♦",
  clubs: "♣",
  spades: "♠",
};
const suitOrder = {
  hearts: 0,
  diamonds: 1,
  clubs: 2,
  spades: 3,
};

const state = {
  stock: [],
  waste: [],
  foundations: [[], [], [], []],
  tableau: Array.from({ length: 7 }, () => []),
  selected: null,
  hint: null,
  moves: 0,
  score: 0,
};

const elements = {
  stock: document.getElementById("stock"),
  waste: document.getElementById("waste"),
  foundations: [
    document.getElementById("foundation-0"),
    document.getElementById("foundation-1"),
    document.getElementById("foundation-2"),
    document.getElementById("foundation-3"),
  ],
  tableau: document.getElementById("tableau"),
  moveCount: document.getElementById("moveCount"),
  score: document.getElementById("score"),
  toast: document.getElementById("toast"),
};

const dragState = {
  previewEl: null,
  hoverSlot: null,
};

function createDeck() {
  const deck = [];
  let id = 0;
  for (const suit of suits) {
    for (let rank = 1; rank <= 13; rank += 1) {
      deck.push({ id: id++, suit, rank, faceUp: false });
    }
  }
  return deck;
}

function shuffle(deck) {
  for (let i = deck.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

function rankLabel(rank) {
  if (rank === 1) return "A";
  if (rank === 11) return "J";
  if (rank === 12) return "Q";
  if (rank === 13) return "K";
  return String(rank);
}

function colorOf(card) {
  return card.suit === "hearts" || card.suit === "diamonds" ? "red" : "black";
}

function showToast(message) {
  elements.toast.textContent = message;
  elements.toast.classList.add("show");
  window.clearTimeout(elements.toast._timer);
  elements.toast._timer = window.setTimeout(() => {
    elements.toast.classList.remove("show");
  }, 1600);
}

function clearHint() {
  state.hint = null;
}

function updateStats() {
  elements.moveCount.textContent = state.moves;
  elements.score.textContent = state.score;
}

function dealNewGame() {
  state.stock = [];
  state.waste = [];
  state.foundations = [[], [], [], []];
  state.tableau = Array.from({ length: 7 }, () => []);
  state.selected = null;
  state.hint = null;
  state.moves = 0;
  state.score = 0;

  const deck = shuffle(createDeck());

  for (let pile = 0; pile < 7; pile += 1) {
    for (let i = 0; i <= pile; i += 1) {
      const card = deck.pop();
      card.faceUp = i === pile;
      state.tableau[pile].push(card);
    }
  }

  state.stock = deck;
  render();
}

function renderCard(card, options = {}) {
  const cardEl = document.createElement("div");
  cardEl.className = `card ${colorOf(card)} ${card.faceUp ? "" : "face-down"}`.trim();
  cardEl.dataset.cardId = card.id;
  cardEl.draggable = card.faceUp;
  cardEl.style.top = `${options.offsetY || 0}px`;
  cardEl.style.zIndex = options.zIndex || 0;
  cardEl.style.setProperty("--delay", `${options.delay || 0}ms`);

  if (!card.faceUp) {
    cardEl.innerHTML = `
      <div class="corner">♢</div>
      <div class="pip">▢</div>
      <div class="corner bottom">♢</div>
    `;
    return cardEl;
  }

  const label = rankLabel(card.rank);
  cardEl.innerHTML = `
    <div class="corner">
      <span>${label}</span>
      <span>${suitSymbols[card.suit]}</span>
    </div>
    <div class="pip">${suitSymbols[card.suit]}</div>
    <div class="corner bottom">
      <span>${label}</span>
      <span>${suitSymbols[card.suit]}</span>
    </div>
  `;
  return cardEl;
}

function render() {
  elements.stock.innerHTML = "";
  elements.waste.innerHTML = "";
  elements.foundations.forEach((slot) => (slot.innerHTML = ""));
  elements.tableau.innerHTML = "";

  const stockSlot = document.createElement("div");
  stockSlot.className = "pile-slot";
  stockSlot.dataset.pile = "stock";

  if (state.stock.length > 0) {
    const back = renderCard({ suit: "spades", rank: 0, faceUp: false }, { offsetY: 0, zIndex: 1 });
    back.dataset.pile = "stock";
    back.draggable = false;
    stockSlot.appendChild(back);
  } else {
    stockSlot.innerHTML = `<div class="empty-hint">Reset</div>`;
  }
  elements.stock.appendChild(stockSlot);

  const wasteSlot = document.createElement("div");
  wasteSlot.className = "pile-slot";
  wasteSlot.dataset.pile = "waste";
    if (state.waste.length > 0) {
      const top = state.waste[state.waste.length - 1];
      const cardEl = renderCard(top, { offsetY: 0, zIndex: 1 });
      cardEl.dataset.pile = "waste";
      cardEl.dataset.index = state.waste.length - 1;
      if (isSelectedCard(top)) cardEl.classList.add("selected");
      wasteSlot.appendChild(cardEl);
  } else {
    wasteSlot.innerHTML = `<div class="empty-hint">Waste</div>`;
  }
  elements.waste.appendChild(wasteSlot);

  state.foundations.forEach((pile, index) => {
    const slot = elements.foundations[index];
    const inner = document.createElement("div");
    inner.className = "pile-slot";
    inner.dataset.pile = "foundation";
    inner.dataset.index = index;

    if (pile.length === 0) {
      inner.innerHTML = `<div class="empty-hint foundation">${Object.values(suitSymbols)[index]}</div>`;
    } else {
      const card = pile[pile.length - 1];
      const cardEl = renderCard(card, { offsetY: 0, zIndex: 1 });
      cardEl.dataset.pile = "foundation";
      cardEl.dataset.index = index;
      inner.appendChild(cardEl);
    }
    slot.appendChild(inner);
  });

  state.tableau.forEach((pile, index) => {
    const wrapper = document.createElement("div");
    wrapper.className = "pile";
    const label = document.createElement("div");
    label.className = "pile-label";
    label.textContent = `Tableau ${index + 1}`;
    const slot = document.createElement("div");
    slot.className = "pile-slot";
    slot.dataset.pile = "tableau";
    slot.dataset.index = index;

    if (pile.length === 0) {
      slot.innerHTML = `<div class="empty-hint">King</div>`;
    } else {
      pile.forEach((card, cardIndex) => {
        const offset = card.faceUp ? 28 + 24 * cardIndex : 18 + 10 * cardIndex;
        const cardEl = renderCard(card, {
          offsetY: offset,
          zIndex: cardIndex + 1,
          delay: cardIndex * 18,
        });
        cardEl.dataset.pile = "tableau";
        cardEl.dataset.index = index;
        cardEl.dataset.cardIndex = cardIndex;
        if (isSelectedCard(card)) cardEl.classList.add("selected");
        slot.appendChild(cardEl);
      });
    }

    wrapper.appendChild(label);
    wrapper.appendChild(slot);
    elements.tableau.appendChild(wrapper);
  });

  updateStats();
  applyHintHighlight();
}

function isSelectedCard(card) {
  if (!state.selected) return false;
  return state.selected.cards.some((selectedCard) => selectedCard.id === card.id);
}

function buildDragPreview(cards) {
  if (dragState.previewEl) {
    dragState.previewEl.remove();
  }
  const container = document.createElement("div");
  container.className = "drag-preview";
  cards.forEach((card, index) => {
    const cardEl = renderCard(card, { offsetY: index * 28, zIndex: index + 1 });
    cardEl.style.position = "absolute";
    container.appendChild(cardEl);
  });
  document.body.appendChild(container);
  dragState.previewEl = container;
  return container;
}

function clearDropHighlight() {
  if (dragState.hoverSlot) {
    dragState.hoverSlot.classList.remove("drop-target");
    dragState.hoverSlot = null;
  }
}

function canPlaceOnFoundation(card, pile) {
  if (pile.length === 0) return card.rank === 1;
  const top = pile[pile.length - 1];
  return top.suit === card.suit && card.rank === top.rank + 1;
}

function canPlaceOnTableau(card, pile) {
  if (pile.length === 0) return card.rank === 13;
  const top = pile[pile.length - 1];
  if (!top.faceUp) return false;
  return colorOf(card) !== colorOf(top) && card.rank === top.rank - 1;
}

function isValidTableauRun(cards) {
  for (let i = 0; i < cards.length - 1; i += 1) {
    const current = cards[i];
    const next = cards[i + 1];
    if (!current.faceUp || !next.faceUp) return false;
    if (colorOf(current) === colorOf(next)) return false;
    if (current.rank !== next.rank + 1) return false;
  }
  return true;
}

function selectCardsFromTableau(pileIndex, cardIndex) {
  const pile = state.tableau[pileIndex];
  const cards = pile.slice(cardIndex);
  if (!isValidTableauRun(cards)) {
    showToast("That stack needs to be descending with alternating colors.");
    return;
  }
  state.selected = { source: "tableau", pileIndex, cardIndex, cards };
}

function selectTopWaste() {
  if (state.waste.length === 0) return;
  const card = state.waste[state.waste.length - 1];
  state.selected = { source: "waste", pileIndex: null, cardIndex: null, cards: [card] };
}

function clearSelection() {
  state.selected = null;
}

function applyHintHighlight() {
  if (!state.hint) return;
  const cardEl = document.querySelector(`.card[data-card-id="${state.hint.cardId}"]`);
  const targetSelector =
    state.hint.target.type === "foundation"
      ? `.pile-slot[data-pile="foundation"][data-index="${state.hint.target.index}"]`
      : `.pile-slot[data-pile="tableau"][data-index="${state.hint.target.index}"]`;
  const targetEl = document.querySelector(targetSelector);
  if (cardEl) cardEl.classList.add("hint");
  if (targetEl) targetEl.classList.add("hint");
}

function moveSelectedToTableau(pileIndex) {
  if (!state.selected) return false;
  const target = state.tableau[pileIndex];
  const movingCards = state.selected.cards;

  if (!canPlaceOnTableau(movingCards[0], target)) return false;

  if (state.selected.source === "tableau") {
    const sourcePile = state.tableau[state.selected.pileIndex];
    sourcePile.splice(state.selected.cardIndex);
  } else {
    state.waste.pop();
  }

  target.push(...movingCards);
  state.moves += 1;
  state.score += 1;
  flipTopIfNeeded();
  clearSelection();
  clearHint();
  return true;
}

function moveSelectedToFoundation(foundationIndex) {
  if (!state.selected) return false;
  if (state.selected.cards.length !== 1) return false;
  const card = state.selected.cards[0];
  if (suitOrder[card.suit] !== foundationIndex) return false;

  const pile = state.foundations[foundationIndex];
  if (!canPlaceOnFoundation(card, pile)) return false;

  if (state.selected.source === "tableau") {
    const sourcePile = state.tableau[state.selected.pileIndex];
    sourcePile.pop();
  } else {
    state.waste.pop();
  }

  pile.push(card);
  state.moves += 1;
  state.score += 5;
  flipTopIfNeeded();
  clearSelection();
  clearHint();
  return true;
}

function flipTopIfNeeded() {
  state.tableau.forEach((pile) => {
    if (pile.length === 0) return;
    const top = pile[pile.length - 1];
    if (!top.faceUp) {
      top.faceUp = true;
      state.score += 2;
    }
  });
}

function dealFromStock() {
  if (state.stock.length === 0) return false;
  const card = state.stock.pop();
  card.faceUp = true;
  state.waste.push(card);
  state.moves += 1;
  clearHint();
  return true;
}

function resetStock() {
  if (state.stock.length > 0 || state.waste.length === 0) return false;
  state.stock = state.waste.reverse().map((card) => ({ ...card, faceUp: false }));
  state.waste = [];
  state.moves += 1;
  state.score = Math.max(0, state.score - 10);
  clearHint();
  return true;
}

function handleCardClick(cardEl) {
  const pileType = cardEl.dataset.pile;
  if (pileType === "stock") {
    if (!dealFromStock()) resetStock();
    clearSelection();
    render();
    return;
  }

  if (pileType === "waste") {
    selectTopWaste();
    clearHint();
    render();
    return;
  }

  if (pileType === "tableau") {
    const pileIndex = Number(cardEl.dataset.index);
    const cardIndex = Number(cardEl.dataset.cardIndex);
    const pile = state.tableau[pileIndex];
    const card = pile[cardIndex];

    if (!card.faceUp) {
      if (cardIndex === pile.length - 1) {
        card.faceUp = true;
        state.moves += 1;
        state.score += 2;
      }
      clearSelection();
      clearHint();
      render();
      return;
    }

    if (state.selected) {
      if (moveSelectedToTableau(pileIndex)) {
        render();
        return;
      }
      clearSelection();
      clearHint();
      render();
      return;
    }

    selectCardsFromTableau(pileIndex, cardIndex);
    clearHint();
    render();
  }
}

function handlePileClick(slotEl) {
  const pileType = slotEl.dataset.pile;
  if (pileType === "stock") {
    if (!dealFromStock()) resetStock();
    clearSelection();
    clearHint();
    render();
    return;
  }

  if (pileType === "waste") {
    selectTopWaste();
    clearHint();
    render();
    return;
  }

  if (pileType === "foundation") {
    if (!state.selected) return;
    const index = Number(slotEl.dataset.index);
    if (!moveSelectedToFoundation(index)) {
      showToast("Not a valid foundation move.");
      clearSelection();
    }
    clearHint();
    render();
    return;
  }

  if (pileType === "tableau") {
    const index = Number(slotEl.dataset.index);
    if (!state.selected) return;
    if (!moveSelectedToTableau(index)) {
      showToast("That tableau spot isn't valid for this stack.");
      clearSelection();
    }
    clearHint();
    render();
  }
}

function findHintMove() {
  if (state.waste.length) {
    const card = state.waste[state.waste.length - 1];
    const foundationIndex = suitOrder[card.suit];
    if (canPlaceOnFoundation(card, state.foundations[foundationIndex])) {
      return { cardId: card.id, target: { type: "foundation", index: foundationIndex } };
    }
    for (let i = 0; i < state.tableau.length; i += 1) {
      if (canPlaceOnTableau(card, state.tableau[i])) {
        return { cardId: card.id, target: { type: "tableau", index: i } };
      }
    }
  }

  for (let i = 0; i < state.tableau.length; i += 1) {
    const pile = state.tableau[i];
    if (pile.length === 0) continue;
    const top = pile[pile.length - 1];
    if (top.faceUp) {
      const foundationIndex = suitOrder[top.suit];
      if (canPlaceOnFoundation(top, state.foundations[foundationIndex])) {
        return { cardId: top.id, target: { type: "foundation", index: foundationIndex } };
      }
    }
  }

  for (let i = 0; i < state.tableau.length; i += 1) {
    const pile = state.tableau[i];
    for (let cardIndex = 0; cardIndex < pile.length; cardIndex += 1) {
      const card = pile[cardIndex];
      if (!card.faceUp) continue;
      const run = pile.slice(cardIndex);
      if (!isValidTableauRun(run)) continue;
      for (let targetIndex = 0; targetIndex < state.tableau.length; targetIndex += 1) {
        if (targetIndex === i) continue;
        if (canPlaceOnTableau(run[0], state.tableau[targetIndex])) {
          return { cardId: run[0].id, target: { type: "tableau", index: targetIndex } };
        }
      }
    }
  }

  return null;
}

function handleDragStart(event) {
  const cardEl = event.target.closest(".card");
  if (!cardEl || !cardEl.draggable) return;
  const pileType = cardEl.dataset.pile;
  if (pileType === "waste") {
    selectTopWaste();
  } else if (pileType === "tableau") {
    selectCardsFromTableau(Number(cardEl.dataset.index), Number(cardEl.dataset.cardIndex));
  } else {
    return;
  }
  if (!state.selected) {
    event.preventDefault();
    return;
  }
  clearHint();
  cardEl.classList.add("selected");
  event.dataTransfer.effectAllowed = "move";
  const previewEl = buildDragPreview(state.selected.cards);
  event.dataTransfer.setDragImage(previewEl, 55, 20);
}

function handleDragOver(event) {
  const slot = event.target.closest(".pile-slot");
  if (!slot || !state.selected) return;
  const pileType = slot.dataset.pile;
  if (pileType === "foundation" || pileType === "tableau") {
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
    if (dragState.hoverSlot !== slot) {
      clearDropHighlight();
      dragState.hoverSlot = slot;
      slot.classList.add("drop-target");
    }
  }
}

function handleDrop(event) {
  const slot = event.target.closest(".pile-slot");
  if (!slot || !state.selected) return;
  event.preventDefault();
  clearDropHighlight();
  const pileType = slot.dataset.pile;
  if (pileType === "foundation") {
    const index = Number(slot.dataset.index);
    if (!moveSelectedToFoundation(index)) {
      showToast("Not a valid foundation move.");
      clearSelection();
    }
  } else if (pileType === "tableau") {
    const index = Number(slot.dataset.index);
    if (!moveSelectedToTableau(index)) {
      showToast("That tableau spot isn't valid for this stack.");
      clearSelection();
    }
  }
  render();
  checkWin();
}

function handleDragEnd() {
  clearDropHighlight();
  if (dragState.previewEl) {
    dragState.previewEl.remove();
    dragState.previewEl = null;
  }
  render();
}

function tryAutoMoveToFoundation(cardEl) {
  const pileType = cardEl.dataset.pile;
  let card = null;
  if (pileType === "waste") {
    if (state.waste.length === 0) return false;
    card = state.waste[state.waste.length - 1];
  } else if (pileType === "tableau") {
    const pileIndex = Number(cardEl.dataset.index);
    const cardIndex = Number(cardEl.dataset.cardIndex);
    const pile = state.tableau[pileIndex];
    if (cardIndex !== pile.length - 1) return false;
    card = pile[cardIndex];
  } else {
    return false;
  }

  if (!card || !card.faceUp) return false;
  state.selected = { source: pileType, pileIndex: Number(cardEl.dataset.index), cardIndex: Number(cardEl.dataset.cardIndex), cards: [card] };
  const foundationIndex = suitOrder[card.suit];
  if (!moveSelectedToFoundation(foundationIndex)) {
    clearSelection();
    return false;
  }
  return true;
}

function checkWin() {
  const total = state.foundations.reduce((sum, pile) => sum + pile.length, 0);
  if (total === 52) {
    showToast("You won! New game?");
  }
}

function bindEvents() {
  document.addEventListener("click", (event) => {
    const cardEl = event.target.closest(".card");
    const slotEl = event.target.closest(".pile-slot");

    if (cardEl) {
      handleCardClick(cardEl);
      checkWin();
      return;
    }

    if (slotEl) {
      handlePileClick(slotEl);
      checkWin();
    }
  });

  document.getElementById("newGame").addEventListener("click", () => {
    dealNewGame();
    showToast("Shuffled and dealt.");
  });

  document.getElementById("resetStock").addEventListener("click", () => {
    if (resetStock()) {
      showToast("Stock reset.");
      render();
    }
  });

  document.getElementById("hint").addEventListener("click", () => {
    state.hint = findHintMove();
    if (!state.hint) {
      showToast("No obvious moves. Try cycling the stock.");
      clearHint();
      render();
      return;
    }
    showToast("Hint highlighted.");
    render();
  });

  document.addEventListener("dragstart", handleDragStart);
  document.addEventListener("dragover", handleDragOver);
  document.addEventListener("drop", handleDrop);
  document.addEventListener("dragend", handleDragEnd);
  document.addEventListener("dragleave", (event) => {
    const slot = event.target.closest(".pile-slot");
    if (slot && dragState.hoverSlot === slot) {
      clearDropHighlight();
    }
  });

  document.addEventListener("dblclick", (event) => {
    const cardEl = event.target.closest(".card");
    if (!cardEl) return;
    if (tryAutoMoveToFoundation(cardEl)) {
      render();
      checkWin();
      return;
    }
    showToast("That card can't go to the foundation yet.");
  });
}

bindEvents();
dealNewGame();
