/**
 * SDKAdapter - Capa de abstracción unificada para Poki y CrazyGames.
 * Uso: await SDK.init(); SDK.gameplayStart(); await SDK.commercialBreak();
 */
const SDK = {
  platform: null,   // 'poki' | 'crazygames' | null
  ready: false,

  async init() {
    // --- Poki ---
    if (typeof PokiSDK !== 'undefined') {
      this.platform = 'poki';
      try {
        await PokiSDK.init();
        console.log('[SDK] Poki inicializado');
      } catch (e) {
        console.warn('[SDK] Poki init falló, continuamos sin anuncios', e);
      }
      this.ready = true;
      return true;
    }

    // --- CrazyGames ---
    if (window.CrazyGames && window.CrazyGames.SDK) {
      this.platform = 'crazygames';
      try {
        window.CrazyGames.SDK.game.loadingStart();
        await window.CrazyGames.SDK.init();
        console.log('[SDK] CrazyGames inicializado');
      } catch (e) {
        console.warn('[SDK] CrazyGames init falló, continuamos sin anuncios', e);
      }
      this.ready = true;
      return true;
    }

    // --- Standalone (local o web propia) ---
    console.log('[SDK] Sin SDK detectado, modo standalone');
    this.ready = true;
    return true;
  },

  /** Llamar cuando TODOS los assets hayan cargado, antes de mostrar el menú. */
  loadingFinished() {
    if (this.platform === 'poki') PokiSDK.gameLoadingFinished();
    if (this.platform === 'crazygames') window.CrazyGames.SDK.game.loadingStop();
  },

  /** Llamar al empezar una partida o nivel. */
  gameplayStart() {
    if (this.platform === 'poki') PokiSDK.gameplayStart();
    if (this.platform === 'crazygames') window.CrazyGames.SDK.game.gameplayStart();
  },

  /** Llamar al pausar, terminar nivel, perder o abrir menú. */
  gameplayStop() {
    if (this.platform === 'poki') PokiSDK.gameplayStop();
    if (this.platform === 'crazygames') window.CrazyGames.SDK.game.gameplayStop();
  },

  /** Anuncio intersticial. Usar en pausas naturales (entre niveles). */
  async commercialBreak() {
    if (this.platform === 'poki') {
      try { await PokiSDK.commercialBreak(); } catch (e) { console.warn(e); }
    } else if (this.platform === 'crazygames') {
      return new Promise((resolve) => {
        window.CrazyGames.SDK.ad.requestAd('midgame', {
          adStarted: () => {},
          adFinished: () => resolve(true),
          adError: (err) => { console.warn(err); resolve(false); },
        });
      });
    }
  },

  /** Anuncio recompensado. Devuelve true si el jugador debe recibir la recompensa. */
  async rewardedBreak() {
    if (this.platform === 'poki') {
      try { return await PokiSDK.rewardedBreak(); } catch (e) { return false; }
    } else if (this.platform === 'crazygames') {
      return new Promise((resolve) => {
        window.CrazyGames.SDK.ad.requestAd('rewarded', {
          adStarted: () => {},
          adFinished: () => resolve(true),
          adError: (err) => { console.warn(err); resolve(false); },
        });
      });
    }
    // Standalone: simulamos recompensa para poder testear
    return true;
  },

  /** Silencia el audio del juego cuando empieza un anuncio. */
  muteGameAudio(mute) {
    // Lo implementaremos en GameScene: this.sound.mute = mute;
  },
};