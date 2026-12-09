const config = {
  type: Phaser.AUTO,
  parent: 'game',
  backgroundColor: '#ffe6f0',
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: 1280,
    height: 720,           // relación 16:9 exigida por Poki
  },
  physics: {
    default: 'arcade',
    arcade: { debug: false },
  },
  scene: [BootScene, PreloadScene, MenuScene, GameScene, ResultScene],
};

const game = new Phaser.Game(config);