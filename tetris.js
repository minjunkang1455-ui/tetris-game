// Modern Tetris Game Engine with SRS, 7-Bag, Hold, Ghost, and Particle System

const COLS = 10;
const ROWS = 20;
const BLOCK_SIZE = 30; // 300 x 600 canvas

// Standard Tetromino definitions and color themes
const TETROMINOES = {
    I: {
        color: '#00f0f0',
        glow: 'rgba(0, 240, 240, 0.6)',
        shapes: [
            [[0,0,0,0], [1,1,1,1], [0,0,0,0], [0,0,0,0]],
            [[0,0,1,0], [0,0,1,0], [0,0,1,0], [0,0,1,0]],
            [[0,0,0,0], [0,0,0,0], [1,1,1,1], [0,0,0,0]],
            [[0,1,0,0], [0,1,0,0], [0,1,0,0], [0,1,0,0]]
        ]
    },
    J: {
        color: '#0055ff',
        glow: 'rgba(0, 85, 255, 0.6)',
        shapes: [
            [[1,0,0], [1,1,1], [0,0,0]],
            [[0,1,1], [0,1,0], [0,1,0]],
            [[0,0,0], [1,1,1], [0,0,1]],
            [[0,1,0], [0,1,0], [1,1,0]]
        ]
    },
    L: {
        color: '#ff8800',
        glow: 'rgba(255, 136, 0, 0.6)',
        shapes: [
            [[0,0,1], [1,1,1], [0,0,0]],
            [[0,1,0], [0,1,0], [0,1,1]],
            [[0,0,0], [1,1,1], [1,0,0]],
            [[1,1,0], [0,1,0], [0,1,0]]
        ]
    },
    O: {
        color: '#ffdd00',
        glow: 'rgba(255, 221, 0, 0.6)',
        shapes: [
            [[1,1], [1,1]],
            [[1,1], [1,1]],
            [[1,1], [1,1]],
            [[1,1], [1,1]]
        ]
    },
    S: {
        color: '#00e640',
        glow: 'rgba(0, 230, 64, 0.6)',
        shapes: [
            [[0,1,1], [1,1,0], [0,0,0]],
            [[0,1,0], [0,1,1], [0,0,1]],
            [[0,0,0], [0,1,1], [1,1,0]],
            [[1,0,0], [1,1,0], [0,1,0]]
        ]
    },
    T: {
        color: '#b026ff',
        glow: 'rgba(176, 38, 255, 0.6)',
        shapes: [
            [[0,1,0], [1,1,1], [0,0,0]],
            [[0,1,0], [0,1,1], [0,1,0]],
            [[0,0,0], [1,1,1], [0,1,0]],
            [[0,1,0], [1,1,0], [0,1,0]]
        ]
    },
    Z: {
        color: '#ff1744',
        glow: 'rgba(255, 23, 68, 0.6)',
        shapes: [
            [[1,1,0], [0,1,1], [0,0,0]],
            [[0,0,1], [0,1,1], [0,1,0]],
            [[0,0,0], [1,1,0], [0,1,1]],
            [[0,1,0], [1,1,0], [1,0,0]]
        ]
    }
};

// SRS Wall Kick Offsets
const JLSTZ_KICKS = {
    '0->1': [[0, 0], [-1, 0], [-1, -1], [0, 2], [-1, 2]],
    '1->0': [[0, 0], [1, 0], [1, 1], [0, -2], [1, -2]],
    '1->2': [[0, 0], [1, 0], [1, 1], [0, -2], [1, -2]],
    '2->1': [[0, 0], [-1, 0], [-1, -1], [0, 2], [-1, 2]],
    '2->3': [[0, 0], [1, 0], [1, -1], [0, 2], [1, 2]],
    '3->2': [[0, 0], [-1, 0], [-1, 1], [0, -2], [-1, -2]],
    '3->0': [[0, 0], [-1, 0], [-1, 1], [0, -2], [-1, -2]],
    '0->3': [[0, 0], [1, 0], [1, -1], [0, 2], [1, 2]]
};

const I_KICKS = {
    '0->1': [[0, 0], [-2, 0], [1, 0], [-2, 1], [1, -2]],
    '1->0': [[0, 0], [2, 0], [-1, 0], [2, -1], [-1, 2]],
    '1->2': [[0, 0], [-1, 0], [2, 0], [-1, -2], [2, 1]],
    '2->1': [[0, 0], [1, 0], [-2, 0], [1, 2], [-2, -1]],
    '2->3': [[0, 0], [2, 0], [-1, 0], [2, -1], [-1, 2]],
    '3->2': [[0, 0], [-2, 0], [1, 0], [-2, 1], [1, -2]],
    '3->0': [[0, 0], [1, 0], [-2, 0], [1, 2], [-2, -1]],
    '0->3': [[0, 0], [-1, 0], [2, 0], [-1, -2], [2, 1]]
};

class TetrisGame {
    constructor() {
        this.board = Array.from({ length: ROWS }, () => Array(COLS).fill(0));
        this.canvas = document.getElementById('board');
        this.ctx = this.canvas.getContext('2d');
        
        this.holdCanvas = document.getElementById('hold-canvas');
        this.holdCtx = this.holdCanvas.getContext('2d');

        this.nextCanvas = document.getElementById('next-canvas');
        this.nextCtx = this.nextCanvas.getContext('2d');

        this.scoreElem = document.getElementById('score');
        this.levelElem = document.getElementById('level');
        this.linesElem = document.getElementById('lines');
        this.highScoreElem = document.getElementById('high-score');
        this.comboElem = document.getElementById('combo-display');

        this.gameOverOverlay = document.getElementById('game-over-overlay');
        this.pauseOverlay = document.getElementById('pause-overlay');

        this.score = 0;
        this.level = 1;
        this.lines = 0;
        this.highScore = parseInt(localStorage.getItem('tetris_high_score') || '0', 10);
        this.highScoreElem.textContent = this.highScore;

        this.bag = [];
        this.nextPieces = [];
        this.currentPiece = null;
        this.holdPieceType = null;
        this.canHold = true;
        this.combo = -1;

        this.dropCounter = 0;
        this.dropInterval = 800; // ms
        this.lastTime = 0;

        this.isPaused = false;
        this.isGameOver = false;

        this.particles = [];
        this.shakeAmount = 0;

        this.initControls();
        this.resetGame();
        this.loop = this.loop.bind(this);
        requestAnimationFrame(this.loop);
    }

    fillBag() {
        const types = ['I', 'J', 'L', 'O', 'S', 'T', 'Z'];
        // Fisher-Yates shuffle
        for (let i = types.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [types[i], types[j]] = [types[j], types[i]];
        }
        this.bag.push(...types);
    }

    getNextType() {
        if (this.bag.length < 7) {
            this.fillBag();
        }
        return this.bag.shift();
    }

    resetGame() {
        this.board = Array.from({ length: ROWS }, () => Array(COLS).fill(0));
        this.bag = [];
        this.nextPieces = [];
        this.fillBag();
        while (this.nextPieces.length < 3) {
            this.nextPieces.push(this.getNextType());
        }

        this.score = 0;
        this.level = 1;
        this.lines = 0;
        this.combo = -1;
        this.holdPieceType = null;
        this.canHold = true;
        this.isGameOver = false;
        this.isPaused = false;
        this.dropInterval = 800;
        this.particles = [];

        this.updateStats();
        this.gameOverOverlay.classList.remove('active');
        this.pauseOverlay.classList.remove('active');

        this.spawnPiece();
    }

    spawnPiece() {
        const type = this.nextPieces.shift();
        this.nextPieces.push(this.getNextType());

        const def = TETROMINOES[type];
        const shape = def.shapes[0];
        const x = Math.floor((COLS - shape[0].length) / 2);
        const y = 0;

        this.currentPiece = {
            type,
            rotation: 0,
            x,
            y,
            shape
        };

        this.canHold = true;

        if (this.checkCollision(this.currentPiece.x, this.currentPiece.y, this.currentPiece.shape)) {
            this.triggerGameOver();
        }

        this.drawHold();
        this.drawNext();
    }

    checkCollision(offsetX, offsetY, shape) {
        for (let r = 0; r < shape.length; r++) {
            for (let c = 0; c < shape[r].length; c++) {
                if (shape[r][c]) {
                    const newX = offsetX + c;
                    const newY = offsetY + r;

                    if (newX < 0 || newX >= COLS || newY >= ROWS) {
                        return true;
                    }
                    if (newY >= 0 && this.board[newY][newX]) {
                        return true;
                    }
                }
            }
        }
        return false;
    }

    moveLeft() {
        if (!this.currentPiece || this.isPaused || this.isGameOver) return;
        if (!this.checkCollision(this.currentPiece.x - 1, this.currentPiece.y, this.currentPiece.shape)) {
            this.currentPiece.x--;
            window.soundController.playMove();
        }
    }

    moveRight() {
        if (!this.currentPiece || this.isPaused || this.isGameOver) return;
        if (!this.checkCollision(this.currentPiece.x + 1, this.currentPiece.y, this.currentPiece.shape)) {
            this.currentPiece.x++;
            window.soundController.playMove();
        }
    }

    softDrop() {
        if (!this.currentPiece || this.isPaused || this.isGameOver) return;
        if (!this.checkCollision(this.currentPiece.x, this.currentPiece.y + 1, this.currentPiece.shape)) {
            this.currentPiece.y++;
            this.score += 1;
            this.updateStats();
            this.dropCounter = 0;
            return true;
        } else {
            this.lockPiece();
            return false;
        }
    }

    hardDrop() {
        if (!this.currentPiece || this.isPaused || this.isGameOver) return;
        let dropDistance = 0;
        while (!this.checkCollision(this.currentPiece.x, this.currentPiece.y + 1, this.currentPiece.shape)) {
            this.currentPiece.y++;
            dropDistance++;
        }
        this.score += dropDistance * 2;
        this.updateStats();
        this.shakeAmount = 4;
        window.soundController.playHardDrop();
        this.lockPiece();
    }

    rotate(direction = 1) { // 1 = clockwise, -1 = counterclockwise
        if (!this.currentPiece || this.isPaused || this.isGameOver) return;
        if (this.currentPiece.type === 'O') return;

        const currentRot = this.currentPiece.rotation;
        const newRot = (currentRot + direction + 4) % 4;
        const newShape = TETROMINOES[this.currentPiece.type].shapes[newRot];

        const kickKey = `${currentRot}->${newRot}`;
        const kickTable = (this.currentPiece.type === 'I') ? I_KICKS[kickKey] : JLSTZ_KICKS[kickKey];

        for (const [kx, ky] of kickTable) {
            const targetX = this.currentPiece.x + kx;
            const targetY = this.currentPiece.y - ky; // standard kicks invert y

            if (!this.checkCollision(targetX, targetY, newShape)) {
                this.currentPiece.x = targetX;
                this.currentPiece.y = targetY;
                this.currentPiece.rotation = newRot;
                this.currentPiece.shape = newShape;
                window.soundController.playRotate();
                return;
            }
        }
    }

    hold() {
        if (!this.currentPiece || !this.canHold || this.isPaused || this.isGameOver) return;

        window.soundController.playHold();
        const currentType = this.currentPiece.type;

        if (!this.holdPieceType) {
            this.holdPieceType = currentType;
            this.spawnPiece();
        } else {
            const temp = this.holdPieceType;
            this.holdPieceType = currentType;
            const def = TETROMINOES[temp];
            this.currentPiece = {
                type: temp,
                rotation: 0,
                x: Math.floor((COLS - def.shapes[0][0].length) / 2),
                y: 0,
                shape: def.shapes[0]
            };
        }

        this.canHold = false;
        this.drawHold();
    }

    lockPiece() {
        const { x, y, shape, type } = this.currentPiece;
        for (let r = 0; r < shape.length; r++) {
            for (let c = 0; c < shape[r].length; c++) {
                if (shape[r][c]) {
                    const boardY = y + r;
                    const boardX = x + c;
                    if (boardY >= 0 && boardY < ROWS && boardX >= 0 && boardX < COLS) {
                        this.board[boardY][boardX] = type;
                    }
                }
            }
        }

        window.soundController.playLock();
        this.clearLines();
        this.spawnPiece();
    }

    clearLines() {
        let cleared = 0;
        const clearedRows = [];

        for (let r = ROWS - 1; r >= 0; r--) {
            if (this.board[r].every(cell => cell !== 0)) {
                cleared++;
                clearedRows.push(r);
                this.createLineClearParticles(r);
                this.board.splice(r, 1);
                this.board.unshift(Array(COLS).fill(0));
                r++; // Recheck same index after shifting
            }
        }

        if (cleared > 0) {
            this.combo++;
            let baseScore = 0;
            switch (cleared) {
                case 1: baseScore = 100; break;
                case 2: baseScore = 300; break;
                case 3: baseScore = 500; break;
                case 4: baseScore = 800; this.shakeAmount = 8; break;
            }

            const comboBonus = Math.max(0, this.combo * 50 * this.level);
            this.score += (baseScore * this.level) + comboBonus;
            this.lines += cleared;

            // Level progression every 10 lines
            const newLevel = Math.floor(this.lines / 10) + 1;
            if (newLevel > this.level) {
                this.level = newLevel;
                this.dropInterval = Math.max(100, 800 - (this.level - 1) * 70);
                window.soundController.playLevelUp();
            } else {
                window.soundController.playLineClear(cleared);
            }

            if (this.combo > 0) {
                this.showComboToast(`${this.combo} COMBO!`);
            }

            this.updateStats();
        } else {
            this.combo = -1;
        }
    }

    createLineClearParticles(row) {
        const y = row * BLOCK_SIZE + BLOCK_SIZE / 2;
        for (let c = 0; c < COLS; c++) {
            const x = c * BLOCK_SIZE + BLOCK_SIZE / 2;
            const color = this.board[row] ? TETROMINOES[this.board[row][c]]?.color || '#fff' : '#fff';
            for (let i = 0; i < 4; i++) {
                this.particles.push({
                    x,
                    y,
                    vx: (Math.random() - 0.5) * 6,
                    vy: (Math.random() - 0.5) * 6 - 2,
                    color,
                    size: Math.random() * 4 + 2,
                    alpha: 1,
                    life: 25
                });
            }
        }
    }

    showComboToast(text) {
        if (!this.comboElem) return;
        this.comboElem.textContent = text;
        this.comboElem.classList.remove('fade-out');
        void this.comboElem.offsetWidth; // trigger reflow
        this.comboElem.classList.add('fade-out');
    }

    updateStats() {
        this.scoreElem.textContent = this.score;
        this.levelElem.textContent = this.level;
        this.linesElem.textContent = this.lines;

        if (this.score > this.highScore) {
            this.highScore = this.score;
            this.highScoreElem.textContent = this.highScore;
            localStorage.setItem('tetris_high_score', this.highScore.toString());
        }
    }

    triggerGameOver() {
        this.isGameOver = true;
        window.soundController.playGameOver();
        document.getElementById('final-score').textContent = this.score;
        this.gameOverOverlay.classList.add('active');
    }

    togglePause() {
        if (this.isGameOver) return;
        this.isPaused = !this.isPaused;
        if (this.isPaused) {
            this.pauseOverlay.classList.add('active');
        } else {
            this.pauseOverlay.classList.remove('active');
        }
    }

    getGhostY() {
        if (!this.currentPiece) return 0;
        let ghostY = this.currentPiece.y;
        while (!this.checkCollision(this.currentPiece.x, ghostY + 1, this.currentPiece.shape)) {
            ghostY++;
        }
        return ghostY;
    }

    drawBlock(ctx, x, y, color, glow, isGhost = false) {
        const px = x * BLOCK_SIZE;
        const py = y * BLOCK_SIZE;

        if (isGhost) {
            ctx.save();
            ctx.strokeStyle = color;
            ctx.lineWidth = 1.5;
            ctx.strokeRect(px + 1, py + 1, BLOCK_SIZE - 2, BLOCK_SIZE - 2);
            ctx.fillStyle = glow ? glow.replace('0.6', '0.15') : 'rgba(255, 255, 255, 0.15)';
            ctx.fillRect(px + 2, py + 2, BLOCK_SIZE - 4, BLOCK_SIZE - 4);
            ctx.restore();
            return;
        }

        ctx.save();
        ctx.shadowColor = glow || color;
        ctx.shadowBlur = 8;
        ctx.fillStyle = color;
        ctx.fillRect(px + 1, py + 1, BLOCK_SIZE - 2, BLOCK_SIZE - 2);

        // Highlight bevel
        ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
        ctx.fillRect(px + 2, py + 2, BLOCK_SIZE - 4, 3);
        ctx.fillRect(px + 2, py + 2, 3, BLOCK_SIZE - 4);

        // Shadow bevel
        ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
        ctx.fillRect(px + 2, py + BLOCK_SIZE - 5, BLOCK_SIZE - 4, 3);
        ctx.fillRect(px + BLOCK_SIZE - 5, py + 2, 3, BLOCK_SIZE - 4);

        ctx.restore();
    }

    drawBoard() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        // Grid lines (subtle cyberpunk neon grid)
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
        this.ctx.lineWidth = 1;
        for (let r = 0; r <= ROWS; r++) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, r * BLOCK_SIZE);
            this.ctx.lineTo(COLS * BLOCK_SIZE, r * BLOCK_SIZE);
            this.ctx.stroke();
        }
        for (let c = 0; c <= COLS; c++) {
            this.ctx.beginPath();
            this.ctx.moveTo(c * BLOCK_SIZE, 0);
            this.ctx.lineTo(c * BLOCK_SIZE, ROWS * BLOCK_SIZE);
            this.ctx.stroke();
        }

        // Settled blocks
        for (let r = 0; r < ROWS; r++) {
            for (let c = 0; c < COLS; c++) {
                const cell = this.board[r][c];
                if (cell) {
                    const def = TETROMINOES[cell];
                    this.drawBlock(this.ctx, c, r, def.color, def.glow);
                }
            }
        }

        if (this.currentPiece && !this.isGameOver) {
            // Ghost piece
            const ghostY = this.getGhostY();
            const { shape, type, x, y } = this.currentPiece;
            const def = TETROMINOES[type];

            for (let r = 0; r < shape.length; r++) {
                for (let c = 0; c < shape[r].length; c++) {
                    if (shape[r][c]) {
                        this.drawBlock(this.ctx, x + c, ghostY + r, def.color, null, true);
                    }
                }
            }

            // Current active piece
            for (let r = 0; r < shape.length; r++) {
                for (let c = 0; c < shape[r].length; c++) {
                    if (shape[r][c]) {
                        this.drawBlock(this.ctx, x + c, y + r, def.color, def.glow);
                    }
                }
            }
        }

        // Render line clear particles
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.15; // gravity
            p.alpha -= 0.035;
            p.life--;

            if (p.alpha <= 0 || p.life <= 0) {
                this.particles.splice(i, 1);
                continue;
            }

            this.ctx.save();
            this.ctx.globalAlpha = Math.max(0, p.alpha);
            this.ctx.fillStyle = p.color;
            this.ctx.shadowColor = p.color;
            this.ctx.shadowBlur = 6;
            this.ctx.fillRect(p.x, p.y, p.size, p.size);
            this.ctx.restore();
        }
    }

    drawHold() {
        this.holdCtx.clearRect(0, 0, this.holdCanvas.width, this.holdCanvas.height);
        if (!this.holdPieceType) return;

        const def = TETROMINOES[this.holdPieceType];
        const shape = def.shapes[0];
        const bs = 22;
        const offsetX = (this.holdCanvas.width - shape[0].length * bs) / 2;
        const offsetY = (this.holdCanvas.height - shape.length * bs) / 2;

        for (let r = 0; r < shape.length; r++) {
            for (let c = 0; c < shape[r].length; c++) {
                if (shape[r][c]) {
                    const px = offsetX + c * bs;
                    const py = offsetY + r * bs;
                    this.holdCtx.save();
                    this.holdCtx.shadowColor = def.glow;
                    this.holdCtx.shadowBlur = 6;
                    this.holdCtx.fillStyle = this.canHold ? def.color : '#666';
                    this.holdCtx.fillRect(px + 1, py + 1, bs - 2, bs - 2);
                    this.holdCtx.restore();
                }
            }
        }
    }

    drawNext() {
        this.nextCtx.clearRect(0, 0, this.nextCanvas.width, this.nextCanvas.height);
        const bs = 20;

        this.nextPieces.forEach((type, idx) => {
            const def = TETROMINOES[type];
            const shape = def.shapes[0];
            const itemHeight = 70;
            const offsetX = (this.nextCanvas.width - shape[0].length * bs) / 2;
            const offsetY = idx * itemHeight + (itemHeight - shape.length * bs) / 2;

            for (let r = 0; r < shape.length; r++) {
                for (let c = 0; c < shape[r].length; c++) {
                    if (shape[r][c]) {
                        const px = offsetX + c * bs;
                        const py = offsetY + r * bs;
                        this.nextCtx.save();
                        this.nextCtx.shadowColor = def.glow;
                        this.nextCtx.shadowBlur = 5;
                        this.nextCtx.fillStyle = def.color;
                        this.nextCtx.fillRect(px + 1, py + 1, bs - 2, bs - 2);
                        this.nextCtx.restore();
                    }
                }
            }
        });
    }

    loop(time = 0) {
        const deltaTime = time - this.lastTime;
        this.lastTime = time;

        if (!this.isPaused && !this.isGameOver) {
            this.dropCounter += deltaTime;
            if (this.dropCounter > this.dropInterval) {
                this.softDrop();
                this.dropCounter = 0;
            }
        }

        // Apply screen shake if active
        if (this.shakeAmount > 0) {
            const sx = (Math.random() - 0.5) * this.shakeAmount;
            const sy = (Math.random() - 0.5) * this.shakeAmount;
            this.canvas.style.transform = `translate(${sx}px, ${sy}px)`;
            this.shakeAmount *= 0.85;
            if (this.shakeAmount < 0.2) {
                this.shakeAmount = 0;
                this.canvas.style.transform = 'translate(0, 0)';
            }
        }

        this.drawBoard();
        requestAnimationFrame(this.loop);
    }

    initControls() {
        // Keyboard controls
        window.addEventListener('keydown', (e) => {
            window.soundController.init(); // enable web audio on first interaction
            if (e.repeat && ['ArrowUp', 'KeyX', 'KeyZ', 'Space', 'KeyC', 'ShiftLeft'].includes(e.code)) {
                return;
            }

            switch (e.code) {
                case 'ArrowLeft':
                    e.preventDefault();
                    this.moveLeft();
                    break;
                case 'ArrowRight':
                    e.preventDefault();
                    this.moveRight();
                    break;
                case 'ArrowDown':
                    e.preventDefault();
                    this.softDrop();
                    break;
                case 'ArrowUp':
                case 'KeyX':
                    e.preventDefault();
                    this.rotate(1);
                    break;
                case 'KeyZ':
                    e.preventDefault();
                    this.rotate(-1);
                    break;
                case 'Space':
                    e.preventDefault();
                    this.hardDrop();
                    break;
                case 'KeyC':
                case 'ShiftLeft':
                case 'ShiftRight':
                    e.preventDefault();
                    this.hold();
                    break;
                case 'KeyP':
                case 'Escape':
                    e.preventDefault();
                    this.togglePause();
                    break;
                case 'KeyR':
                    if (this.isGameOver) {
                        this.resetGame();
                    }
                    break;
            }
        });

        // Touch & UI Buttons
        const bindButton = (id, action) => {
            const btn = document.getElementById(id);
            if (!btn) return;
            const handleAction = (e) => {
                e.preventDefault();
                window.soundController.init();
                action();
            };
            btn.addEventListener('touchstart', handleAction, { passive: false });
            btn.addEventListener('click', handleAction);
        };

        bindButton('btn-left', () => this.moveLeft());
        bindButton('btn-right', () => this.moveRight());
        bindButton('btn-down', () => this.softDrop());
        bindButton('btn-drop', () => this.hardDrop());
        bindButton('btn-rotate', () => this.rotate(1));
        bindButton('btn-hold', () => this.hold());
        bindButton('btn-pause', () => this.togglePause());

        document.getElementById('restart-btn').addEventListener('click', () => {
            this.resetGame();
        });

        document.getElementById('resume-btn').addEventListener('click', () => {
            this.togglePause();
        });

        // Sound & Music Toggles
        const soundBtn = document.getElementById('toggle-sound');
        soundBtn.addEventListener('click', () => {
            window.soundController.init();
            window.soundController.soundEnabled = !window.soundController.soundEnabled;
            soundBtn.textContent = window.soundController.soundEnabled ? '🔊 효과음: ON' : '🔈 효과음: OFF';
            soundBtn.classList.toggle('active', window.soundController.soundEnabled);
        });

        const musicBtn = document.getElementById('toggle-music');
        musicBtn.addEventListener('click', () => {
            const isPlaying = window.soundController.toggleMusic();
            musicBtn.textContent = isPlaying ? '🎵 BGM: ON' : '🎶 BGM: OFF';
            musicBtn.classList.toggle('active', isPlaying);
        });
    }
}

function startGame() {
    if (!window.game) {
        window.game = new TetrisGame();
    }
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', startGame);
} else {
    startGame();
}
