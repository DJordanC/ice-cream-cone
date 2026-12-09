class GameScene extends Phaser.Scene {
  constructor() { super('GameScene'); }

  init(data) {
    this.levelIndex = data.levelIndex ?? 0;
    this.level = LEVELS[this.levelIndex] || LEVELS[0];
    this.served = 0;
    this.money = 0; 
    this.timeLeft = this.level.timeLimit;
    this.activeCustomers = [];
    this.spawnTimer = 0;
    this.gameOver = false;
    this.levelCompleted = false; 
    this.isServing = false;
    this.dragProxy = null; 
  }

  create() {
    if (typeof SDK !== 'undefined') SDK.gameplayStart();
    
    // Asegurar que la música sigue sonando al entrar al juego
    window.GameAudio.resume();
    window.GameAudio.startMusic();
    
    this.createBackground();
    this.createCustomerArea();
    this.createWorkstation();
    this.createTrashButton(); 
    this.createFlavorStation(); 
    this.createToppingStation(); 
    this.createSyrupStation(); 
    this.createServeButton();
    this.createHUD();

    this.setupDragAndDrop(); 

    this.spawnTimer = this.level.spawnInterval - 1000; 

    this.timeEvent = this.time.addEvent({
      delay: 1000, loop: true, callback: this.tickTimer, callbackScope: this,
    });

    this.cameras.main.fadeIn(400, 255, 199, 221);
  }

  createBackground() {
    if (this.textures.exists('bg')) this.add.image(640, 360, 'bg').setDepth(-10);
    else this.cameras.main.setBackgroundColor('#ffe0ec');

    const floor = this.add.graphics();
    floor.fillStyle(0xf8bbd0, 1); floor.fillRect(0, 350, 1280, 370);
    floor.fillStyle(0xf48fb1, 1);
    for (let i = 0; i < 20; i++) {
      for (let j = 0; j < 10; j++) {
        if ((i + j) % 2 === 0) floor.fillRect(i * 80, 350 + j * 40, 80, 40);
      }
    }
    floor.setDepth(-5);
  }

  createCustomerArea() {
    const counter = this.add.graphics();
    counter.fillStyle(0xffffff, 0.95); counter.fillRoundedRect(60, 20, 1160, 260, 40);
    counter.lineStyle(8, COLORS.fresa, 1); counter.strokeRoundedRect(60, 20, 1160, 260, 40);
    counter.fillStyle(0xffffff, 1); counter.fillRoundedRect(80, 35, 1120, 60, 20);
  }

  createWorkstation() {
    const table = this.add.graphics();
    table.fillStyle(0xd9a56a, 1); table.fillRoundedRect(750, 400, 450, 230, 20);
    table.lineStyle(6, 0xa8743f, 1); table.strokeRoundedRect(750, 400, 450, 230, 20);
    table.fillStyle(0xc28a4f, 1); table.fillRoundedRect(760, 410, 430, 210, 15);

    this.add.text(975, 595, 'ZONA DE PREPARACIÓN', { fontFamily: 'Arial Black', fontSize: '16px', color: '#5c3a1e' }).setOrigin(0.5);

    this.iceCream = new IceCream(this, 975, 460);
    this.coneX = 975; this.coneY = 460; this.dropRadius = 160; 
  }

  createTrashButton() {
    const btnX = 680, btnY = 640;
    const trashContainer = this.add.container(btnX, btnY);
    const bg = this.add.circle(0, 0, 40, 0xff5252).setStrokeStyle(5, 0xaa0000);
    const icon = this.add.text(0, 0, '🗑️', { fontSize: '40px' }).setOrigin(0.5);
    const label = this.add.text(0, 45, 'Borrar', { fontFamily: 'Arial Black', fontSize: '14px', color: '#ffffff', stroke: '#00000088', strokeThickness: 3 }).setOrigin(0.5);

    trashContainer.add([bg, icon, label]);
    trashContainer.setSize(80, 80).setInteractive({ useHandCursor: true });

    trashContainer.on('pointerover', () => this.tweens.add({ targets: trashContainer, scale: 1.1, duration: 100 }));
    trashContainer.on('pointerout', () => this.tweens.add({ targets: trashContainer, scale: 1, duration: 100 }));
    trashContainer.on('pointerdown', () => {
      if (this.isServing) return;
      window.GameAudio.SFX.click();
      this.tweens.add({ targets: trashContainer, scale: 0.9, yoyo: true, duration: 100 });
      if (this.iceCream.flavor) this.iceCream.reset();
    });
  }

  setupDragAndDrop() {
    this.input.on('dragstart', (pointer, gameObject) => {
      if (this.isServing) return;
      window.GameAudio.SFX.pop(); 
      gameObject.setAlpha(0.5);
      this.dragProxy = this.add.container(pointer.x, pointer.y).setDepth(1000);

      if (gameObject.ingredientType === 'flavor') {
        let color = gameObject.ingredientKey === 'fresa' ? COLORS.fresa : gameObject.ingredientKey === 'mantecado' ? COLORS.mantecado : COLORS.chocolate;
        const circle = this.add.circle(0, 0, 50, color).setStrokeStyle(4, 0xffffff);
        const emojiMap = { 'fresa': '🍓', 'mantecado': '🥛', 'chocolate': '🍫' };
        const txt = this.add.text(0, 0, emojiMap[gameObject.ingredientKey], { fontSize: '48px' }).setOrigin(0.5);
        this.dragProxy.add([circle, txt]);
      } else if (gameObject.ingredientType === 'topping') {
        const circle = this.add.circle(0, 0, 35, 0xffffff).setStrokeStyle(4, 0x000000);
        const emoji = gameObject.ingredientKey === 'chispas_chocolate' ? '🟤' : '🌈';
        const txt = this.add.text(0, 0, emoji, { fontSize: '30px' }).setOrigin(0.5);
        this.dragProxy.add([circle, txt]);
      } else if (gameObject.ingredientType === 'syrup') {
        let color = gameObject.ingredientKey === 'sirope_chocolate' ? COLORS.siropeChocolate : gameObject.ingredientKey === 'sirope_fresa' ? COLORS.siropeFresa : COLORS.siropeCaramelo;
        const drop = this.add.graphics();
        drop.fillStyle(color, 1); drop.fillCircle(0, 2, 35); drop.fillTriangle(-25, -15, 25, -15, 0, -45);
        drop.fillStyle(0xffffff, 0.4); drop.fillCircle(-10, -5, 8);
        this.dragProxy.add(drop);
      }
      this.dragProxy.ingredientData = gameObject;
    });

    this.input.on('drag', (pointer, gameObject, dragX, dragY) => {
      if (this.isServing || !this.dragProxy) return;
      this.dragProxy.x = pointer.x; this.dragProxy.y = pointer.y;
      let dist = Phaser.Math.Distance.Between(pointer.x, pointer.y, this.coneX, this.coneY);
      this.dragProxy.setScale(dist < this.dropRadius ? 1.2 : 1);
    });

    this.input.on('dragend', (pointer, gameObject) => {
      gameObject.setAlpha(1);
      if (this.dragProxy) {
        let dist = Phaser.Math.Distance.Between(pointer.x, pointer.y, this.coneX, this.coneY);
        if (dist < this.dropRadius && !this.isServing) {
          window.GameAudio.SFX.drop();
          if (gameObject.ingredientType === 'flavor') this.iceCream.addFlavor(gameObject.ingredientKey);
          else if (gameObject.ingredientType === 'topping') { if (this.iceCream.flavor) this.iceCream.addTopping(gameObject.ingredientKey); }
          else if (gameObject.ingredientType === 'syrup') { if (this.iceCream.flavor) this.iceCream.addSyrup(gameObject.ingredientKey); }
        }
        this.dragProxy.destroy(); this.dragProxy = null;
      }
    });
  }

  createFlavorStation() {
    const flavors = [
      { key: 'fresa', label: 'Fresa', emoji: '🍓', color: COLORS.fresa },
      { key: 'mantecado', label: 'Mantecado', emoji: '🥛', color: COLORS.mantecado },
      { key: 'chocolate', label: 'Chocolate', emoji: '🍫', color: COLORS.chocolate },
    ];
    flavors.forEach((f, i) => {
      if (!this.level.flavors.includes(f.key)) return;
      const startX = 180 + i * 200, startY = 490;
      const container = this.add.container(startX, startY);
      const bg = this.add.graphics();
      bg.fillStyle(0x000000, 0.2); bg.fillRoundedRect(-70, -45, 140, 120, 15);
      bg.fillStyle(0xffffff, 1); bg.fillRoundedRect(-70, -50, 140, 120, 15);
      bg.lineStyle(4, f.color, 1); bg.strokeRoundedRect(-70, -50, 140, 120, 15);
      bg.fillStyle(f.color, 1); bg.fillRoundedRect(-60, -40, 120, 70, 10);
      bg.fillStyle(0xffffff, 0.3); bg.fillRoundedRect(-60, -40, 120, 30, 10);
      const emoji = this.add.text(0, 0, f.emoji, { fontSize: '50px' }).setOrigin(0.5);
      const label = this.add.text(0, 40, f.label, { fontFamily: 'Arial Black', fontSize: '18px', color: '#ffffff', stroke: '#00000088', strokeThickness: 4 }).setOrigin(0.5);
      container.add([bg, emoji, label]);
      container.setSize(140, 120).setInteractive({ useHandCursor: true });
      this.input.setDraggable(container);
      container.ingredientType = 'flavor'; container.ingredientKey = f.key;
    });
  }

  createToppingStation() {
    const toppings = [
      { key: 'chispas_chocolate', label: 'Chispas', color: COLORS.chispasChocolate },
      { key: 'chispas_colores', label: 'Colores', color: 0xff5c8a },
    ];
    toppings.forEach((t, i) => {
      if (!this.level.toppings.includes(t.key)) return;
      const startX = 180 + i * 100, startY = 330;
      const container = this.add.container(startX, startY);
      const bg = this.add.graphics();
      bg.fillStyle(0x000000, 0.2); bg.fillCircle(0, 5, 40); 
      bg.fillStyle(0xffffff, 1); bg.fillCircle(0, 0, 40);
      bg.lineStyle(4, t.color, 1); bg.strokeCircle(0, 0, 40);
      const dots = this.add.graphics();
      for (let d = 0; d < 12; d++) {
        const a = (d / 12) * Math.PI * 2;
        dots.fillStyle(t.key === 'chispas_chocolate' ? t.color : Phaser.Utils.Array.GetRandom(COLORS.chispasColores), 1);
        dots.fillCircle(Math.cos(a) * 20, Math.sin(a) * 20, 5);
      }
      const label = this.add.text(0, 55, t.label, { fontFamily: 'Arial Black', fontSize: '14px', color: '#ffffff', stroke: '#00000088', strokeThickness: 4 }).setOrigin(0.5);
      container.add([bg, dots, label]);
      container.setSize(80, 80).setInteractive({ useHandCursor: true });
      this.input.setDraggable(container);
      container.ingredientType = 'topping'; container.ingredientKey = t.key;
    });
  }

  createSyrupStation() {
    const syrups = [
      { key: 'sirope_chocolate', label: 'Choc.', color: COLORS.siropeChocolate },
      { key: 'sirope_fresa', label: 'Fresa', color: COLORS.siropeFresa },
      { key: 'sirope_caramelo', label: 'Caram.', color: COLORS.siropeCaramelo },
    ];
    syrups.forEach((s, i) => {
      if (!this.level.syrups || !this.level.syrups.includes(s.key)) return;
      const startX = 400 + i * 100, startY = 330;
      const container = this.add.container(startX, startY);
      const bg = this.add.graphics();
      bg.fillStyle(0x000000, 0.2); bg.fillRoundedRect(-25, -30 + 5, 50, 70, 10);
      bg.fillStyle(0xffffff, 1); bg.fillRoundedRect(-25, -30, 50, 70, 10);
      bg.lineStyle(3, s.color, 1); bg.strokeRoundedRect(-25, -30, 50, 70, 10);
      bg.fillStyle(s.color, 1); bg.fillRoundedRect(-18, -10, 36, 43, 5);
      bg.fillStyle(0xffffff, 0.3); bg.fillRoundedRect(-18, -10, 36, 15, 5);
      bg.fillStyle(0x888888, 1); bg.fillRect(-10, -40, 20, 15);
      const label = this.add.text(0, 55, s.label, { fontFamily: 'Arial Black', fontSize: '14px', color: '#ffffff', stroke: '#00000088', strokeThickness: 4 }).setOrigin(0.5);
      container.add([bg, label]);
      container.setSize(60, 90).setInteractive({ useHandCursor: true });
      this.input.setDraggable(container);
      container.ingredientType = 'syrup'; container.ingredientKey = s.key;
    });
  }

  createServeButton() {
    const btn = this.add.container(975, 640);
    const bg = this.add.graphics();
    bg.fillStyle(0x000000, 0.4); bg.fillRoundedRect(-130 + 4, -30 + 6, 260, 60, 30); 
    bg.fillStyle(COLORS.success, 1); bg.fillRoundedRect(-130, -30, 260, 60, 30);
    bg.fillStyle(0x6bdfa2, 1); bg.fillRoundedRect(-130, -30, 260, 30, 30);
    const label = this.add.text(0, 0, '¡SERVIR!', { fontFamily: 'Arial Black', fontSize: '28px', color: '#ffffff', stroke: '#2a6b47', strokeThickness: 5 }).setOrigin(0.5);
    btn.add([bg, label]);
    btn.setSize(260, 60).setInteractive({ useHandCursor: true });
    btn.on('pointerover', () => { if (!this.isServing) this.tweens.add({ targets: btn, scale: 1.05, duration: 100 }); });
    btn.on('pointerout', () => this.tweens.add({ targets: btn, scale: 1, duration: 100 }));
    btn.on('pointerdown', () => {
      if (this.isServing) return;
      window.GameAudio.SFX.click(); btn.setScale(0.95);
      this.time.delayedCall(100, () => { btn.setScale(1); this.serveCurrentCustomer(); });
    });
  }

  createHUD() {
    const servedBg = this.add.graphics();
    servedBg.fillStyle(0x2d2d2d, 0.9); servedBg.fillRoundedRect(20, 20, 220, 50, 20);
    servedBg.lineStyle(4, 0xffffff, 0.3); servedBg.strokeRoundedRect(20, 20, 220, 50, 20);
    this.servedText = this.add.text(130, 45, `Servidos: 0 (Meta: ${this.level.minCustomers})`, { fontFamily: 'Arial Black', fontSize: '18px', color: '#ffffff' }).setOrigin(0.5);

    const moneyBg = this.add.graphics();
    moneyBg.fillStyle(0xffd700, 0.9); moneyBg.fillRoundedRect(20, 80, 160, 45, 20);
    moneyBg.lineStyle(4, 0xdaa520, 1); moneyBg.strokeRoundedRect(20, 80, 160, 45, 20);
    this.moneyText = this.add.text(100, 102, `$ 0`, { fontFamily: 'Arial Black', fontSize: '22px', color: '#5c3a1e' }).setOrigin(0.5);

    const timerBg = this.add.graphics();
    timerBg.fillStyle(0x2d2d2d, 0.9); timerBg.fillRoundedRect(1050, 20, 200, 60, 20);
    timerBg.lineStyle(4, 0xffffff, 0.3); timerBg.strokeRoundedRect(1050, 20, 200, 60, 20);
    this.timerText = this.add.text(1150, 50, this.formatTime(this.timeLeft), { fontFamily: 'Arial Black', fontSize: '32px', color: '#ffffff' }).setOrigin(0.5);
  }

  formatTime(s) {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${sec.toString().padStart(2, '0')}`;
  }

  tickTimer() {
    if (this.gameOver) return;
    this.timeLeft--;
    this.timerText.setText(this.formatTime(this.timeLeft));
    
    if (this.timeLeft <= 10) {
      this.timerText.setColor('#ff5252');
      this.tweens.add({ targets: this.timerText, scale: 1.2, yoyo: true, duration: 250 });
    }
    
    if (this.timeLeft <= 0) {
      if (this.served >= this.level.minCustomers) this.completeLevel();
      else this.failLevel();
    }
  }

  spawnCustomer() {
    const order = this.generateOrder();
    const customer = new Customer(this, order, this.level.patience);
    customer.y = -150; customer.setScale(0);
    this.activeCustomers.push(customer);
    this.rearrangeCustomers(); 
    window.GameAudio.SFX.whoosh();
    this.tweens.add({
      targets: customer, y: 190, scale: 1, duration: 800, ease: 'Bounce.Out',
      onComplete: () => customer.playArrivalEffect()
    });
  }

  rearrangeCustomers() {
    const total = this.activeCustomers.length;
    if (total === 0) return;
    let positions = [];
    if (total === 1) positions = [640];
    else if (total === 2) positions = [450, 830];
    else if (total === 3) positions = [380, 640, 900];
    else if (total >= 4) positions = [320, 520, 720, 920];
    
    this.activeCustomers.forEach((c, i) => {
      if (positions[i]) this.tweens.add({ targets: c, x: positions[i], duration: 300, ease: 'Power2' });
    });
  }

  generateOrder() {
    const flavor = Phaser.Utils.Array.GetRandom(this.level.flavors);
    const toppings = [];
    const syrups = [];
    
    if (this.level.toppings && this.level.toppings.length > 0 && this.level.syrups && this.level.syrups.length > 0) {
        if (Math.random() > 0.5) {
            let poolT = [...this.level.toppings]; Phaser.Utils.Array.Shuffle(poolT);
            toppings.push(poolT[0], poolT[1]);
            syrups.push(Phaser.Utils.Array.GetRandom(this.level.syrups));
        } else {
            toppings.push(Phaser.Utils.Array.GetRandom(this.level.toppings));
            let poolS = [...this.level.syrups]; Phaser.Utils.Array.Shuffle(poolS);
            syrups.push(poolS[0], poolS[1]);
        }
    } 
    else if (this.level.toppings && this.level.toppings.length > 0) {
        let poolT = [...this.level.toppings]; Phaser.Utils.Array.Shuffle(poolT);
        toppings.push(poolT[0], poolT[1]); 
    }
    else if (this.level.syrups && this.level.syrups.length > 0) {
        let poolS = [...this.level.syrups]; Phaser.Utils.Array.Shuffle(poolS);
        syrups.push(poolS[0], poolS[1]); 
    }
    return { flavor, toppings, syrups };
  }

  serveCurrentCustomer() {
    if (this.activeCustomers.length === 0 || !this.iceCream.flavor) return;

    this.isServing = true; 

    const customer = this.activeCustomers.reduce((a, b) => a.patience < b.patience ? a : b);
    const correct = this.checkOrder(customer.order);

    this.iceCream.playServeAnimation(correct, customer.x, customer.y);

    if (correct) {
      window.GameAudio.SFX.success();
      customer.leaveHappy();
      this.served++;
      
      this.servedText.setText(`Servidos: ${this.served} (Meta: ${this.level.minCustomers})`);
      this.money += 15;
      this.moneyText.setText(`$ ${this.money}`);
      
      this.showFloatingScore(customer.x, customer.y - 100);
      
      this.time.delayedCall(200, () => {
        window.GameAudio.SFX.cash();
        const coin = this.add.circle(customer.x, customer.y - 50, 20, 0xffd700).setStrokeStyle(3, 0xdaa520).setDepth(100);
        const dollarSign = this.add.text(customer.x, customer.y - 50, '$', { fontFamily: 'Arial Black', fontSize: '24px', color: '#daa520' }).setOrigin(0.5).setDepth(100);

        this.tweens.add({
          targets: [coin, dollarSign], x: 100, y: 102, scale: 0.5, duration: 600, ease: 'Power2',
          onComplete: () => { coin.destroy(); dollarSign.destroy(); }
        });
      });
      
      this.cameras.main.flash(200, 100, 255, 150);
    } else {
      window.GameAudio.SFX.error();
      customer.leaveAngry();
    }

    this.activeCustomers = this.activeCustomers.filter((c) => c !== customer);
    this.rearrangeCustomers();

    this.time.delayedCall(500, () => { this.isServing = false; });
  }

  checkOrder(order) {
    if (order.flavor !== this.iceCream.flavor) return false;
    if (order.toppings.length !== this.iceCream.toppings.length) return false;
    const sortedT_A = [...order.toppings].sort();
    const sortedT_B = [...this.iceCream.toppings].sort();
    if (!sortedT_A.every((t, i) => t === sortedT_B[i])) return false;

    const orderSyrups = order.syrups || [];
    if (orderSyrups.length !== this.iceCream.syrups.length) return false;
    const sortedS_A = [...orderSyrups].sort();
    const sortedS_B = [...this.iceCream.syrups].sort();
    return sortedS_A.every((t, i) => t === sortedS_B[i]);
  }

  showFloatingScore(x, y) {
    const text = this.add.text(x, y, '+1 🍦', { fontFamily: 'Arial Black', fontSize: '48px', color: '#4dd48a', stroke: '#ffffff', strokeThickness: 8 }).setOrigin(0.5).setDepth(100);
    this.tweens.add({ targets: text, y: y - 120, alpha: 0, scale: 1.5, duration: 900, ease: 'Power2', onComplete: () => text.destroy() });
  }

  update(time, delta) {
    if (this.gameOver) return;

    this.activeCustomers.forEach((c) => c.updatePatience(delta));
    this.activeCustomers = this.activeCustomers.filter((c) => {
      if (c.patience <= 0 && c.active !== false) {
        c.active = false;
        c.leaveAngry();
        return false;
      }
      return true;
    });

    this.spawnTimer += delta;
    if (this.spawnTimer >= this.level.spawnInterval) {
      this.spawnTimer = 0;
      if (this.activeCustomers.length < this.level.simultaneous) {
        this.spawnCustomer();
      }
    }
  }

  async completeLevel() {
    if (this.levelCompleted) return;
    this.levelCompleted = true;
    this.gameOver = true;
    
    window.GameAudio.stopMusic(); // Detener música al terminar el nivel
    if (typeof SDK !== 'undefined') SDK.gameplayStop();

    this.cameras.main.fadeOut(400, 255, 199, 221);
    this.cameras.main.once('camerafadeoutcomplete', async () => {
      if (typeof SDK !== 'undefined') await SDK.commercialBreak();
      this.scene.start('ResultScene', { win: true, levelIndex: this.levelIndex });
    });
  }

  failLevel() {
    if (this.levelCompleted) return;
    this.levelCompleted = true;
    this.gameOver = true;
    
    window.GameAudio.stopMusic(); // Detener música al fallar
    if (typeof SDK !== 'undefined') SDK.gameplayStop();
    
    this.cameras.main.shake(500, 0.02);
    this.cameras.main.fadeOut(600, 255, 82, 82);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      this.scene.start('ResultScene', { win: false, levelIndex: this.levelIndex });
    });
  }
}