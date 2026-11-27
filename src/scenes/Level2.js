export default class Level2 extends Phaser.Scene {
    constructor() {
        super('Level2');
    }

    init() {
        this.score = 0;
        this.targetScore = 5; 
        
        // --- BAGIAN INI YANG DIUBAH UNTUK TIAP LEVEL ---
        this.levelNumber = 2;      // Ini penanda level ke berapa (untuk save)
        this.multiplier = 2;       // Perkalian 1
        this.nextLevel = 'Level3'; // Lanjut ke mana
        this.timeLeft = 120;       // Waktu (120 detik = 2 menit. Untuk level 6-10 ubah jadi 180)
        // -----------------------------------------------
        
        this.isGameOver = false;
    }

    create() {

        this.add.image(400, 300, 'bg_game');
        
        this.bgm = this.sound.add('bgm'); 
        this.bgm.play({
            loop: true,   // Biar muter terus
            volume: 0.5   // Volume 50%
        });

        this.add.text(20, 20, `Level ${this.levelNumber}`, { fontSize: '24px', fill: '#fff' });
        this.scoreText = this.add.text(20, 60, `Skor: ${this.score}/${this.targetScore}`, { fontSize: '20px', fill: '#fff' });
        
        // Teks Waktu
        this.timerText = this.add.text(780, 20, `Waktu: ${this.timeLeft}s`, { fontSize: '24px', fill: '#fff', fontStyle: 'bold' }).setOrigin(1, 0);

        this.questionText = this.add.text(400, 200, '', { fontSize: '64px', fill: '#fff', fontStyle: 'bold' }).setOrigin(0.5);

        this.answerButtons = [];
        for (let i = 0; i < 3; i++) {
            let btn = this.add.text(200 + (i * 200), 400, '', {
                fontSize: '32px', fill: '#2c3e50', backgroundColor: '#ecf0f1', padding: { x: 30, y: 15 }, align: 'center'
            }).setOrigin(0.5).setInteractive();

            btn.on('pointerdown', () => this.checkAnswer(btn.text));
            this.answerButtons.push(btn);
        }

        // Jalankan Timer setiap 1 detik
        this.timerEvent = this.time.addEvent({
            delay: 1000,
            callback: this.updateTimer,
            callbackScope: this,
            loop: true
        });

        this.generateQuestion();
    }

    updateTimer() {
        if (this.isGameOver) return;

        this.timeLeft--;
        if (this.timeLeft <= 0) {
            this.timeLeft = 0;
            this.loseGame();
        }
        this.timerText.setText(`Waktu: ${this.timeLeft}s`);
    }

    generateQuestion() {
        let num2 = Phaser.Math.Between(1, 10);
        this.correctAnswer = this.multiplier * num2;
        this.questionText.setText(`${this.multiplier} x ${num2} = ?`);

        let answers = [this.correctAnswer];
        while (answers.length < 3) {
            let wrongAnswer = this.correctAnswer + Phaser.Math.Between(-5, 5);
            if (wrongAnswer > 0 && !answers.includes(wrongAnswer)) answers.push(wrongAnswer);
        }
        Phaser.Utils.Array.Shuffle(answers);
        for (let i = 0; i < 3; i++) { this.answerButtons[i].setText(answers[i].toString()); }
    }

    checkAnswer(selectedVal) {
        if (this.isGameOver) return;

        if (parseInt(selectedVal) === this.correctAnswer) {

            this.sound.play('bener');

            this.score++;
            this.scoreText.setText(`Skor: ${this.score}/${this.targetScore}`);
            
            if (this.score >= this.targetScore) {
                this.winGame(); 
            } else {
                this.generateQuestion();
            }
        } else {

            this.sound.play('salah');

            // SALAH: Kurangi 10 detik
            this.timeLeft -= 10;
            if (this.timeLeft <= 0) {
                this.timeLeft = 0;
                this.loseGame();
            } else {
                this.timerText.setText(`Waktu: ${this.timeLeft}s`);
                this.timerText.setFill('#e74c3c'); // Berubah merah bentar biar sadar salah
                this.time.delayedCall(500, () => this.timerText.setFill('#fff'));
                this.cameras.main.shake(200, 0.02);
            }
        }
    }

    loseGame() {
        this.isGameOver = true;
        this.timerEvent.remove(); // Stop timer
        this.bgm.stop();

        this.scene.start('LoseScene', { retryScene: this.scene.key }); // Kirim info scene ini ke LoseScene
    }

    winGame() {
        this.isGameOver = true;
        this.timerEvent.remove(); // Stop timer
        this.bgm.stop();

        // --- SIMPAN PROGRESS KE LOCAL STORAGE ---
        let currentProgress = parseInt(localStorage.getItem('math_progress')) || 1;
        if (this.levelNumber + 1 > currentProgress) {
            // Save level selanjutnya kalau progressnya lebih tinggi
            // Kalau level 10 (tamat), batas maxnya biarin aja misal 11
            localStorage.setItem('math_progress', this.levelNumber + 1);
        }

        this.showWinModal();
    }

    showWinModal() {
        // Matikan interaksi tombol jawaban
        this.answerButtons.forEach(btn => btn.disableInteractive());

        // Latar belakang hitam transparan
        this.add.rectangle(400, 300, 800, 600, 0x000000, 0.7);

        // Box Modal
        this.add.rectangle(400, 300, 400, 250, 0x34495e);
        this.add.text(400, 220, 'LEVEL SELESAI!', { fontSize: '32px', fill: '#2ecc71', fontStyle: 'bold' }).setOrigin(0.5);

        // Tombol Lanjut (Kalau Level 10 arahkan ke WinScene aja, ga usah next level)
        let nextText = this.levelNumber === 10 ? 'TAMAT (Lihat Hasil)' : 'LEVEL SELANJUTNYA';
        let nextBtn = this.add.text(400, 300, nextText, { fontSize: '20px', fill: '#fff', backgroundColor: '#f39c12', padding: { x: 10, y: 10 } }).setOrigin(0.5).setInteractive();
        nextBtn.on('pointerdown', () => this.scene.start(this.nextLevel));

        // Tombol Menu
        let menuBtn = this.add.text(400, 360, 'MENU UTAMA', { fontSize: '20px', fill: '#fff', backgroundColor: '#95a5a6', padding: { x: 10, y: 10 } }).setOrigin(0.5).setInteractive();
        menuBtn.on('pointerdown', () => this.scene.start('MenuScene'));
    }
}