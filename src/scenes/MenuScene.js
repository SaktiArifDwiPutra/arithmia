export default class MenuScene extends Phaser.Scene {
    constructor() {
        super('MenuScene');
    }

    create() {
        
        this.add.image(400, 300, 'bg_menu');

        this.add.text(400, 150, 'Math Adventure', { 
            fontSize: '48px', fill: '#fff', fontStyle: 'bold', stroke: '#000', strokeThickness: 6 
        }).setOrigin(0.5);

        // Ambil progress dari LocalStorage
        let progress = localStorage.getItem('math_progress') || 1;

        let targetLevel = progress > 10 ? 10 : progress

        // Bikin tombol pake gambar (Panggil fungsi bantuan di bawah)
        this.createImageButton(400, 270, 'btn_lanjut', ``, () => {
            this.sound.play('klik')
            this.scene.start(`Level${targetLevel}`);
        });

        this.createImageButton(400, 350, 'btn_level', '', () => {
            this.sound.play('klik')
            this.showLevelSelectModal();
        });

        this.createImageButton(400, 430, 'btn_reset', '', () => {
            this.sound.play('klik')
            localStorage.setItem('math_progress', 1);
            alert('Data progress berhasil di-reset!'); 
            this.scene.restart(); 
        });

        this.createImageButton(400, 510, 'btn_credit', '', () => {
            this.sound.play('klik')
            this.scene.start('CreditScene');
        });
    }

    // --- FUNGSI BANTUAN BUAT TOMBOL GAMBAR ---
    createImageButton(x, y, imageKey, textContent, onClick) {
        // 1. Tambahkan gambar
        let btnImg = this.add.image(x, y, imageKey).setInteractive();
        
        // Atur skala kalau gambarnya kebesaran (opsional, sesuaikan asetmu)
        // btnImg.setScale(0.8); 

        // 2. Tambahkan teks di tengah gambar
        let btnText = this.add.text(x, y, textContent, { 
            fontSize: '24px', fill: '#fff', fontStyle: 'bold', stroke: '#000', strokeThickness: 4
        }).setOrigin(0.5);

        // 3. Efek Hover & Klik pake TINT (Filter warna)
        btnImg.on('pointerover', () => btnImg.setTint(0xcccccc)); // Agak gelap dikit pas di-hover
        btnImg.on('pointerout', () => btnImg.clearTint());        // Balik normal
        btnImg.on('pointerdown', () => {
            btnImg.setTint(0xaaaaaa); // Makin gelap pas diklik
            onClick(); // Jalankan perintahnya
        });
        btnImg.on('pointerup', () => btnImg.clearTint());

        // Kembalikan sebagai grup/container kalau butuh dimanipulasi barengan
        return { img: btnImg, txt: btnText };
    }

    // --- MODAL PILIH LEVEL PAKE ASET ---
    showLevelSelectModal() {
        
        let modalContainer = this.add.container(0, 0);

        // Overlay hitam
        let overlay = this.add.rectangle(400, 300, 800, 600, 0x000000, 0.7).setInteractive();
        
        let modalBgImage = this.add.image(400, 300, 'bg_level');

        let title = this.add.text(400, 120, 'PILIH LEVEL', { 
            fontSize: '32px', fill: '#fff', fontStyle: 'bold', stroke: '#000', strokeThickness: 4 
        }).setOrigin(0.5);

        modalContainer.add([overlay, modalBgImage, title]);

        let unlockedLevel = parseInt(localStorage.getItem('math_progress')) || 1;
        let startX = 200; 
        let startY = 220;

        for (let i = 0; i < 10; i++) {
            let levelNum = i + 1;
            let x = startX + (i % 5) * 100;
            let y = startY + Math.floor(i / 5) * 100;

            let isUnlocked = levelNum <= unlockedLevel;
            
            // Tentukan gambar tombolnya berdasarkan status
            let imageKey = isUnlocked ? 'btn_level_on' : 'btn_level_off';
            let btnImg = this.add.image(x, y, imageKey);
            // btnImg.setScale(0.5); // Sesuaikan kalau gambarnya kebesaran

            // Tambahkan Teks
            let textContent = isUnlocked ? levelNum.toString() : '🔒'; // Kosongin teks kalau pake gambar gembok
            let btnText = this.add.text(x, y, textContent, { 
                fontSize: '28px', fill: '#fff', fontStyle: 'bold', stroke: '#000', strokeThickness: 4
            }).setOrigin(0.5);

            if (isUnlocked) {
                btnImg.setInteractive();
                btnImg.on('pointerdown', () => this.scene.start(`Level${levelNum}`));
                btnImg.on('pointerover', () => btnImg.setTint(0xcccccc));
                btnImg.on('pointerout', () => btnImg.clearTint());
            }

            modalContainer.add([btnImg, btnText]);
        }

        // Tombol Tutup (Bisa pakai create image button yang udah kita buat di atas)
        let closeBtnImg = this.add.image(400, 460, 'btn_close').setInteractive();
        let closeBtnText = this.add.text(400, 460, 'TUTUP', { 
            fontSize: '20px', fill: '#fff', fontStyle: 'bold', stroke: '#000', strokeThickness: 4 
        }).setOrigin(0.5);

        closeBtnImg.on('pointerdown', () => modalContainer.destroy());
        closeBtnImg.on('pointerover', () => closeBtnImg.setTint(0xcccccc));
        closeBtnImg.on('pointerout', () => closeBtnImg.clearTint());

        modalContainer.add([closeBtnImg, closeBtnText]);
    }
}