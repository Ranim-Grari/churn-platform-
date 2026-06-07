'use client';

import { useState, useRef, useEffect } from 'react';
import { Volume2, VolumeX, Music } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// Free lo-fi audio — replace with your own URL
const AUDIO_URL = 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3';

export default function AudioPlayer() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [volume] = useState(0.25);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
      audioRef.current.loop = true;
    }
  }, [volume]);

  const togglePlay = () => {
    if (!audioRef.current) return;
    if (playing) {
      audioRef.current.pause();
    } else {
      audioRef.current.play().catch(() => {});
    }
    setPlaying(!playing);
  };

  const toggleMute = () => {
    if (!audioRef.current) return;
    audioRef.current.muted = !muted;
    setMuted(!muted);
  };

  return (
    <div className="flex items-center gap-2">
      <audio ref={audioRef} src={AUDIO_URL} preload="none" />
      
      {/* Animated bars */}
      <AnimatePresence>
        {playing && !muted && (
          <div className="flex items-end gap-0.5 h-4">
            {[0.4, 0.8, 0.5, 1, 0.6].map((h, i) => (
              <motion.div
                key={i}
                className="w-0.5 bg-primary-400 rounded-full"
                animate={{ scaleY: [h, 1, h * 0.6, 0.9, h] }}
                transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.12, ease: 'easeInOut' }}
                style={{ originY: 1, height: '100%' }}
              />
            ))}
          </div>
        )}
      </AnimatePresence>

      {/* Play button */}
      <motion.button
        onClick={togglePlay}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary-50 hover:bg-primary-100 
                   text-primary-600 text-xs font-medium transition-colors border border-primary-100"
        title={playing ? 'Pause music' : 'Play lo-fi music'}
      >
        <Music size={12} />
        <span className="hidden sm:inline">{playing ? 'lo-fi' : 'lo-fi'}</span>
      </motion.button>

      {/* Mute toggle */}
      <motion.button
        onClick={toggleMute}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors"
        title={muted ? 'Unmute' : 'Mute'}
      >
        {muted ? <VolumeX size={14} /> : <Volume2 size={14} />}
      </motion.button>
    </div>
  );
}
