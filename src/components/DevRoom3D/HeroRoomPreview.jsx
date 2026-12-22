'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import PortfolioIcon from '@/components/Icons/PortfolioIcons';
import { initDevRoomScene } from './buildDevRoomScene';
import { LIFE_THUMBS, PORTRAIT_THUMB, FAMILY_THUMB } from './lifePhotos';

export default function HeroRoomPreview({ isVi = true }) {
  const hostRef = useRef(null);
  const apiRef = useRef(null);
  const audioRef = useRef(null);
  const router = useRouter();
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.45);

  const toggleMusic = () => {
    if (!audioRef.current) {
      const audio = new Audio('/media/khongthesay.m4a');
      audio.loop = true;
      audio.volume = volume;
      audioRef.current = audio;
    }
    const audio = audioRef.current;
    if (audio.paused) {
      audio.volume = volume;
      audio
        .play()
        .then(() => {
          setIsPlaying(true);
          apiRef.current?.setMusicPlaying(true);
        })
        .catch(() => {});
    } else {
      audio.pause();
      setIsPlaying(false);
      apiRef.current?.setMusicPlaying(false);
    }
  };

  const handleVolumeChange = (e) => {
    const v = parseFloat(e.target.value);
    setVolume(v);
    if (audioRef.current) {
      audioRef.current.volume = v;
    }
  };

  useEffect(() => {
    if (!hostRef.current) return;
    const api = initDevRoomScene(hostRef.current, {
      embedded: true,
      lifePhotos: LIFE_THUMBS,
      portraitPhoto: PORTRAIT_THUMB,
      familyPhoto: FAMILY_THUMB,
      onSelectZone: (zone) => {
        if (zone === 'music') {
          toggleMusic();
          return;
        }
        router.push('/room');
      },
    });
    apiRef.current = api;
    return () => {
      api.dispose();
      apiRef.current = null;
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, [router]);

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        width: '100%',
        gap: 6,
      }}
    >
      {/* Frameless 3D canvas */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: 'clamp(255px, 37vh, 460px)',
        }}
      >
        <div
          ref={hostRef}
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', touchAction: 'pan-y' }}
        />
      </div>

      {/* Clean single-row controls positioned cleanly BELOW the 3D room (zero overlap!) */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
          whiteSpace: 'nowrap',
        }}
      >
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            padding: '6px 13px',
            borderRadius: '999px',
            background: isPlaying ? 'rgba(16, 185, 129, 0.18)' : 'rgba(15, 18, 28, 0.72)',
            border: isPlaying ? '1px solid rgba(52, 211, 153, 0.45)' : '1px solid rgba(255, 255, 255, 0.14)',
            color: isPlaying ? '#6ee7b7' : '#e2e8f0',
            backdropFilter: 'blur(12px)',
          }}
        >
          <button
            type="button"
            onClick={toggleMusic}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              color: 'inherit',
              fontSize: '0.74rem',
              fontWeight: 600,
            }}
          >
            <PortfolioIcon name={isPlaying ? 'volume' : 'disc'} size={14} />
            <span>{isPlaying ? 'Không Thể Say' : isVi ? 'Bật nhạc' : 'Play Music'}</span>
          </button>
          {isPlaying && (
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={volume}
              onChange={handleVolumeChange}
              aria-label={isVi ? 'Âm lượng' : 'Volume'}
              title={`${Math.round(volume * 100)}%`}
              style={{ width: 60, height: 4, accentColor: '#34d399', cursor: 'pointer' }}
            />
          )}
        </div>

        <Link
          href="/room"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '7px 14px',
            borderRadius: '999px',
            background: 'rgba(255, 255, 255, 0.92)',
            color: '#07080d',
            fontSize: '0.74rem',
            fontWeight: 700,
          }}
        >
          <PortfolioIcon name="expand" size={13} />
          <span>{isVi ? 'Toàn màn hình' : 'Fullscreen'}</span>
        </Link>
      </div>
    </div>
  );
}
