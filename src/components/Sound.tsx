import { Volume2, VolumeX } from 'lucide-react';
import { useEffect, useRef } from 'react';

// A quiet four-chord loop, synthesized locally and only after a click.
const chords = [
  [146.83, 220, 277.18, 369.99],
  [110, 164.81, 246.94, 329.63],
  [123.47, 185, 220, 293.66],
  [98, 146.83, 220, 246.94],
];
const pattern = [0, 1, 2, 1, 3, 2, 1, 2];

export function Sound({ playing, onChange }: { playing: boolean; onChange: (playing: boolean) => void }) {
  const audio = useRef<AudioContext | null>(null);
  useEffect(() => {
    const context = audio.current;
    if (!playing || !context) return;
    let bar = 0;
    const schedule = () => {
      const chord = chords[bar++ % chords.length];
      const start = context.currentTime;
      pattern.forEach((note, index) => {
        const at = start + 0.45 * index;
        const oscillator = context.createOscillator();
        const gain = context.createGain();
        oscillator.frequency.value = chord[note];
        gain.gain.setValueAtTime(0, at);
        gain.gain.linearRampToValueAtTime(index === 0 ? 0.08 : 0.04, at + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0001, at + 2.5);
        oscillator.connect(gain).connect(context.destination);
        oscillator.start(at);
        oscillator.stop(at + 2.6);
      });
    };
    schedule();
    const timer = window.setInterval(schedule, 3600);
    return () => {
      window.clearInterval(timer);
      void context.close();
      audio.current = null;
    };
  }, [playing]);
  const label = playing ? 'Mute music' : 'Play ambient music';
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      onClick={() => {
        if (!playing) audio.current = new AudioContext();
        onChange(!playing);
      }}>
      {playing ? <Volume2 /> : <VolumeX />}
    </button>
  );
}
