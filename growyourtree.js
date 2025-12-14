document.addEventListener("DOMContentLoaded", () => {

    const MAX_STAGE = 4;        
    const UNITS_TO_FILL = 2;   
    const PCT_PER_UNIT = 100 / UNITS_TO_FILL;

    let waterUnits = 0;
    let sunUnits = 0;
    let stage = 0;

    const elTree = document.getElementById("tree-stage");
    const elMsg = document.getElementById("message");
    const elWaterBar = document.getElementById("water-bar");
    const elSunBar = document.getElementById("sun-bar");
    const btnWater = document.getElementById("water-btn");
    const btnSun = document.getElementById("sun-btn");
    const restartBtn = document.getElementById("restart-btn");

    const STAGES = ["🌰", "🌱", "🌿", "🌳", "🌴"];
    const MESSAGES = [
      "Your tree is a seed. Give it some care!",
      "Sprout stage! Keep watering and sunlighting!",
      "Small plant! Almost a tree!",
      "Young tree! It’s growing strong!",
      "🎉 Your tree is fully grown! Amazing!"
    ];

function renderTree() {
      elTree.textContent = STAGES[stage];
      elTree.style.fontSize = `${4 + stage * 1}rem`;
      elTree.style.transform = `translateY(-${stage * 8}px)`;
      elMsg.textContent = MESSAGES[stage];
    }
function renderTree() {
      elTree.textContent = STAGES[stage];
      elTree.style.fontSize = `${4 + stage * 1}rem`;
      elTree.style.transform = `translateX(-50%) translateY(-${stage * 8}px)`;
      elMsg.textContent = MESSAGES[stage];
    }

    function renderBars() {
      const wPct = Math.round(Math.min(UNITS_TO_FILL, waterUnits) * PCT_PER_UNIT);
      const sPct = Math.round(Math.min(UNITS_TO_FILL, sunUnits) * PCT_PER_UNIT);
      elWaterBar.style.width = `${wPct}%`;
      elSunBar.style.width = `${sPct}%`;
    }

    function tryAdvanceStage() {
      if (stage >= MAX_STAGE) return;
      if (waterUnits >= UNITS_TO_FILL && sunUnits >= UNITS_TO_FILL) {
        stage++;
        waterUnits = 0;
        sunUnits = 0;
        renderBars();
        renderTree();
        if (stage >= MAX_STAGE) {
          elMsg.textContent = "🎉 Congratulations! Your tree has fully grown!";
          disableButtons(true);
        } else {
          const orig = elMsg.textContent;
          elMsg.textContent = `🌟 Stage ${stage} reached! Keep going!`;
          setTimeout(() => { elMsg.textContent = MESSAGES[stage]; }, 1000);
        }
      }
    }

    function disableButtons(disabled) {
      btnWater.disabled = disabled;
      btnSun.disabled = disabled;
    }

    function resetGame() {
      stage = 0;
      waterUnits = 0;
      sunUnits = 0;
      renderTree();
      renderBars();
      disableButtons(false);
    }

    btnWater.addEventListener("click", () => {
      if (stage >= MAX_STAGE) return;
      waterUnits = Math.min(UNITS_TO_FILL, waterUnits + 1);
      renderBars();
      tryAdvanceStage();
    });

    btnSun.addEventListener("click", () => {
      if (stage >= MAX_STAGE) return;
      sunUnits = Math.min(UNITS_TO_FILL, sunUnits + 1);
      renderBars();
      tryAdvanceStage();
    });

    restartBtn.addEventListener("click", resetGame);

    renderTree();
    renderBars();
    disableButtons(false);
    console.log("GrowYourTree loaded — stage:", stage);
  });