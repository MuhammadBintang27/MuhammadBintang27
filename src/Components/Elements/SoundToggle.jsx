import { useSyncExternalStore } from 'react';
import { FiVolume2, FiVolumeX } from 'react-icons/fi';
import { isOn, setMuted, unlock, watchSound } from './sound';

const SoundToggle = ({ className }) => {
  const on = useSyncExternalStore(watchSound, isOn);
  const toggle = () => {
    setMuted(on);
    unlock();
  };
  return (
    <button type="button" data-sound-toggle="" onClick={toggle} aria-label={on ? 'Turn sound off' : 'Turn sound on'} className={className}>
      {on ? <FiVolume2 aria-hidden="true" /> : <FiVolumeX aria-hidden="true" />}
    </button>
  );
};

export default SoundToggle;
