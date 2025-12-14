  document.addEventListener("DOMContentLoaded", () => {
  const startBtn = document.getElementById("start-game");
  const stopBtn = document.getElementById("stop-game");
  const leafBtn = document.getElementById("leaf-button");
  const timeLeftSpan = document.getElementById("time-left");
  const scoreSpan = document.getElementById("game-score");
  const bestScoreSpan = document.getElementById("best-score");
  const resultP = document.getElementById("game-result");

  let time = 10; 
  let score = 0;
  let bestScore = 0;
  let timer = null;


  if (localStorage.getItem("ecoClickerBest")) {
    bestScore = parseInt(localStorage.getItem("ecoClickerBest"));
    bestScoreSpan.textContent = bestScore;
  }

  function updateScoreDisplay() {
    scoreSpan.textContent = score;
    timeLeftSpan.textContent = time;
  }

  function startGame() {
    score = 0;
    time = 10;
    updateScoreDisplay();
    leafBtn.disabled = false;
    startBtn.disabled = true;
    stopBtn.disabled = false;
    resultP.textContent = "";
    
    timer = setInterval(() => {
      time--;
      updateScoreDisplay();
      if (time <= 0) {
        endGame();
      }
    }, 1000);
  }

  function stopGame() {
    endGame("Game stopped!");
  }

  function endGame(message) {
    clearInterval(timer);
    leafBtn.disabled = true;
    startBtn.disabled = false;
    stopBtn.disabled = true;
    if (!message) {
      message = `Time's up! Your score: ${score}`;
    }
    resultP.textContent = message;

    if (score > bestScore) {
      bestScore = score;
      bestScoreSpan.textContent = bestScore;
      localStorage.setItem("ecoClickerBest", bestScore);
      resultP.textContent += " 🎉 New Best Score!";
    }
  }

  function clickLeaf() {
    score++;
    scoreSpan.textContent = score;
  }


  startBtn.addEventListener("click", startGame);
  stopBtn.addEventListener("click", stopGame);
  leafBtn.addEventListener("click", clickLeaf);
});
