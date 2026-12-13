import { useEffect, useRef } from 'react';
import meow from '../assets/meow.mp3';

export function Mug() {
  return (
    <svg className="mug" aria-hidden="true" viewBox="0 0 28 28" width="48" shapeRendering="crispEdges">
      <g fill="#ffddbd" className="steam">
        <path d="M8 3h2v2H9v2h1v2H8V7H7V5h1zM13 1h2v2h-1v2h1v3h-2V6h-1V3h1zM18 4h2v2h-1v3h-2V6h1z" />
      </g>
      <path fill="#b87866" d="M1 23h25v2h-3v1H4v-1H1zM20 12h5v1h2v6h-2v2h-6z" />
      <path fill="#ffeac7" d="M19 12h6v1h1v5h-2v2h-5z" />
      <path fill="#241c30" d="M21 14h3v4h-3z" />
      <path fill="#e89a71" d="M4 10h18v10h-2v2h-2v1H8v-1H6v-2H4z" />
      <path fill="#ffedce" d="M4 10h18v4H4zM4 14h15v5h-1v2H7v-1H5v-2H4zM1 23h24v1H1z" />
      <path fill="#834837" d="M6 11h14v2H6z" />
      <path fill="#ec756c" d="M9 15h2v1h1v-1h2v3h-1v1h-1v1h-1v-1h-1v-1H9z" />
    </svg>
  );
}

export type CatMood = 'sleeping' | 'surprised' | 'happy' | 'caffeinated';

export function Cat({ mood, soundOn, onPet }: { mood: CatMood; soundOn: boolean; onPet: () => void }) {
  const audio = useRef<HTMLAudioElement>(null);
  const awake = mood !== 'sleeping';
  useEffect(() => {
    if (!soundOn) return;
    const sound = new Audio(meow);
    audio.current = sound;
    return () => {
      sound.pause();
      audio.current = null;
    };
  }, [soundOn]);
  function pet() {
    onPet();
    if (!soundOn || !audio.current) return;
    audio.current.currentTime = 0;
    void audio.current.play().catch(() => {
      // The visual reaction still works if the browser blocks audio.
    });
  }
  return (
    <button type="button" className="cat" data-mood={mood} aria-label="Pet the cat" onClick={pet}>
      <svg aria-hidden="true" viewBox="0 0 62 42" shapeRendering="crispEdges">
        {mood === 'caffeinated' ? (
          <path fill="#ffce64" d="M18 1h6l-5 6h4l-10 9 3-7h-4z" />
        ) : mood === 'surprised' ? (
          <path fill="#ffe399" d="M15 2h4v6h-1v3h-2V8h-1zM16 13h2v2h-2z" />
        ) : awake ? (
          <path className="heart" fill="#ff839e" d="M15 5h4v2h2V5h4v2h2v4h-2v2h-2v2h-2v2h-2v-2h-2v-2h-2v-2h-2V7h2z" />
        ) : (
          <g fill="#b6abdc" className="sleep">
            <path d="M18 11h5v2h-2v1h-1v1h3v1h-5v-2h1v-1h2v-1h-3zM26 3h7v2h-1v1h-1v1h-1v1h-1v1h4v2h-7V9h1V8h1V7h1V6h1V5h-4z" />
          </g>
        )}
        <path fill="#090a1a" d="M3 37h55v2H3z" />
        <g className="cat-body">
          <path fill="#be6547" d="M23 37V24h4v-3h4v-2h5v-2h11v2h4v2h3v3h2v3h2v7h-2v2h-3v1z" />
          <path fill="#ffa662" d="M24 34V24h3v-3h4v-2h5v-2h11v2h4v2h3v3h2v4h1v4h-4v2z" />
          <path fill="#ffcc87" d="M29 24v-3h2v-2h5v-2h11v2h4v2H35v1h-3v2z" />
          <path fill="#db7043" d="M34 19h3v6h-2v-2h-1zM40 17h3v7h-2v-2h-1zM46 17h1v2h2v6h-2v-3h-1z" />
          <path fill="#d57546" d="M5 34v-9h2v-9h3v1h2v2h2v2h7v-2h3v-2h2v-1h2v9h2v8h-2v2h-2v2H9v-1H7v-2z" />
          <path fill="#ffb06a" d="M5 32v-7h2v-9h3v1h2v2h2v2h7v-2h3v-2h2v-1h2v9h1v7h-3v2H8v-2z" />
          <path fill="#ffcf8f" d="M7 24v-8h3v1h2v2h2v2h7v-2h3v-2h2v-1h2v2h-2v2h-2v2h-2v1H12v-2h-2v-2H9v5z" />
          <path fill="#e58465" d="M9 20h1v1h1v1h1v1H9zM24 22h1v-1h1v-1h1v4h-3z" />
          <path fill="#e17a43" d="M13 21h2v3h-2zM16 21h2v4h-2zM19 21h2v3h-2zM5 26h3v2H5zM26 26h3v2h-3z" />
          <path fill="#ffebc6" d="M7 32h5v-1h2v-2h5v2h2v1h6v2h-2v2H9v-2H7zM6 35h6v2H5v-1h1zM22 35h6v2h-7v-1h1z" />
          <path
            fill="#43243a"
            d={awake ? 'M10 26h3v4h-3zM21 26h3v4h-3z' : 'M9 28h1v1h3v-1h1v2H9zM20 28h1v1h3v-1h1v2h-5z'}
          />
          {mood === 'sleeping' && <path className="yawn" fill="#712f3c" d="M14 31h4v3h-4z" />}
          <path fill="#763942" d="M15 30h3v1h-1v1h-1v-1h-1z" />
          <path fill="#fa8875" d="M8 31h3v1H8zM23 31h3v1h-3z" />
          <path fill="#ffd094" d="M1 30h5v1H1zM2 33h4v1H2zM28 30h5v1h-5zM28 33h4v1h-4z" />
        </g>
        <path fill="#bb603f" d="M56 28h2v5h-2v2h-3v2H32v-5h2v-1h16v-2h6z" />
        <path fill="#ffb568" d="M56 27h2v4h-2v2h-3v2H33v-3h2v-1h15v-2h6z" />
        <path fill="#e78148" d="M41 31h3v4h-3zM47 31h3v4h-3zM52 29h3v4h-3z" />
        <path fill="#ffebc6" d="M31 33h2v-2h6v4h-1v2h-7z" />
      </svg>
    </button>
  );
}
