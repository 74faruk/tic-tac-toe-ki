const WIN_LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

const HUMAN = "X";
const AI = "O";

const boardEl = document.getElementById("board");
const turnStatus = document.getElementById("turnStatus");
const restartBtn = document.getElementById("restartBtn");
const diffBtns = document.querySelectorAll(".diff-btn");
const scorePlayerEl = document.getElementById("scorePlayer");
const scoreDrawEl = document.getElementById("scoreDraw");
const scoreAiEl = document.getElementById("scoreAi");

let cells = Array(9).fill(null);
let gameOver = false;
let difficulty = "hard";
let scores = { player: 0, draw: 0, ai: 0 };

function checkWinner(board) {
  for (const line of WIN_LINES) {
    const [a, b, c] = line;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], line };
    }
  }
  if (board.every((cell) => cell)) return { winner: "draw", line: null };
  return null;
}

function minimax(board, depth, isMaximizing) {
  const result = checkWinner(board);
  if (result) {
    if (result.winner === AI) return 10 - depth;
    if (result.winner === HUMAN) return depth - 10;
    return 0;
  }

  const empties = board.map((v, i) => (v ? null : i)).filter((v) => v !== null);

  if (isMaximizing) {
    let best = -Infinity;
    for (const i of empties) {
      board[i] = AI;
      best = Math.max(best, minimax(board, depth + 1, false));
      board[i] = null;
    }
    return best;
  } else {
    let best = Infinity;
    for (const i of empties) {
      board[i] = HUMAN;
      best = Math.min(best, minimax(board, depth + 1, true));
      board[i] = null;
    }
    return best;
  }
}

function bestMove(board) {
  let best = -Infinity;
  let move = null;
  for (let i = 0; i < 9; i++) {
    if (board[i]) continue;
    board[i] = AI;
    const score = minimax(board, 0, false);
    board[i] = null;
    if (score > best) {
      best = score;
      move = i;
    }
  }
  return move;
}

function randomMove(board) {
  const empties = board.map((v, i) => (v ? null : i)).filter((v) => v !== null);
  return empties[Math.floor(Math.random() * empties.length)];
}

function aiMove() {
  if (difficulty === "easy") return randomMove(cells);
  if (difficulty === "medium") return Math.random() < 0.5 ? randomMove(cells) : bestMove(cells);
  return bestMove(cells);
}

function render() {
  boardEl.innerHTML = "";
  cells.forEach((value, i) => {
    const cellEl = document.createElement("div");
    cellEl.className = "cell" + (value ? ` filled ${value.toLowerCase()}` : "");
    cellEl.textContent = value || "";
    cellEl.addEventListener("click", () => handleHumanMove(i));
    boardEl.appendChild(cellEl);
  });
}

function highlightWin(line) {
  const cellEls = boardEl.children;
  line.forEach((i) => cellEls[i].classList.add("win"));
}

function handleHumanMove(index) {
  if (gameOver || cells[index]) return;
  cells[index] = HUMAN;
  render();

  const result = checkWinner(cells);
  if (result) return endGame(result);

  turnStatus.textContent = "KI überlegt …";
  gameOver = true;
  setTimeout(() => {
    gameOver = false;
    const move = aiMove();
    if (move !== null && move !== undefined) {
      cells[move] = AI;
      render();
    }
    const aiResult = checkWinner(cells);
    if (aiResult) return endGame(aiResult);
    turnStatus.textContent = "Du bist dran";
  }, 400);
}

function endGame(result) {
  gameOver = true;
  render();
  if (result.line) highlightWin(result.line);

  if (result.winner === HUMAN) {
    turnStatus.textContent = "Du gewinnst! 🎉";
    scores.player += 1;
  } else if (result.winner === AI) {
    turnStatus.textContent = "KI gewinnt.";
    scores.ai += 1;
  } else {
    turnStatus.textContent = "Unentschieden.";
    scores.draw += 1;
  }
  updateScoreboard();
}

function updateScoreboard() {
  scorePlayerEl.textContent = scores.player;
  scoreDrawEl.textContent = scores.draw;
  scoreAiEl.textContent = scores.ai;
}

function resetBoard() {
  cells = Array(9).fill(null);
  gameOver = false;
  turnStatus.textContent = "Du bist dran";
  render();
}

diffBtns.forEach((btn) =>
  btn.addEventListener("click", () => {
    diffBtns.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    difficulty = btn.dataset.level;
    resetBoard();
  })
);

restartBtn.addEventListener("click", resetBoard);

render();
