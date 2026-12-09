class PreloadScene extends Phaser.Scene {
  constructor() { super('PreloadScene'); }
  
  create() {
    this.makeParticleTexture();
    this.makeGradientBackground();
    this.makeIceCreamTextures();
    this.makeConeTexture();
    this.makeSparkleTexture();
    this.makeGlowTexture();
    this.makeStarTexture(); 

    SDK.loadingFinished();
    this.scene.start('MenuScene');
  }

  makeParticleTexture() {
    const g = this.make.graphics({ add: false });
    g.fillStyle(0xffffff, 1); g.fillCircle(8, 8, 8);
    g.generateTexture('particle', 16, 16); g.destroy();
  }

  makeStarTexture() {
    const g = this.make.graphics({ add: false });
    g.fillStyle(0xffffff, 1);
    g.fillTriangle(16, 0, 24, 16, 8, 16);
    g.fillTriangle(0, 12, 32, 12, 16, 28);
    g.fillTriangle(16, 32, 24, 16, 8, 16);
    g.fillTriangle(0, 12, 32, 12, 16, 0);
    g.generateTexture('star', 32, 32); 
    g.destroy();
  }

  makeSparkleTexture() {
    const g = this.make.graphics({ add: false });
    g.fillStyle(0xffffff, 1);
    g.fillTriangle(16, 0, 16, 32, 24, 16);
    g.fillTriangle(16, 0, 16, 32, 8, 16);
    g.fillTriangle(0, 16, 32, 16, 16, 24);
    g.fillTriangle(0, 16, 32, 16, 16, 8);
    g.generateTexture('sparkle', 32, 32); g.destroy();
  }

  makeGlowTexture() {
    const g = this.make.graphics({ add: false });
    for (let r = 60; r > 0; r -= 4) {
      g.fillStyle(0xffffff, 0.03);
      g.fillCircle(64, 64, r);
    }
    g.generateTexture('glow', 128, 128); g.destroy();
  }

  makeGradientBackground() {
    const w = 1280, h = 720;
    const g = this.make.graphics({ add: false });
    for (let y = 0; y < h; y++) {
      const t = y / h;
      let r, gr, b;
      if (t < 0.5) {
        const u = t / 0.5;
        r  = Phaser.Math.Linear(0xff, 0xff, u);
        gr = Phaser.Math.Linear(0xc7, 0xe0, u);
        b  = Phaser.Math.Linear(0xdd, 0xec, u);
      } else {
        const u = (t - 0.5) / 0.5;
        r  = Phaser.Math.Linear(0xff, 0xb8, u);
        gr = Phaser.Math.Linear(0xe0, 0xe0, u);
        b  = Phaser.Math.Linear(0xec, 0xe8, u);
      }
      const color = (r << 16) | (gr << 8) | b;
      g.fillStyle(color, 1);
      g.fillRect(0, y, w, 1);
    }
    g.generateTexture('bg', w, h); g.destroy();
  }

  makeConeTexture() {
    const g = this.make.graphics({ add: false });
    const w = 180, h = 240;
    g.fillStyle(COLORS.cono, 1);
    g.fillTriangle(w/2 - 70, 0, w/2 + 70, 0, w/2, h);
    g.lineStyle(4, COLORS.conoDark, 0.7);
    for (let i = 1; i < 6; i++) {
      const y = i * (h / 7);
      const halfW = 70 - (70 * (y / h));
      g.lineBetween(w/2 - halfW, y, w/2 + halfW, y);
    }
    g.lineStyle(4, COLORS.conoDark, 1);
    g.lineBetween(w/2 - 70, 0, w/2, h);
    g.lineBetween(w/2 + 70, 0, w/2, h);
    g.generateTexture('cone', w, h); g.destroy();
  }

  makeIceCreamTextures() {
    const make = (key, baseColor, lightColor) => {
      const size = 180;
      const g = this.make.graphics({ add: false });
      g.fillStyle(0x000000, 0.15);
      g.fillCircle(size/2, size/2 + 8, 82);
      g.fillStyle(baseColor, 1);
      g.fillCircle(size/2, size/2, 80);
      g.fillStyle(lightColor, 0.9);
      g.fillCircle(size/2 - 22, size/2 - 25, 34);
      g.fillStyle(0xffffff, 0.6);
      g.fillCircle(size/2 - 32, size/2 - 38, 10);
      g.generateTexture(key, size, size);
      g.destroy();
    };
    make('scoop_fresa',      COLORS.fresa,      COLORS.fresaLight);
    make('scoop_mantecado',  COLORS.mantecado,  COLORS.mantecadoLight);
    make('scoop_chocolate',  COLORS.chocolate,  COLORS.chocolateLight);
  }
}