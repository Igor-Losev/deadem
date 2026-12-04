import { useEffect } from 'react';

const KEY_OWNERS = 'input:not([type="range"]), textarea, .MuiModal-root, .MuiTab-root.Mui-focusVisible';
const MODIFIERS = [ 'altKey', 'ctrlKey', 'metaKey', 'shiftKey' ];

/**
 * Space plays and pauses, the arrows go through the ticks of a paused demo.
 * Text fields, popups and tabs that are focused with the keyboard keep their keys.
 */
export default function usePlaybackKeys(player, disabled) {
  useEffect(() => {
    const commands = {
      ArrowLeft: () => player.prevTick(),
      ArrowRight: () => player.nextTick(),
      Space: () => player.togglePlayback()
    };

    const handlePressed = (event) => {
      if (!(event.code in commands) || MODIFIERS.some((modifier) => event[modifier]) || event.target.closest(KEY_OWNERS) !== null) {
        return;
      }

      event.preventDefault();
      event.stopPropagation();

      const held = event.repeat && event.code === 'Space';

      if (!disabled && !held) {
        commands[event.code]();
      }
    };

    window.addEventListener('keydown', handlePressed, { capture: true });

    return () => window.removeEventListener('keydown', handlePressed, { capture: true });
  }, [ disabled, player ]);
}
