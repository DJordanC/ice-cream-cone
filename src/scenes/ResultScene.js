class ResultScene extends Phaser.Scene {
  constructor() { super('ResultScene'); }

  init(data) {
    this.win = data.win;
    this.levelIndex = data.levelIndex;
  }

  create() {
    // Fondo del juego
    if (this.textures.exists('bg')) {
      this.add.image(640, 360, 'bg').setDepth(-10);
    } else {
      this.cameras.main.setBackgroundColor('#ffe0ec');
    }

    // Capa oscura semitransparente para que resalte el texto
    this.add.rectangle(640, 360, 1280, 720, 0x000000, 0.4).setDepth(-5);

    if (this.win) {
      this.createWinScreen();
    } else {
      this.createLoseScreen();
    }

    this.cameras.main.fadeIn(400);
  }

  createWinScreen() {
    window.GameAudio.playNote(523.25, 'triangle', 0.2, 0.2);
    window.GameAudio.playNote(659.25, 'triangle', 0.2, 0.2, 0.15);
    window.GameAudio.playNote(783.99, 'triangle', 0.4, 0.2, 0.3);

    // 3 Estrellas Grandes
    const stars = [];
    for (let i = 0; i < 3; i++) {
      const star = this.add.text(640 + (i - 1) * 110, 180, '⭐', { fontSize: '80px' }).setOrigin(0.5).setScale(0);
      stars.push(star);
      this.tweens.add({
        targets: star,
        scale: 1,
        duration: 600,
        delay: 200 + i * 150,
        ease: 'Back.Out',
        onComplete: () => {
          window.GameAudio.SFX.pop();
        }
      });
      // Hacer que floten suavemente
      this.tweens.add({
        targets: star, y: 170, yoyo: true, repeat: -1, duration: 1500, ease: 'Sine.InOut', delay: 1000
      });
    }

    // Título "¡EXCELENTE!"
    const titleText = this.add.text(640, 300, '¡EXCELENTE!', {
      fontFamily: 'Arial Black', fontSize: '80px', color: '#ffd700', stroke: '#ff5c8a', strokeThickness: 12,
    }).setOrigin(0.5).setScale(0);
    this.tweens.add({ targets: titleText, scale: 1, duration: 500, delay: 800, ease: 'Back.Out' });

    // Subtítulo "NIVEL SUPERADO"
    const subText = this.add.text(640, 380, `NIVEL ${this.levelIndex + 1} SUPERADO`, {
      fontFamily: 'Arial Black', fontSize: '36px', color: '#ffffff', stroke: '#b46bff', strokeThickness: 8,
    }).setOrigin(0.5).setAlpha(0);
    this.tweens.add({ targets: subText, alpha: 1, duration: 500, delay: 1200 });

    // Confeti sin parar
    this.time.addEvent({
      delay: 100, loop: true, callback: () => {
        const confetti = this.add.rectangle(
          Phaser.Math.Between(100, 1180), -20, 
          Phaser.Math.Between(10, 20), Phaser.Math.Between(20, 30), 
          Phaser.Utils.Array.GetRandom([COLORS.fresa, COLORS.mantecado, COLORS.gold, COLORS.bgBottom, 0xb46bff])
        );
        this.tweens.add({
          targets: confetti, y: 750, angle: Phaser.Math.Between(-360, 360),
          duration: Phaser.Math.Between(2000, 4000), onComplete: () => confetti.destroy()
        });
      },
    });

    const isLast = this.levelIndex >= LEVELS.length - 1;
    if (isLast) {
      this.createButton(640, 500, '¡VOLVER AL MENÚ!', () => this.scene.start('MenuScene'), COLORS.success);
    } else {
      this.createButton(640, 500, 'SIGUIENTE NIVEL ▶', () => this.scene.start('GameScene', { levelIndex: this.levelIndex + 1 }), COLORS.success);
    }
    
    // Botón de menú secundario
    this.createButton(640, 620, 'MENÚ', () => this.scene.start('MenuScene'), 0x9ac7d6, 0.7);
  }

  createLoseScreen() {
    window.GameAudio.SFX.error();

    // Emoji bajado a y: 230 para que no se corte
    const emojiText = this.add.text(640, 230, '😢', { fontSize: '140px' }).setOrigin(0.5).setScale(0);
    this.tweens.add({ targets: emojiText, scale: 1, duration: 600, ease: 'Back.Out' });

    // Título
    const titleText = this.add.text(640, 370, '¡PERDISTE!', {
      fontFamily: 'Arial Black', fontSize: '64px', color: COLORS.danger, stroke: '#ffffff', strokeThickness: 12,
    }).setOrigin(0.5).setScale(0);
    this.tweens.add({ targets: titleText, scale: 1, duration: 500, delay: 200, ease: 'Back.Out' });

    // Botón Reintentar
    this.createButton(640, 500, 'REINTENTAR 🔄', () => this.scene.start('GameScene', { levelIndex: this.levelIndex }), COLORS.danger);
    
    // Botón de menú secundario
    this.createButton(640, 620, 'MENÚ', () => this.scene.start('MenuScene'), 0x9ac7d6, 0.7);
  }

  createButton(x, y, label, onClick, color, scale = 1) {
    const container = this.add.container(x, y);
    const bg = this.add.graphics();
    bg.fillStyle(0x000000, 0.3); bg.fillRoundedRect(-180 + 6, -45 + 8, 360, 90, 45);
    bg.fillStyle(color, 1); bg.fillRoundedRect(-180, -45, 360, 90, 45);
    bg.fillStyle(0xffffff, 0.25); bg.fillRoundedRect(-180, -45, 360, 45, 45);

    const text = this.add.text(0, 0, label, {
      fontFamily: 'Arial Black', fontSize: '32px', color: '#ffffff', stroke: '#00000055', strokeThickness: 5,
    }).setOrigin(0.5);

    container.add([bg, text]);
    container.setSize(360, 90).setInteractive({ useHandCursor: true });
    
    // Aplicar escala inicial si se pasa por parámetro (para el botón de menú más pequeño)
    container.setScale(scale);

    container.on('pointerover', () => this.tweens.add({ targets: container, scale: scale * 1.08, duration: 100 }));
    container.on('pointerout', () => this.tweens.add({ targets: container, scale: scale, duration: 100 }));
    container.on('pointerdown', () => {
      window.GameAudio.SFX.click();
      container.disableInteractive(); 
      onClick(); 
    });
  }
}