const GAME_W = 432;
const GAME_H = 769;

export class HighScores {
  constructor() {
    this.key = 'flappybird_highscores';
    this.scores = this._load();
  }

  _load() {
    try {
      const data = localStorage.getItem(this.key);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  _save() {
    try {
      localStorage.setItem(this.key, JSON.stringify(this.scores));
    } catch {
      // Storage full or unavailable
    }
  }

  add(score) {
    this.scores.push({
      score,
      date: new Date().toLocaleDateString()
    });
    this.scores.sort((a, b) => b.score - a.score);
    this.scores = this.scores.slice(0, 10);
    this._save();
  }

  getTop() {
    return this.scores.length > 0 ? this.scores[0].score : 0;
  }

  getAll() {
    return [...this.scores];
  }

  clear() {
    this.scores = [];
    this._save();
  }
}
