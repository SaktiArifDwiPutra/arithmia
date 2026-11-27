export default class WinScene extends Phaser.Scene {
    constructor() {
        super('WinScene');
    }

    create() {
        
        this.sound.play('win')


        this.add.image(400, 300, 'bg_menang');

        // Efek kembang api sederhana menggunakan partikel bawaan (opsional, biar meriah)
        let particles = this.add.particles(0, 0, 'flares', {
            x: 400,
            y: 300,
            speed: { min: -200, max: 200 },
            angle: { min: 0, max: 360 },
            scale: { start: 0.5, end: 0 },
            blendMode: 'ADD',
            lifespan: 2000,
            gravityY: 100
        });

        // Teks Kemenangan Utama
        this.add.text(400, 150, 'SELAMAT!', { 
            fontSize: '64px', 
            fill: '#f1c40f', // Warna emas
            fontStyle: 'bold',
            stroke: '#000',
            strokeThickness: 6
        }).setOrigin(0.5);

        // Teks Deskripsi
        this.add.text(400, 250, 'Kamu berhasil menyelesaikan\nsemua tantangan Matematika!', { 
            fontSize: '28px', 
            fill: '#fff',
            align: 'center'
        }).setOrigin(0.5);

        // Tombol Kembali ke Menu
        let menuBtn = this.add.text(400, 400, 'KEMBALI KE MENU', { 
            fontSize: '28px', 
            fill: '#fff',
            backgroundColor: '#27ae60', // Warna hijau
            padding: { x: 20, y: 10 }
        }).setOrigin(0.5).setInteractive();

        // Aksi ketika tombol diklik
        menuBtn.on('pointerdown', () => {
            this.scene.start('MenuScene'); // Balik lagi ke layar awal
        });

        // Efek hover tombol
        menuBtn.on('pointerover', () => menuBtn.setStyle({ backgroundColor: '#2ecc71' }));
        menuBtn.on('pointerout', () => menuBtn.setStyle({ backgroundColor: '#27ae60' }));
    }
}