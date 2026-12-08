import { PACKET_HISTORY_SIZE, waitForPaint } from './player';
import recordDiff from './recordDiff';
import { createStore } from './store';

/**
 * Plays a demo and shares with the components its current tick and the content of that tick.
 */
class DemoPlayer {
  /** @private */
  _diff;

  /** @private */
  _fileHeader = null;

  /** @private */
  _history = [ ];

  /** @private */
  _onError;

  /** @private */
  _player;

  /** @private */
  _stateStore = createStore({ contentVersion: 0, diff: null, history: [ ], playing: false, rate: 1, seeking: false });

  /** @private */
  _ticks = { first: -1, interval: undefined, last: -1 };

  /** @private */
  _tickStore = createStore(-1);

  constructor(library, hasUserCommands, onError) {
    const { DemoPacketType, InterceptorStage, ParserConfiguration, Player } = library;

    this._onError = onError;
    this._player = new Player(new ParserConfiguration({ breakInterval: 100 }));
    this._diff = recordDiff(this._player, library, hasUserCommands);

    this._player.registerPostInterceptor(InterceptorStage.DEMO_PACKET, (demoPacket) => {
      if (demoPacket.type === DemoPacketType.DEM_FILE_HEADER) {
        this._fileHeader ??= demoPacket.data;
      }

      this._history.push(demoPacket);

      if (this._history.length > PACKET_HISTORY_SIZE) {
        this._history.shift();
      }
    });
  }

  get fileHeader() {
    return this._fileHeader;
  }

  get stateStore() {
    return this._stateStore;
  }

  get ticks() {
    return this._ticks;
  }

  get tickStore() {
    return this._tickStore;
  }

  dispose() {
    return this._player.dispose();
  }

  getDemo() {
    return this._player.getDemo();
  }

  async load(blob) {
    await this._player.load(blob.stream());

    this._ticks = { first: this._player.getFirstTick(), interval: this.getDemo().server?.tickInterval, last: this._player.getLastTick() };
    this.refresh();
  }

  nextTick() {
    if (!this._getIsIdle()) {
      return;
    }

    try {
      this._player.nextTick();
    } catch (error) {
      this._onError(`Next tick failed: ${error.message}`);
    }

    this.refresh();
  }

  pause() {
    this._player.pause();
    this._update({ playing: false });
    this.refresh();
  }

  play() {
    if (this._getIsIdle()) {
      this._startPlayback();
    }
  }

  async prevTick() {
    if (!this._getIsIdle() || this._getIsAtFirstTick()) {
      return;
    }

    this._update({ seeking: true });

    try {
      await this._runSeek(() => this._player.prevTick());
    } catch (error) {
      this._onError(`Previous tick failed: ${error.message}`);
    }

    this._update({ seeking: false });
    this.refresh();
  }

  /**
   * Shows the content of the current tick.
   */
  refresh() {
    const { contentVersion, seeking } = this._stateStore.getCurrent();

    if (seeking) {
      return;
    }

    this.refreshTick();
    this._update({ contentVersion: contentVersion + 1, diff: { ...this._diff }, history: [ ...this._history ] });
  }

  refreshTick() {
    this._tickStore.setCurrent(this._player.getCurrentTick());
  }

  async seek(tick) {
    const { playing, seeking } = this._stateStore.getCurrent();

    if (seeking) {
      return;
    }

    this._player.pause();
    this._tickStore.setCurrent(tick);
    this._update({ playing: false, seeking: true });

    try {
      await waitForPaint();
      await this._seekToRecordedTick(tick);

      if (playing) {
        this._startPlayback();
      }
    } catch (error) {
      this._onError(`Seek failed: ${error.message}`);
    }

    this._update({ seeking: false });
    this.refresh();
  }

  setRate(rate) {
    this._update({ rate });

    if (this._stateStore.getCurrent().playing) {
      this._player.pause();
      this._startPlayback();
    }
  }

  togglePlayback() {
    if (this._stateStore.getCurrent().playing) {
      this.pause();
    } else {
      this.play();
    }
  }

  /** @private */
  _advanceTo(tick) {
    let hasNext = true;

    while (hasNext && this._player.getCurrentTick() < tick) {
      hasNext = this._player.nextTick();
    }
  }

  /** @private */
  _getIsAtFirstTick() {
    return this._player.getCurrentTick() <= this._ticks.first;
  }

  /** @private */
  _getIsIdle() {
    const { playing, seeking } = this._stateStore.getCurrent();

    return !playing && !seeking;
  }

  /**
   * Runs a seek of the engine player, which replays packets. The history restarts only if the tick changes.
   *
   * @private
   */
  async _runSeek(seek) {
    const history = this._history;
    const tick = this._player.getCurrentTick();

    this._history = [ ];

    try {
      await seek();
    } finally {
      if (this._player.getCurrentTick() === tick) {
        this._history = history;
      }
    }
  }

  /**
   * Seeks to the tick, or to the next recorded one if the tick is empty.
   *
   * @private
   */
  async _seekToRecordedTick(tick) {
    await this._runSeek(() => this._player.seekToTick(tick));

    this._advanceTo(tick);
  }

  /**
   * Plays from the first match tick if the player is before it, without waiting through the empty part of a cut demo.
   *
   * @private
   */
  async _startPlayback() {
    this._update({ playing: true });

    try {
      this._advanceTo(1);
      await this._player.play(this._stateStore.getCurrent().rate);
    } catch (error) {
      if (error.name === 'PlaybackInterruptedError') {
        return;
      }

      this._onError(`Playback failed: ${error.message}`);
    }

    this._update({ playing: false });
    this.refresh();
  }

  /** @private */
  _update(changes) {
    this._stateStore.setCurrent({ ...this._stateStore.getCurrent(), ...changes });
  }
}

export default DemoPlayer;
