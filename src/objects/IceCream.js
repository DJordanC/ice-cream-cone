class IceCream extends Phaser.GameObjects.Container {
  constructor(scene, x, y) {
    super(scene, x, y);
    scene.add.existing(this);

    this.flavor = null;
    this.toppings = [];
    this.syrups = [];
    this.scoops = [];
    this.toppingSprites = [];
    this.syrupSprites = [];

    this.shadow = scene.add.ellipse(0, 50, 160, 40, 0x000000, 0.2);
    this.add(this.shadow);

    // Cono
    this.coneBase = scene.add.graphics();
    this.coneBase.fillStyle(0xd9a56a, 1); 
    this.coneBase.fillTriangle(-40, -20, 40, -20, 0, 100);
    this.coneBase.lineStyle(3, 0xa8743f, 1);
    this.coneBase.lineBetween(-20, 0, 0, 100);
    this.coneBase.lineBetween(20, 0, 0, 100);
    this.coneBase.lineBetween(-30, 25, 30, 25);
    this.add(this.coneBase);

    this.dropGlow = scene.add.circle(0, -70, 65, 0xffffff, 0.4);
    this.dropGlow.setStrokeStyle(4, 0xffffff, 0.8);
    this.add(this.dropGlow);
    scene.tweens.add({ targets: this.dropGlow, scale: 1.2, alpha: 0.1, yoyo: true, repeat: -1, duration: 1000 });
  }

  addFlavor(flavorKey) {
    if (this.flavor) return;
    this.flavor = flavorKey;
    
    let color, lightColor;
    if (flavorKey === 'fresa') { color = COLORS.fresa; lightColor = COLORS.fresaLight; }
    else if (flavorKey === 'mantecado') { color = COLORS.mantecado; lightColor = COLORS.mantecadoLight; }
    else if (flavorKey === 'chocolate') { color = COLORS.chocolate; lightColor = COLORS.chocolateLight; }

    const scoopContainer = this.scene.add.container(0, -70);
    scoopContainer.setScale(0);

    const shadow = this.scene.add.circle(5, 5, 55, 0x000000, 0.15);
    const base = this.scene.add.circle(0, 0, 55, color);
    const highlight = this.scene.add.circle(-15, -20, 22, lightColor);
    const reflection = this.scene.add.circle(-25, -30, 8, 0xffffff, 0.6);
    
    scoopContainer.add([shadow, base, highlight, reflection]);
    
    // --- CEREZA PARA TODOS LOS SABORES ---
    const cherry = this.scene.add.circle(0, -55, 10, 0xff0000);
    const stem = this.scene.add.line(0, -55, 0, 0, 5, -15, 0x00ff00).setLineWidth(2);
    const cherryShine = this.scene.add.circle(-3, -58, 3, 0xffffff, 0.6); // Brillo de la cereza
    scoopContainer.add([cherry, stem, cherryShine]);

    this.add(scoopContainer);
    this.scoops.push(scoopContainer);

    this.scene.tweens.add({ targets: scoopContainer, scale: 1, duration: 400, ease: 'Bounce.Out' });
    this.scene.tweens.add({ targets: this.coneBase, scaleX: 1.1, scaleY: 1.1, yoyo: true, duration: 100 });
  }

  // CHISPAS
  addTopping(toppingKey) {
    if (!this.flavor) return;
    this.toppings.push(toppingKey);
    const count = 30; 
    
    for (let i = 0; i < count; i++) {
      const angle = Phaser.Math.DegToRad(Phaser.Math.Between(0, 360)); 
      const radius = Phaser.Math.Between(10, 50); 
      const x = Math.cos(angle) * radius;
      const y = -70 + Math.sin(angle) * radius;

      let dotColor = toppingKey === 'chispas_chocolate' ? COLORS.chispasChocolate : Phaser.Utils.Array.GetRandom(COLORS.chispasColores);
      const dot = this.scene.add.rectangle(x, y, 6, 4, dotColor);
      dot.setAngle(Phaser.Math.Between(0, 360));
      dot.setScale(0);
      this.add(dot);
      this.toppingSprites.push(dot);

      this.scene.tweens.add({ targets: dot, scale: 1, duration: 200, delay: i * 15, ease: 'Back.Out' });
    }
  }

  // SIROPE
  addSyrup(syrupKey) {
    if (!this.flavor) return;
    this.syrups.push(syrupKey);
    
    let color = syrupKey === 'sirope_chocolate' ? COLORS.siropeChocolate :
                syrupKey === 'sirope_fresa' ? COLORS.siropeFresa : COLORS.siropeCaramelo;

    const syrupG = this.scene.add.graphics();
    syrupG.fillStyle(color, 0.9);
    syrupG.lineStyle(12, color, 0.9);

    const baseY = -90;

    syrupG.lineBetween(-40, baseY, -20, baseY + 15);
    syrupG.lineBetween(-20, baseY + 15, 0, baseY - 5);
    syrupG.lineBetween(0, baseY - 5, 20, baseY + 15);
    syrupG.lineBetween(20, baseY + 15, 40, baseY);

    const drips = [
      { x: -40, y: baseY, r: 6, dy: 20 },
      { x: 0, y: baseY - 5, r: 7, dy: 25 },
      { x: 40, y: baseY, r: 6, dy: 15 },
      { x: -15, y: baseY + 10, r: 5, dy: 10 },
      { x: 20, y: baseY + 10, r: 5, dy: 12 }
    ];
    
    drips.forEach(d => {
      syrupG.fillCircle(d.x, d.y, d.r);
      syrupG.fillCircle(d.x, d.y + d.dy, d.r * 0.8);
    });

    syrupG.fillStyle(0xffffff, 0.4);
    syrupG.fillCircle(-25, baseY - 5, 3);
    syrupG.fillCircle(5, baseY - 10, 4);

    const level = this.syrups.length - 1;
    syrupG.y = -level * 15; 

    syrupG.setAlpha(0);
    this.add(syrupG);
    this.bringToTop(syrupG);
    this.syrupSprites.push(syrupG);

    this.scene.tweens.add({ targets: syrupG, alpha: 1, duration: 300, ease: 'Power2' });
  }

  playServeAnimation(isCorrect, targetX, targetY) {
    this.dropGlow.setVisible(false);

    if (isCorrect) {
      this.scene.tweens.add({
        targets: this, x: targetX, y: targetY, scale: 0.3, alpha: 0,
        duration: 500, ease: 'Power2', onComplete: () => this.reset()
      });
    } else {
      this.scene.tweens.add({
        targets: this, y: this.y + 100, angle: 90, alpha: 0,
        duration: 500, ease: 'Bounce.Out', onComplete: () => this.reset()
      });
    }
  }

  reset() {
    this.scoops.forEach((s) => s.destroy());
    this.toppingSprites.forEach((s) => s.destroy());
    this.syrupSprites.forEach((s) => s.destroy());
    this.scoops = [];
    this.toppingSprites = [];
    this.syrupSprites = [];
    this.flavor = null;
    this.toppings = [];
    this.syrups = [];
    
    this.setPosition(975, 460);
    this.setAngle(0);
    this.setScale(1);
    this.setAlpha(1);
    this.dropGlow.setVisible(true);
  }
}