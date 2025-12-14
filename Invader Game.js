(function(){
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');

  const startBtn = document.getElementById('startBtn');
  const restartBtn = document.getElementById('restartBtn');
  const scoreEl = document.getElementById('score');
  const livesEl = document.getElementById('lives');
  const timeEl = document.getElementById('time');
  const msgEl = document.getElementById('message');

  const WIDTH = canvas.width;
  const HEIGHT = canvas.height;

  let keys = {};
  let lastTime = 0;
  let running = false;
  let gameTime = 60;
  let timerInterval = null;

  const player = {
    x: WIDTH/2,
    y: HEIGHT-60,
    w: 44,
    h: 18,
    speed: 320,
    color: '#c91b72ff',
    bullets: []
  };

  let aliens = [];
  let alienBullets = [];
  let score = 0;
  let lives = 3;

  function reset(){
    aliens = [];
    alienBullets = [];
    player.bullets = [];
    player.x = WIDTH/2;
    score = 0;
    lives = 3;

    scoreEl.textContent = score;
    livesEl.textContent = lives;
    timeEl.textContent = gameTime + " seconds";
    msgEl.textContent = 'Press Start to play';

    running = false;
    clearInterval(timerInterval);
  }

  function spawnAliens(rows=4, cols=8){
    const spacingX = 46;
    const spacingY = 44;
    const offsetX = (WIDTH - (cols * spacingX)) / 2;
    const offsetY = 60;

    for(let r=0;r<rows;r++){
      for(let c=0;c<cols;c++){
        aliens.push({
          x: offsetX + c*spacingX,
          y: offsetY + r*spacingY,
          w: 32,
          h: 20,
          alive: true
        });
      }
    }
  }

  window.addEventListener('keydown', e=>{
    keys[e.code] = true;
    if(e.code === 'Space') e.preventDefault();
  });

  window.addEventListener('keyup', e=>{
    keys[e.code] = false;
  });

  startBtn.addEventListener('click', ()=>{ if(!running) startGame(); });
  restartBtn.addEventListener('click', ()=>{ reset(); startGame(); });

  function startGame(){
    resetGameState();
    running = true;
    lastTime = performance.now();

    timerInterval = setInterval(()=>{
      gameTime--;
      timeEl.textContent = gameTime + " seconds";
      if(gameTime <= 0) endGame("Time's up!");
    },1000);

    requestAnimationFrame(loop);
  }

  function resetGameState(){
    gameTime = 60;
    score = 0;
    lives = 3;

    player.bullets = [];
    alienBullets = [];
    aliens = [];
    spawnAliens();

    scoreEl.textContent = score;
    livesEl.textContent = lives;
    timeEl.textContent = gameTime + " seconds";
    msgEl.textContent = "";
  }

  function endGame(reason){
    running = false;
    clearInterval(timerInterval);
    msgEl.textContent = reason + " Final score: " + score;
  }

  function playerShoot(){
    if(player.bullets.length < 3){
      player.bullets.push({
        x: player.x,
        y: player.y - 12,
        w: 4,
        h: 12,
        spd: 520
      });
    }
  }

  function alienShoot(from){
    alienBullets.push({
      x: from.x + from.w/2,
      y: from.y + from.h,
      w: 6,
      h: 12,
      spd: 150
    });
  }

  function hitTest(a,b){
    return a.x < b.x + b.w &&
           a.x + a.w > b.x &&
           a.y < b.y + b.h &&
           a.y + a.h > b.y;
  }

  let alienDir = 1;
  let alienMoveTimer = 0;

  function update(dt){
    if(keys['ArrowLeft']) player.x -= player.speed * dt;
    if(keys['ArrowRight']) player.x += player.speed * dt;

    if(keys['Space']){
      if(!keys._spaceHeld) playerShoot();
      keys._spaceHeld = true;
    } else keys._spaceHeld = false;

    player.x = Math.max(20, Math.min(WIDTH-20, player.x));

    player.bullets.forEach(b => b.y -= b.spd * dt);
    player.bullets = player.bullets.filter(b => b.y > 0);

    alienBullets.forEach(b => b.y += b.spd * dt);
    alienBullets = alienBullets.filter(b => b.y < HEIGHT);

    alienMoveTimer += dt;
    if(alienMoveTimer > 0.6){
      alienMoveTimer = 0;

      let flip = aliens.some(a => a.alive && (a.x + alienDir*18 < 8 || a.x + alienDir*18 + a.w > WIDTH-8));
      if(flip){
        alienDir *= -1;
        aliens.forEach(a => a.y += 18);
      } else {
        aliens.forEach(a => a.x += alienDir * 18);
      }

      if(Math.random() < 0.4){
        const shooters = aliens.filter(a => a.alive);
        if(shooters.length){
          alienShoot(shooters[Math.floor(Math.random()*shooters.length)]);
        }
      }
    }

    // collisions
    for(const b of player.bullets){
      for(const a of aliens){
        if(a.alive && hitTest(b, a)){
          a.alive = false;
          b.y = -100;
          score += 10;
          scoreEl.textContent = score;
        }
      }
    }

    for(const b of alienBullets){
      if(hitTest(b, {x:player.x-20, y:player.y-10, w:40, h:20})){
        lives--;
        livesEl.textContent = lives;
        b.y = HEIGHT+50;
        if(lives <= 0) endGame("Ship destroyed!");
      }
    }

    if(aliens.every(a=>!a.alive)) endGame("You win!");
  }

  function render(){
    ctx.clearRect(0,0,WIDTH,HEIGHT);

    aliens.forEach(a=>{
      if(a.alive){
        ctx.fillStyle = "#791d79ff";
        ctx.fillRect(a.x,a.y,a.w,a.h);
        ctx.fillStyle = "#22031fff";
        ctx.fillRect(a.x+6,a.y+5,4,4);
        ctx.fillRect(a.x+a.w-10,a.y+5,4,4);
      }
    });

    ctx.fillStyle = player.color;
    ctx.beginPath();
    ctx.moveTo(player.x, player.y-10);
    ctx.lineTo(player.x-26, player.y+12);
    ctx.lineTo(player.x+26, player.y+12);
    ctx.fill();

    ctx.fillStyle = "#fd0bb5ff";
    player.bullets.forEach(b => ctx.fillRect(b.x,b.y,b.w,b.h));

    ctx.fillStyle = "#37063dff";
    alienBullets.forEach(b => ctx.fillRect(b.x,b.y,b.w,b.h));
  }

  function loop(t){
    const dt = Math.min(0.05,(t-lastTime)/1000);
    lastTime = t;

    update(dt);
    render();

    if(running) requestAnimationFrame(loop);
  }

  reset();
  canvas.addEventListener("click", ()=> running ? playerShoot() : startGame());
})();