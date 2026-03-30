let board = Array(9).fill("");
let gameOver = false;
let difficulty = "hard";

let playerScore = 0;
let aiScore = 0;

const API_URL = "https://cyber-defender-ai.onrender.com";

const boardDiv = document.getElementById("board");
const statusDiv = document.getElementById("status");

function setDifficulty(level) {
  difficulty = level;
}

function checkWinner(b) {
  const wins = [
    [0,1,2],[3,4,5],[6,7,8],
    [0,3,6],[1,4,7],[2,5,8],
    [0,4,8],[2,4,6]
  ];

  for (let w of wins) {
    if (b[w[0]] && b[w[0]] === b[w[1]] && b[w[1]] === b[w[2]]) {
      return { winner: b[w[0]], combo: w };
    }
  }

  if (b.every(cell => cell !== "")) {
    return { winner: "Draw" };
  }

  return null;
}

function render(combo = []) {
  boardDiv.innerHTML = "";

  board.forEach((cell, i) => {
    const div = document.createElement("div");
    div.className = "cell";

    if (combo.includes(i)) div.classList.add("win");

    div.innerText = cell;
    div.onclick = () => playerMove(i);
    boardDiv.appendChild(div);
  });
}

async function playerMove(i) {
  if (board[i] !== "" || gameOver) return;

  board[i] = "X";
  render();

  let result = checkWinner(board);
  if (result) return finishGame(result);

  // ✅ Show loading
  statusDiv.innerText = "⏳ AI is thinking...";

  try {
    const res = await fetch(`${API_URL}/move`, {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({ board, difficulty })
    });

    const data = await res.json();

    // ✅ Safety check
    if (data.move !== undefined && board[data.move] === "") {
      board[data.move] = "O";
    }

  } catch (error) {
    console.error("Error:", error);
    statusDiv.innerText = "⚠️ Error connecting to AI";
    return;
  }

  result = checkWinner(board);
  render(result?.combo || []);

  if (result) {
    finishGame(result);
  } else {
    statusDiv.innerText = "Your Move 🛡️";
  }
}

function finishGame(result) {
  gameOver = true;

  if (result.winner === "Draw") {
    statusDiv.innerText = "🤝 It's a Draw! Retry again 🔄";
  } else if (result.winner === "X") {
    playerScore++;
    document.getElementById("playerScore").innerText = playerScore;
    statusDiv.innerText = "🛡️ You Win! Play again 🔄";
  } else {
    aiScore++;
    document.getElementById("aiScore").innerText = aiScore;
    statusDiv.innerText = "💻 AI Wins! Try again 🔄";
  }
}

function resetGame() {
  board = Array(9).fill("");
  gameOver = false;
  statusDiv.innerText = "Game Started! Your Move 🛡️";
  render();
}

render();