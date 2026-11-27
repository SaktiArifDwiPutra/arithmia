export default class LoseScene extends Phaser.Scene {
    constructor() {
        super('LoseScene');
    }

    init(data) {
        // Menerima data dari level mana pemain kalah, biar tombol "Coba Lagi" tau harus balik ke mana
        this.retryScene = data.retryScene || 'Level1';
    }

    create() {

        this.sound.play('lose')

        this.add.image(400, 300, 'bg_kalah');

        this.cameras.main.setBackgroundColor('#c0392b'); // Background merah biar dramatis
        this.add.text(400, 200, 'WAKTU HABIS!', { fontSize: '64px', fill: '#fff', fontStyle: 'bold' }).setOrigin(0.5);

        let retryBtn = this.add.text(400, 350, 'COBA LAGI', { fontSize: '28px', fill: '#fff', backgroundColor: '#f39c12', padding: { x: 20, y: 10 } }).setOrigin(0.5).setInteractive();
        retryBtn.on('pointerdown', () => this.scene.start(this.retryScene));

        let menuBtn = this.add.text(400, 450, 'MENU UTAMA', { fontSize: '28px', fill: '#fff', backgroundColor: '#2c3e50', padding: { x: 20, y: 10 } }).setOrigin(0.5).setInteractive();
        menuBtn.on('pointerdown', () => this.scene.start('MenuScene'));
    }
}