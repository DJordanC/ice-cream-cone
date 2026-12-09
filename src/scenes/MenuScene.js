class MenuScene extends Phaser.Scene {
  constructor() { super('MenuScene'); }

  create() {
    this.musicIndex = 0;
    this.startBackgroundMusic();

    this.add.image(640, 360, 'bg').setDepth(-10);
    this.createClouds();
    this.createAmbientSparkles();
    this.createTitle();
    this.createFloatingIceCream(); 
    this.createPlayButton();
  }

  startBackgroundMusic() {
    // La misma melodía alegre del juego, pero sonando en el menú
    const melody = [
      261.63, 329.63, 392.00, 523.25,
      392.00, 523.25, 659.25, 523.25,
      349.23, 440.00, 523.25, 698.46,
      440.00, 523.25, 659.25, 523.25
    ];
    this.musicTimer = this.time.addEvent({
      delay: 250, loop: true,
      callback: () => {
        const note = melody[this.musicIndex % melody.length];
        const type = this.musicIndex % 2 === 0 ? 'triangle' : 'sine';
        window.GameAudio.playNote(note, type, 0.2, 0.04); 
        this.musicIndex++;
      }
    });
  }

  createClouds() {
    for (let i = 0; i < 5; i++) {
      const x = Phaser.Math.Between(0, 1280);
      const y = Phaser.Math.Between(80, 300);
      const cloud = this.add.container(x, y);
      const g = this.add.graphics();
      g.fillStyle(0xffffff, 0.55);
      g.fillCircle(0, 0, 40);
      g.fillCircle(35, 5, 30);
      g.fillCircle(-30, 8, 28);
      cloud.add(g);
      cloud.setAlpha(0.8);
      this.tweens.add({
        targets: cloud, x: x + 1280, duration: Phaser.Math.Between(30000, 60000), repeat: -1,
        onRepeat: () => { cloud.x = -100; },
      });
    }
  }

  createAmbientSparkles() {
    const emitter = this.add.particles(0, 0, 'sparkle', {
      x: { min: 0, max: 1280 }, y: { min: 0, max: 720 },
      lifespan: 3000, speedY: { min: -20, max: -60 },
      scale: { start: 0.4, end: 0 }, alpha: { start: 1, end: 0 },
      tint: COLORS.sparkle, frequency: 150, blendMode: 'ADD',
    });
    emitter.setDepth(0);
  }

  createTitle() {
    const title = this.add.text(640, 160, 'ICE CREAM', {
      fontFamily: 'Arial Black', fontSize: '96px', color: '#ff5c8a', stroke: '#ffffff', strokeThickness: 12,
    }).setOrigin(0.5);

    const title2 = this.add.text(640, 260, 'CONE 🍦', {
      fontFamily: 'Arial Black', fontSize: '96px', color: '#b46bff', stroke: '#ffffff', strokeThickness: 12,
    }).setOrigin(0.5);

    [title, title2].forEach((t, i) => {
      t.setScale(0);
      this.tweens.add({ targets: t, scale: 1, duration: 600, delay: 200 + i * 150, ease: 'Back.Out' });
      this.tweens.add({ targets: t, y: t.y - 8, yoyo: true, repeat: -1, duration: 1800, ease: 'Sine.InOut' });
    });
  }

  createFloatingIceCream() {
    const iceCreamGroup = this.add.container(640, 460);

    const coneG = this.add.graphics();
    coneG.fillStyle(0xd9a56a, 1); 
    coneG.fillTriangle(-40, 30, 40, 30, 0, 140);
    coneG.lineStyle(3, 0xa8743f, 1);
    coneG.lineBetween(-20, 50, 0, 140);
    coneG.lineBetween(20, 50, 0, 140);
    coneG.lineBetween(-30, 75, 30, 75);
    iceCreamGroup.add(coneG);

    const scoopG = this.add.graphics();
    scoopG.fillStyle(COLORS.fresa, 1); 
    scoopG.fillCircle(0, 0, 55);
    scoopG.fillStyle(COLORS.fresaLight, 0.9);
    scoopG.fillCircle(-15, -20, 22);
    scoopG.fillStyle(0xffffff, 0.6);
    scoopG.fillCircle(-25, -30, 8);
    iceCreamGroup.add(scoopG);

    this.tweens.add({
      targets: iceCreamGroup, y: 440, yoyo: true, repeat: -1, duration: 1500, ease: 'Sine.InOut'
    });
    this.tweens.add({
      targets: scoopG, angle: { from: -5, to: 5 }, yoyo: true, repeat: -1, duration: 2000, ease: 'Sine.InOut'
    });
  }

  createPlayButton() {
    const btnBg = this.add.rectangle(640, 600, 300, 90, 0x4dd48a).setInteractive({ useHandCursor: true });
    const btnText = this.add.text(640, 600, '¡JUGAR!', {
      fontFamily: 'Arial Black', fontSize: '42px', color: '#ffffff', stroke: '#2a6b47', strokeThickness: 6,
    }).setOrigin(0.5);

    btnBg.on('pointerover', () => {
      btnBg.setFillStyle(0x6bdfa2); btnBg.setScale(1.05); btnText.setScale(1.05);
    });
    btnBg.on('pointerout', () => {
      btnBg.setFillStyle(0x4dd48a); btnBg.setScale(1); btnText.setScale(1);
    });
    
    btnBg.on('pointerdown', () => {
      window.GameAudio.SFX.click();
      if (this.musicTimer) this.musicTimer.remove(); // Detenemos la música al salir del menú
      
      btnBg.setScale(0.95); btnText.setScale(0.95);
      this.time.delayedCall(100, () => {
        this.scene.start('GameScene', { levelIndex: 0 });
      });
    });
  }
}