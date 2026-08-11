const GAME_W = 432;
const GAME_H = 769;

import { Bird } from './Bird.js';
import { PipeManager } from './Pipe.js';
import { Ground } from './Ground.js';
import { Background } from './Background.js';
import { Sky } from './Sky.js';
import { Collision } from './Collision.js';
import { SFX } from '../audio/SFX.js';
import { MenuUI } from '../ui/Menu.js';
import { ScoreUI } from '../ui/Score.js';
import { HighScores } from '../ui/HighScores.js';

const STATES = { MENU: 0, PLAYING: 1, GAMEOVER: 2, HIGHSCORES: 3, QUIT: 4 };

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.canvas.width = GAME_W;
    this.canvas.height = GAME_H;

    this.state = STATES.MENU;
    this.lastTime = 0;
    this.gameOverTimer = 0;

    this.bird = new Bird();
    this.pipes = new PipeManager();
    this.ground = new Ground();
    this.background = new Background();
    this.sky = new Sky();
    this.sfx = new SFX();
    this.menu = new MenuUI(this.ctx);
    this.score = new ScoreUI(this.ctx);
    this.highScores = new HighScores();

    this._setupButtons();
    this._bindInput();
  }

  _setupButtons() {
    const btnW = 220;
    const btnH = 52;
    const cx = GAME_W / 2;

    if (this.state === STATES.MENU || this.state === STATES.HIGHSCORES || this.state === STATES.QUIT) {
      // Menu buttons
      const menuBtns = [
        { id: 'start', x: cx - btnW / 2, y: 340, w: btnW, h: btnH, label: 'Start Game', highlight: false },
        { id: 'scores', x: cx - btnW / 2, y: 405, w: btnW, h: btnH, label: 'High Scores', highlight: false },
        { id: 'quit', x: cx - btnW / 2, y: 470, w: btnW, h: btnH, label: 'Quit', highlight: false }
      ];
      this.menu.setButtons(menuBtns);
    }
  }

  _bindInput() {
    // Keyboard (guard against auto-repeat)
    window.addEventListener('keydown', (e) => {
      if ((e.code === 'Space' || e.key === ' ') && !e.repeat) {
        e.preventDefault();
        this._onAction();
      }
    });

    // Pointer (mouse + touch) on canvas — instant, no 300ms click delay
    this.canvas.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      this._onCanvasPointer(e);
    }, { passive: false });

    // Touch flap zone — instant response
    const touchEl = document.getElementById('touch-flap');
    touchEl.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      this._onAction();
    }, { passive: false });

    // Prevent context menu on long press
    this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  _onCanvasPointer(e) {
    const rect = this.canvas.getBoundingClientRect();
    const scaleX = GAME_W / rect.width;
    const scaleY = GAME_H / rect.height;
    const mx = (e.clientX - rect.left) * scaleX;
    const my = (e.clientY - rect.top) * scaleY;

    if (this.state === STATES.MENU || this.state === STATES.HIGHSCORES || this.state === STATES.QUIT) {
      const btnId = this.menu.hitTest(mx, my);
      if (btnId === 'start') {
        this.sfx.init();
        this._startGame();
      } else if (btnId === 'scores') {
        this.state = STATES.HIGHSCORES;
      } else if (btnId === 'quit') {
        this.state = STATES.QUIT;
      }
      return;
    }

    if (this.state === STATES.GAMEOVER && this.gameOverTimer > 0.5) {
      this.state = STATES.MENU;
      this._setupButtons();
      return;
    }

    this._onAction();
  }

  _onAction() {
    if (this.state === STATES.PLAYING) {
      this.bird.flap();
      this.sfx.flap();
    }
  }

  _startGame() {
    this.state = STATES.PLAYING;
    this.bird.reset();
    this.pipes.reset();
    this.score.reset();
    this.gameOverTimer = 0;
  }

  start() {
    this._setupButtons();
    this.lastTime = performance.now();
    requestAnimationFrame((t) => this._loop(t));
  }

  _loop(timestamp) {
    const dt = Math.min((timestamp - this.lastTime) / 1000, 0.05);
    this.lastTime = timestamp;

    this._update(dt);
    this._draw();

    requestAnimationFrame((t) => this._loop(t));
  }

  _update(dt) {
    if (this.state === STATES.PLAYING || this.state === STATES.MENU) {
      this.background.update(dt);
      this.sky.update(dt);
    }

    if (this.state === STATES.PLAYING) {
      this.bird.update(dt);
      this.pipes.update(dt);
      this.ground.update(dt);

      // Score check
      for (const p of this.pipes.getCollidablePipes()) {
        if (!p.scored && p.x + this.pipes.getPipeWidth() < this.bird.x) {
          p.scored = true;
          this.score.increment();
          this.sfx.score();
        }
      }

      // Collision
      const bounds = this.bird.getBounds();
      if (Collision.checkBirdPipe(bounds, this.pipes.getCollidablePipes(),
          this.pipes.getPipeWidth(), this.pipes.getGapSize()) ||
          Collision.checkBirdGround(bounds, this.ground.getTopY()) ||
          Collision.checkBirdCeiling(bounds)) {
        this.bird.alive = false;
        this.state = STATES.GAMEOVER;
        this.gameOverTimer = 0;
        this.highScores.add(this.score.score);
        this.sfx.hit();
        setTimeout(() => this.sfx.die(), 200);
      }
    } else if (this.state === STATES.GAMEOVER) {
      this.gameOverTimer += dt;
      // Bird falls after death
      if (!this.bird.alive) {
        this.bird.update(dt);
      }
    } else if (this.state === STATES.MENU || this.state === STATES.HIGHSCORES || this.state === STATES.QUIT) {
      this.menu.update(dt);
      this.ground.update(dt * 0.3);
    }
  }

  _draw() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, GAME_W, GAME_H);

    // Layers: sky -> background -> pipes -> ground -> bird -> UI
    this.sky.draw(ctx);
    this.background.draw(ctx);
    this.pipes.draw(ctx);
    this.ground.draw(ctx);
    this.bird.draw(ctx);

    if (this.state === STATES.PLAYING) {
      this.score.draw();
    } else if (this.state === STATES.MENU) {
      this.menu.drawTitle();
      this.menu.drawButtons();
    } else if (this.state === STATES.GAMEOVER) {
      this._drawGameOver();
    } else if (this.state === STATES.HIGHSCORES) {
      this._drawHighScores();
    } else if (this.state === STATES.QUIT) {
      this._drawQuit();
    }
  }

  _drawGameOver() {
    const ctx = this.ctx;
    ctx.save();

    // Overlay
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillRect(0, 0, GAME_W, GAME_H);

    // Score panel
    const panelW = 280;
    const panelH = 200;
    const px = (GAME_W - panelW) / 2;
    const py = 220;

    // Panel shadow
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.moveTo(px + 10 + 6, py + 6);
    ctx.arcTo(px + panelW + 6, py + 6, px + panelW + 6, py + panelH + 6, 12);
    ctx.arcTo(px + panelW + 6, py + panelH + 6, px + 10 + 6, py + panelH + 6, 12);
    ctx.arcTo(px + 10 + 6, py + panelH + 6, px + 10 + 6, py + 6, 12);
    ctx.arcTo(px + 10 + 6, py + 6, px + panelW + 6, py + 6, 12);
    ctx.closePath();
    ctx.fill();

    // Panel body
    const panelGrad = ctx.createLinearGradient(px, py, px, py + panelH);
    panelGrad.addColorStop(0, '#FFF8DC');
    panelGrad.addColorStop(1, '#DEB887');
    ctx.fillStyle = panelGrad;
    ctx.beginPath();
    ctx.moveTo(px + 10, py);
    ctx.arcTo(px + panelW, py, px + panelW, py + panelH, 12);
    ctx.arcTo(px + panelW, py + panelH, px + 10, py + panelH, 12);
    ctx.arcTo(px + 10, py + panelH, px + 10, py, 12);
    ctx.arcTo(px + 10, py, px + panelW, py, 12);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#8B7355';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Game Over text
    ctx.font = 'bold 38px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#8B0000';
    ctx.fillText('Game Over', GAME_W / 2, py + 40);

    // Score
    ctx.font = 'bold 28px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = '#333';
    ctx.fillText(`Score: ${this.score.score}`, GAME_W / 2, py + 90);

    // Best
    ctx.font = 'bold 24px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = '#555';
    ctx.fillText(`Best: ${this.highScores.getTop()}`, GAME_W / 2, py + 130);

    // Medal
    if (this.score.score >= 10) {
      const medalColor = this.score.score >= 40 ? '#FFD700' : this.score.score >= 20 ? '#C0C0C0' : '#CD7F32';
      ctx.fillStyle = medalColor;
      ctx.beginPath();
      ctx.arc(px + 50, py + 85, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#333';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#333';
      ctx.font = 'bold 16px "Segoe UI", system-ui, sans-serif';
      ctx.fillText('★', px + 50, py + 86);
    }

    // Tap to continue
    if (this.gameOverTimer > 0.5) {
      ctx.font = '18px "Segoe UI", system-ui, sans-serif';
      ctx.fillStyle = '#666';
      ctx.globalAlpha = 0.5 + Math.sin(Date.now() / 300) * 0.5;
      ctx.fillText('Tap to continue', GAME_W / 2, py + panelH + 40);
      ctx.globalAlpha = 1;
    }

    ctx.restore();
  }

  _drawHighScores() {
    const ctx = this.ctx;
    ctx.save();

    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.fillRect(0, 0, GAME_W, GAME_H);

    // Panel
    const panelW = 300;
    const panelH = 380;
    const px = (GAME_W - panelW) / 2;
    const py = 120;

    const panelGrad = ctx.createLinearGradient(px, py, px, py + panelH);
    panelGrad.addColorStop(0, '#FFF8DC');
    panelGrad.addColorStop(1, '#DEB887');
    ctx.fillStyle = panelGrad;
    ctx.beginPath();
    ctx.moveTo(px + 10, py);
    ctx.arcTo(px + panelW, py, px + panelW, py + panelH, 12);
    ctx.arcTo(px + panelW, py + panelH, px + 10, py + panelH, 12);
    ctx.arcTo(px + 10, py + panelH, px + 10, py, 12);
    ctx.arcTo(px + 10, py, px + panelW, py, 12);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#8B7355';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Title
    ctx.font = 'bold 32px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#5d4000';
    ctx.fillText('High Scores', GAME_W / 2, py + 35);

    // Scores list
    const scores = this.highScores.getAll();
    if (scores.length === 0) {
      ctx.font = '20px "Segoe UI", system-ui, sans-serif';
      ctx.fillStyle = '#888';
      ctx.fillText('No scores yet', GAME_W / 2, py + 120);
    } else {
      ctx.textAlign = 'left';
      for (let i = 0; i < scores.length; i++) {
        const rowY = py + 75 + i * 32;
        ctx.font = 'bold 20px "Segoe UI", system-ui, sans-serif';
        ctx.fillStyle = i === 0 ? '#DAA520' : '#333';
        ctx.fillText(`${i + 1}.`, px + 30, rowY);
        ctx.font = '20px "Segoe UI", system-ui, sans-serif';
        ctx.textAlign = 'right';
        ctx.fillText(scores[i].score, px + panelW - 30, rowY);
      }
    }

    ctx.restore();
  }

  _drawQuit() {
    const ctx = this.ctx;
    ctx.save();

    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(0, 0, GAME_W, GAME_H);

    ctx.font = 'bold 36px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#fff';
    ctx.fillText('Thanks for playing!', GAME_W / 2, GAME_H / 2 - 30);

    ctx.font = '22px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = '#ccc';
    ctx.fillText('Tap to return to menu', GAME_W / 2, GAME_H / 2 + 20);

    ctx.restore();
  }
}
