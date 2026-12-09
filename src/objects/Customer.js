class Customer extends Phaser.GameObjects.Container {
  constructor(scene, order, patience) {
    super(scene, 0, 0);
    scene.add.existing(this);

    this.order = order;
    this.maxPatience = patience;
    this.patience = patience;
    this.pulsing = false;

    this.bubble = scene.add.graphics();
    this.bubble.fillStyle(0xffffff, 1);
    this.bubble.lineStyle(4, COLORS.fresa, 1);
    this.bubble.fillRoundedRect(-160, -140, 320, 90, 20);
    this.bubble.strokeRoundedRect(-160, -140, 320, 90, 20);
    this.bubble.fillTriangle(-15, -50, 15, -50, 0, -30);
    this.bubble.lineStyle(4, COLORS.fresa, 1);
    this.bubble.lineBetween(-15, -50, 0, -30);
    this.bubble.lineBetween(15, -50, 0, -30);

    this.orderContainer = scene.add.container(0, -95);
    this.drawOrder(scene);

    this.face = scene.add.text(0, 10, '😊', { fontSize: '85px' }).setOrigin(0.5);

    this.patienceBg = scene.add.graphics();
    this.patienceBg.fillStyle(0x000000, 0.25);
    this.patienceBg.fillRoundedRect(-70, 65, 140, 14, 7);

    this.patienceBar = scene.add.graphics();
    this.drawPatienceBar();

    this.add([this.bubble, this.orderContainer, this.face, this.patienceBg, this.patienceBar]);
  }

  playArrivalEffect() {
    const particles = this.scene.add.particles(this.x, this.y + 40, 'particle', {
      speed: { min: 50, max: 150 },
      angle: { min: 0, max: 360 },
      scale: { start: 1.5, end: 0 },
      lifespan: 600,
      quantity: 15,
      tint: [0xffffff, 0xdddddd],
      blendMode: 'ADD',
      emitting: false
    });
    particles.explode(15);
    this.scene.time.delayedCall(800, () => particles.destroy());
  }

  drawOrder(scene) {
    const emojiMap = { fresa: '🍓', mantecado: '🥛', chocolate: '🍫' };
    
    let items = [];
    items.push({ type: 'flavor', value: emojiMap[this.order.flavor] || '?' });
    
    if (this.order.toppings) {
      this.order.toppings.forEach(t => items.push({ type: 'topping', value: t }));
    }
    if (this.order.syrups) {
      this.order.syrups.forEach(s => items.push({ type: 'syrup', value: s }));
    }

    const spacing = 55; 
    const totalWidth = (items.length - 1) * spacing;
    const startX = -(totalWidth / 2);

    items.forEach((item, index) => {
      let x = startX + (index * spacing);
      
      if (index > 0) {
        const plus = scene.add.text(x - spacing / 2, 0, '+', { 
          fontFamily: 'Arial', fontSize: '24px', color: '#333', fontStyle: 'bold' 
        }).setOrigin(0.5);
        this.orderContainer.add(plus);
      }

      if (item.type === 'flavor') {
        const txt = scene.add.text(x, 0, item.value, { fontSize: '40px' }).setOrigin(0.5);
        this.orderContainer.add(txt);
      } 
      else if (item.type === 'topping') {
        const tContainer = scene.add.container(x, 0);
        const bg = scene.add.circle(0, 0, 16, 0xffffff).setStrokeStyle(3, 0x000000);
        const dots = scene.add.graphics();
        for (let d = 0; d < 8; d++) {
          const a = (d / 8) * Math.PI * 2;
          const dotColor = item.value === 'chispas_chocolate' ? COLORS.chispasChocolate : Phaser.Utils.Array.GetRandom(COLORS.chispasColores);
          dots.fillStyle(dotColor, 1);
          dots.fillCircle(Math.cos(a) * 7, Math.sin(a) * 7, 3);
        }
        tContainer.add([bg, dots]);
        this.orderContainer.add(tContainer);
      }
      else if (item.type === 'syrup') {
        const sContainer = scene.add.container(x, 0);
        let color = item.value === 'sirope_chocolate' ? COLORS.siropeChocolate :
                    item.value === 'sirope_fresa' ? COLORS.siropeFresa : COLORS.siropeCaramelo;
        
        const drop = scene.add.graphics();
        drop.fillStyle(color, 1);
        drop.fillCircle(0, 2, 14);
        drop.fillTriangle(-9, -5, 9, -5, 0, -18);
        drop.fillStyle(0xffffff, 0.5);
        drop.fillCircle(-4, -2, 3);
        
        sContainer.add(drop);
        this.orderContainer.add(sContainer);
      }
    });
  }

  drawPatienceBar() {
    const ratio = Math.max(0, this.patience / this.maxPatience);
    const w = 140 * ratio;
    let color = COLORS.success;
    if (ratio < 0.5) color = COLORS.warning;
    if (ratio < 0.25) color = COLORS.danger;

    this.patienceBar.clear();
    this.patienceBar.fillStyle(color, 1);
    this.patienceBar.fillRoundedRect(-70, 65, w, 14, 7);
  }

  updatePatience(delta) {
    this.patience -= delta / 1000;
    const ratio = Math.max(0, this.patience / this.maxPatience);
    this.drawPatienceBar();

    if (ratio > 0.6) this.face.setText('😊');
    else if (ratio > 0.3) this.face.setText('😐');
    else this.face.setText('😠');

    if (ratio < 0.25 && !this.pulsing) {
      this.pulsing = true;
      this.scene.tweens.add({ targets: this.face, scale: 1.2, yoyo: true, repeat: -1, duration: 300 });
    }
  }

  leaveHappy() {
    this.scene.tweens.killTweensOf(this.face);
    
    // EFECTO DE ESTRELLITAS
    const particles = this.scene.add.particles(this.x, this.y, 'star', {
      speed: { min: 200, max: 500 }, angle: { min: 0, max: 360 },
      scale: { start: 1.5, end: 0 }, lifespan: 1200, quantity: 40,
      tint: [0xffd700, 0xffaa00, 0xffffff], // Doradas
      blendMode: 'ADD', emitting: false,
    });
    particles.setDepth(100);
    particles.explode(40);
    this.scene.time.delayedCall(1200, () => particles.destroy());

    this.face.setText('😍');
    this.scene.tweens.add({ targets: this, y: this.y - 120, alpha: 0, scale: 1.4, duration: 800, ease: 'Back.In', onComplete: () => this.destroy() });
  }

  leaveAngry() {
    this.scene.tweens.killTweensOf(this.face);
    this.face.setText('😡');
    this.scene.cameras.main.shake(250, 0.012);
    const flash = this.scene.add.rectangle(640, 360, 1280, 720, 0xff0000, 0.25);
    flash.setDepth(200);
    this.scene.tweens.add({ targets: flash, alpha: 0, duration: 400, onComplete: () => flash.destroy() });
    this.scene.tweens.add({ targets: this, x: this.x + 400, alpha: 0, duration: 600, ease: 'Power2', onComplete: () => this.destroy() });
  }
}