if (!window.GameAudio) {
  window.GameAudio = {
    ctx: null,
    musicTimer: null,
    musicIndex: 0,
    melody: [
      261.63, 329.63, 392.00, 523.25,
      392.00, 523.25, 659.25, 523.25,
      349.23, 440.00, 523.25, 698.46,
      440.00, 523.25, 659.25, 523.25
    ],

    init: function() {
      if (this.ctx) return;
      try {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (AudioContext) this.ctx = new AudioContext();
      } catch(e) {}
    },
    
    resume: function() {
      this.init();
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
    },

    playNote: function(freq, type, duration, vol = 0.1, delay = 0) {
      if (!this.ctx) return;
      if (this.ctx.state === 'suspended') this.ctx.resume();
      try {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, this.ctx.currentTime + delay);
        gain.gain.setValueAtTime(vol, this.ctx.currentTime + delay);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + delay + duration);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(this.ctx.currentTime + delay);
        osc.stop(this.ctx.currentTime + delay + duration);
      } catch(e) {}
    },

    startMusic: function() {
      if (this.musicTimer) return; // Si ya está sonando, no hacemos nada
      this.musicTimer = setInterval(() => {
        const note = this.melody[this.musicIndex % this.melody.length];
        const type = this.musicIndex % 2 === 0 ? 'triangle' : 'sine';
        this.playNote(note, type, 0.2, 0.04); 
        this.musicIndex++;
      }, 250);
    },

    stopMusic: function() {
      if (this.musicTimer) {
        clearInterval(this.musicTimer);
        this.musicTimer = null;
      }
    },

    SFX: {
      pop: function() { window.GameAudio.playNote(600, 'sine', 0.1, 0.2); },
      drop: function() { window.GameAudio.playNote(800, 'sine', 0.1, 0.2); },
      click: function() { window.GameAudio.playNote(400, 'square', 0.05, 0.1); },
      error: function() { window.GameAudio.playNote(150, 'sawtooth', 0.3, 0.2); },
      success: function() { 
        window.GameAudio.playNote(523.25, 'triangle', 0.1, 0.15); 
        window.GameAudio.playNote(659.25, 'triangle', 0.1, 0.15, 0.1); 
        window.GameAudio.playNote(783.99, 'triangle', 0.3, 0.15, 0.2); 
      },
      whoosh: function() { window.GameAudio.playNote(300, 'triangle', 0.2, 0.1); },
      cash: function() { 
        window.GameAudio.playNote(1500, 'sine', 0.4, 0.3); 
        window.GameAudio.playNote(200, 'triangle', 0.3, 0.2, 0.05); 
      }
    }
  };
}

class BootScene extends Phaser.Scene {
  constructor() { super('BootScene'); }
  
  async create() {
    await SDK.init();

    // TRUCO: Escuchar el primer clic o toque en CUALQUIER parte de la pantalla
    const startAudio = () => {
      window.GameAudio.resume();
      window.GameAudio.startMusic();
      
      // Remover el evento después del primer clic
      window.removeEventListener('pointerdown', startAudio);
      window.removeEventListener('keydown', startAudio);
    };

    window.addEventListener('pointerdown', startAudio);
    window.addEventListener('keydown', startAudio);

    this.scene.start('PreloadScene');
  }
}