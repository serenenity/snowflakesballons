'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Snowflake, 
  Circle, 
  Volume2, 
  Volume1, 
  VolumeX, 
  Play, 
  Square, 
  HelpCircle,
  Music,
  RotateCcw
} from 'lucide-react';
import { cn } from '@/lib/utils';

// --- Synthesis Audio Engine (Standard Web Audio API) ---
// This ensures 100% offline-safety, infinite looping and zero lag or CORS blocking because we synthesize
// beautiful, high-fidelity sound waves in real time.
class SynthesizerEngine {
  private ctx: AudioContext | null = null;
  private volume: number = 0.5; // 50% default
  private mainGainNode: GainNode | null = null;
  private timerId: NodeJS.Timeout | null = null;
  private activeTheme: 'snow' | 'balloon' | null = null;
  private step: number = 0;

  constructor() {}

  // Lazily initialize the Audio Context on first interactive click
  private init() {
    if (this.ctx) return;
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioContextClass) {
        this.ctx = new AudioContextClass();
        this.mainGainNode = this.ctx.createGain();
        this.mainGainNode.gain.setValueAtTime(this.volume, this.ctx.currentTime);
        this.mainGainNode.connect(this.ctx.destination);
      }
    } catch (e) {
      console.error('Failed to initialize Web Audio API Context', e);
    }
  }

  setVolume(newVolume: number) {
    this.volume = Math.max(0, Math.min(1, newVolume));
    if (this.mainGainNode && this.ctx) {
      this.mainGainNode.gain.setValueAtTime(this.volume, this.ctx.currentTime);
    }
  }

  // Brief bell sound to let the user test volume before play
  testPing() {
    this.init();
    if (!this.ctx || !this.mainGainNode) return;
    this.resumeCtx();
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, t); // A5 note
    
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(0.15, t + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.6);
    
    osc.connect(gain);
    gain.connect(this.mainGainNode);
    
    osc.start(t);
    osc.stop(t + 0.7);
  }

  private resumeCtx() {
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  playSnow() {
    this.init();
    this.stop();
    if (!this.ctx || !this.mainGainNode) return;
    this.resumeCtx();
    this.activeTheme = 'snow';
    this.step = 0;

    // A beautiful high-pitched frost crystal chime scale (C Major pentatonic high harmonics)
    const pitches = [523.25, 587.33, 659.25, 783.99, 880.00, 1046.50, 1174.66, 1318.51];
    
    const tick = () => {
      if (!this.ctx || !this.mainGainNode || this.activeTheme !== 'snow') return;
      const t = this.ctx.currentTime;
      
      const pitch = pitches[this.step % pitches.length];
      
      // Secondary note for a warm melodic counterpoint
      const harmonies = [1.25, 1.5, 2.0, 1.33];
      const ratio = harmonies[this.step % harmonies.length];
      
      // Primary Chime
      const osc1 = this.ctx.createOscillator();
      const osc1Gain = this.ctx.createGain();
      
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(pitch, t);
      
      osc1Gain.gain.setValueAtTime(0, t);
      osc1Gain.gain.linearRampToValueAtTime(0.18, t + 0.01);
      osc1Gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.2);
      
      osc1.connect(osc1Gain);
      osc1Gain.connect(this.mainGainNode);
      
      osc1.start(t);
      osc1.stop(t + 1.3);

      // Shimmering High-pitched overtone shadow (simulating reflecting ice crystals)
      const osc2 = this.ctx.createOscillator();
      const osc2Gain = this.ctx.createGain();
      
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(pitch * ratio, t);
      
      osc2Gain.gain.setValueAtTime(0, t);
      osc2Gain.gain.linearRampToValueAtTime(0.04, t + 0.03);
      osc2Gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.8);
      
      osc2.connect(osc2Gain);
      osc2Gain.connect(this.mainGainNode);
      
      osc2.start(t);
      osc2.stop(t + 0.9);

      this.step++;
    };

    tick();
    // Seamlessly plays every 320ms
    this.timerId = setInterval(tick, 320);
  }

  playBalloon() {
    this.init();
    this.stop();
    if (!this.ctx || !this.mainGainNode) return;
    this.resumeCtx();
    this.activeTheme = 'balloon';
    this.step = 0;

    // Playful, bouncy rhythmic warm scale
    const basePitches = [261.63, 293.66, 329.63, 349.23, 392.00, 440.00, 493.88, 523.25];

    const tick = () => {
      if (!this.ctx || !this.mainGainNode || this.activeTheme !== 'balloon') return;
      const t = this.ctx.currentTime;
      
      const pitch = basePitches[this.step % basePitches.length];
      
      // Warm rounded balloon glide oscillator
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const lowpass = this.ctx.createBiquadFilter();

      osc.type = 'triangle';
      
      // Balloon glide effect: Pitch slides upward from lower register to the target pitch
      osc.frequency.setValueAtTime(pitch * 0.7, t);
      osc.frequency.exponentialRampToValueAtTime(pitch, t + 0.15);

      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(0.25, t + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.6);

      // Lowpass sweeps for bouncy roundness
      lowpass.type = 'lowpass';
      lowpass.frequency.setValueAtTime(1200, t);
      lowpass.frequency.exponentialRampToValueAtTime(300, t + 0.4);

      osc.connect(lowpass);
      lowpass.connect(gain);
      gain.connect(this.mainGainNode);

      osc.start(t);
      osc.stop(t + 0.75);

      this.step++;
    };

    tick();
    // Rhythmic bounce loops every 380ms
    this.timerId = setInterval(tick, 380);
  }

  stop() {
    if (this.timerId) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
    this.activeTheme = null;
  }
}

// Interfaces to outline structure
interface SnowflakeParticle {
  id: string;
  x: number;          // Left position %
  size: number;       // Diameter in px
  duration: number;   // Fall duration in seconds
  drift: number;      // Max sway px
  spin: number;       // Rotation angle offset
  spinSpeed: number;  // Rotations speed multiplier
  opacity: number;
}

interface BalloonParticle {
  id: string;
  x: number;          // Left position %
  size: number;       // Base diameter in px
  duration: number;   // Float duration in seconds
  drift: number;      // Side-to-side sway px
  color: string;      // Curated HEX code
  opacity: number;
}

export default function Home() {
  const [activeTheme, setActiveTheme] = useState<'snow' | 'balloon' | null>(null);
  const [timerRemaining, setTimerRemaining] = useState<number>(0);
  const [volume, setVolume] = useState<number>(50); // percentage 0 - 100
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [snowflakes, setSnowflakes] = useState<SnowflakeParticle[]>([]);
  const [balloons, setBalloons] = useState<BalloonParticle[]>([]);
  const [totalSimulatedCount, setTotalSimulatedCount] = useState<number>(0);

  // Maintain synthesizer and loop trackers across re-renders
  const synthRef = useRef<SynthesizerEngine | null>(null);
  const countdownIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const spawnerIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Initialize synthesizer engine on client-side
  useEffect(() => {
    synthRef.current = new SynthesizerEngine();
    return () => {
      if (synthRef.current) {
        synthRef.current.stop();
      }
      clearAllTimers();
    };
  }, []);

  // Update hardware synthesis volume when state changes
  useEffect(() => {
    if (synthRef.current) {
      const volMultiplier = isMuted ? 0 : volume / 100;
      synthRef.current.setVolume(volMultiplier);
    }
  }, [volume, isMuted]);

  const clearAllTimers = () => {
    if (countdownIntervalRef.current) {
      clearInterval(countdownIntervalRef.current);
      countdownIntervalRef.current = null;
    }
    if (spawnerIntervalRef.current) {
      clearInterval(spawnerIntervalRef.current);
      spawnerIntervalRef.current = null;
    }
  };

  const handleTestPing = () => {
    if (synthRef.current) {
      synthRef.current.testPing();
    }
  };

  // Launch a 5-second beautiful snowflake experience
  const playSnowflakesSimulation = () => {
    clearAllTimers();
    if (synthRef.current) {
      synthRef.current.stop();
    }

    setBalloons([]); // Clear counterpart elements immediately to avoid overlap
    setSnowflakes([]);
    setActiveTheme('snow');
    setTimerRemaining(5.0);

    // Play synthesized frosty chime immediately & loop
    if (synthRef.current) {
      synthRef.current.playSnow();
    }

    // Spawn initial bunch of snowflakes immediately
    const spawnSnowflake = () => {
      const newFlake: SnowflakeParticle = {
        id: Math.random().toString(36).substr(2, 9),
        x: Math.random() * 92 + 4, // 4% to 96% offset
        size: Math.random() * 10 + 20, // 20px to 30px (Medium size range)
        duration: Math.random() * 1.5 + 3.0, // 3.0 to 4.5 seconds fall speed
        drift: Math.random() * 50 - 25, // -25px to 25px swaying margin
        spin: Math.random() * 360,
        spinSpeed: Math.random() * 1.5 + 0.5,
        opacity: Math.random() * 0.35 + 0.60, // Elegant clear/soft visibility
      };
      setSnowflakes(prev => [...prev.slice(-30), newFlake]); // limit active list to maintain fluid performance
      setTotalSimulatedCount(c => c + 1);
    };

    // Immediate spawn burst
    for (let i = 0; i < 4; i++) {
      spawnSnowflake();
    }

    // Continuous spawner every 220ms for the 5-second duration
    spawnerIntervalRef.current = setInterval(spawnSnowflake, 220);

    // Accurate 100ms interval Countdown Timer
    countdownIntervalRef.current = setInterval(() => {
      setTimerRemaining(prev => {
        if (prev <= 0.1) {
          // Timer finished! Complete spawning and clean up melody
          clearAllTimers();
          if (synthRef.current) {
            synthRef.current.stop();
          }
          setActiveTheme(null);
          // Let snowflakes complete natural descent elegantly instead of abrupt vanish
          setTimeout(() => {
            setSnowflakes([]);
          }, 3500);
          return 0;
        }
        return parseFloat((prev - 0.1).toFixed(1));
      });
    }, 100);
  };

  // Launch a 5-second festive balloon flight
  const playBalloonsSimulation = () => {
    clearAllTimers();
    if (synthRef.current) {
      synthRef.current.stop();
    }

    setSnowflakes([]); // Clear counterpart elements immediately to avoid overlap
    setBalloons([]);
    setActiveTheme('balloon');
    setTimerRemaining(5.0);

    // Play synthesized warm bouncy melodies immediately & loop
    if (synthRef.current) {
      synthRef.current.playBalloon();
    }

    const corporatePalette = [
      '#4B6B94', // Muted Corporate Blue
      '#C16C5A', // Terracotta Clay
      '#749D85', // Soft Minty Sage
      '#CBA44E', // Fine Muted Gold
      '#844D76', // Deep Wine Plum
      '#D2735A', // Warm Coral Orange
    ];

    const spawnBalloon = () => {
      const newBalloon: BalloonParticle = {
        id: Math.random().toString(36).substr(2, 9),
        x: Math.random() * 88 + 6, // 6% to 94% horizontal safety boundaries
        size: Math.random() * 8 + 36, // 36px to 44px (Medium-sized balloons)
        duration: Math.random() * 1.5 + 3.2, // 3.2 to 4.7 seconds rise speed
        drift: Math.random() * 40 - 20, // -20px to 20px gentle drift displacement
        color: corporatePalette[Math.floor(Math.random() * corporatePalette.length)],
        opacity: Math.random() * 0.15 + 0.82, // Beautiful reflective density
      };
      setBalloons(prev => [...prev.slice(-25), newBalloon]); // limit to prevent DOM bloat
      setTotalSimulatedCount(c => c + 1);
    };

    // Immediate spawn burst
    for (let i = 0; i < 3; i++) {
      spawnBalloon();
    }

    // Continuous spawner every 260ms for the 5-second duration
    spawnerIntervalRef.current = setInterval(spawnBalloon, 260);

    // Accurate 100ms interval Countdown Timer
    countdownIntervalRef.current = setInterval(() => {
      setTimerRemaining(prev => {
        if (prev <= 0.1) {
          // Timer finished! Complete spawning and clean up melody
          clearAllTimers();
          if (synthRef.current) {
            synthRef.current.stop();
          }
          setActiveTheme(null);
          // Let balloons complete their skyward floating course elegantly instead of sudden popping
          setTimeout(() => {
            setBalloons([]);
          }, 4000);
          return 0;
        }
        return parseFloat((prev - 0.1).toFixed(1));
      });
    }, 100);
  };

  const handleManualStop = () => {
    setActiveTheme(null);
    setTimerRemaining(0);
    clearAllTimers();
    if (synthRef.current) {
      synthRef.current.stop();
    }
    setSnowflakes([]);
    setBalloons([]);
  };

  return (
    <main className="max-w-6xl mx-auto px-4 py-12 md:py-20 flex flex-col justify-center min-h-screen">
      {/* Formal Header Block */}
      <header id="app-header" className="mb-10 text-center md:text-left flex flex-col md:flex-row md:items-end md:justify-between border-b border-neutral-200 pb-6">
        <div>
          <div className="flex items-center justify-center md:justify-start gap-2 mb-2">
            <span className="w-2.5 h-2.5 rounded-full bg-neutral-900 animate-pulse" />
            <span className="text-[11px] font-mono tracking-widest text-neutral-500 uppercase">Interactive System Evaluation</span>
          </div>
          <h1 className="text-3xl font-normal tracking-tight text-neutral-900 font-sans">
            Acoustic & Visio Simulation Studio
          </h1>
          <p className="text-sm text-neutral-500 mt-1.5 max-w-xl">
            A precise, formal dashboard comparing ambient snowflake descents with light balloon ascents paired with synchronized audio-modulation loops.
          </p>
        </div>

        <div className="mt-6 md:mt-0 flex gap-4 self-center md:self-end">
          <div className="bg-white border border-neutral-200 rounded-lg py-2 px-3 text-center min-w-[120px] shadow-xs">
            <div className="text-[10px] font-mono text-neutral-400 uppercase tracking-wider">Simulated Objects</div>
            <div className="text-xl font-medium text-neutral-800 font-mono mt-0.5">{totalSimulatedCount}</div>
          </div>
          <div className="bg-white border border-neutral-200 rounded-lg py-2 px-3 text-center min-w-[120px] shadow-xs">
            <div className="text-[10px] font-mono text-neutral-400 uppercase tracking-wider font-semibold">Playback Status</div>
            <div className={cn(
              "text-xs font-semibold uppercase mt-1 tracking-wider",
              activeTheme ? "text-emerald-600 animate-pulse" : "text-neutral-500"
            )}>
              {activeTheme ? `ACTIVE (${timerRemaining}s)` : "STANDBY"}
            </div>
          </div>
        </div>
      </header>

      {/* Main Core Layout Grid */}
      <section id="simulation-core" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        
        {/* Left Side Controls Panel (Swiss Design Aesthetic: solid borders, structured padding, very clean) */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          <div className="bg-white border border-neutral-200/90 rounded-2xl p-6 shadow-sm flex flex-col justify-between h-full min-h-[420px]">
            <div>
              <h2 className="text-sm font-semibold text-neutral-800 tracking-wider uppercase mb-5 pb-2 border-b border-neutral-100 flex items-center gap-1.5">
                <Music className="w-4 h-4 text-neutral-400" /> Control interface
              </h2>

              {/* Simulation Select Actions */}
              <div className="space-y-3.5 mb-6">
                <div className="text-xs text-neutral-400 uppercase tracking-wider font-medium mb-1.5">1. Select Visual Form</div>
                
                {/* Snowflakes Simulation Execution Button */}
                <button
                  id="btn-trigger-snowflakes"
                  onClick={playSnowflakesSimulation}
                  disabled={activeTheme === 'snow'}
                  className={cn(
                    "w-full py-3 px-4 rounded-xl font-medium text-sm transition-all duration-300 flex items-center justify-between group",
                    activeTheme === 'snow'
                      ? "bg-sky-50 text-sky-700 border border-sky-200 shadow-inner"
                      : "bg-white text-neutral-800 border border-neutral-200 hover:border-neutral-800 hover:shadow-xs active:bg-neutral-50"
                  )}
                >
                  <span className="flex items-center gap-2.5">
                    <Snowflake className={cn(
                      "w-4 h-4 transition-transform", 
                      activeTheme === 'snow' ? "rotate-45 text-sky-500" : "text-neutral-400 group-hover:rotate-12"
                    )} />
                    Snowflakes Simulation
                  </span>
                  <span className="text-[10px] font-mono py-0.5 px-2 bg-neutral-100 text-neutral-500 rounded group-hover:bg-neutral-200/80 transition-colors">
                    5 seconds
                  </span>
                </button>

                {/* Balloons Simulation Execution Button */}
                <button
                  id="btn-trigger-balloons"
                  onClick={playBalloonsSimulation}
                  disabled={activeTheme === 'balloon'}
                  className={cn(
                    "w-full py-3 px-4 rounded-xl font-medium text-sm transition-all duration-300 flex items-center justify-between group",
                    activeTheme === 'balloon'
                      ? "bg-rose-50/60 text-rose-700 border border-rose-200 shadow-inner"
                      : "bg-white text-neutral-800 border border-neutral-200 hover:border-neutral-800 hover:shadow-xs active:bg-neutral-50"
                  )}
                >
                  <span className="flex items-center gap-2.5">
                    <Circle className={cn(
                      "w-4 h-4 transition-transform fill-none", 
                      activeTheme === 'balloon' ? "scale-110 text-rose-500" : "text-neutral-400 group-hover:scale-105"
                    )} />
                    Balloons Simulation
                  </span>
                  <span className="text-[10px] font-mono py-0.5 px-2 bg-neutral-100 text-neutral-500 rounded group-hover:bg-neutral-200/80 transition-colors">
                    5 seconds
                  </span>
                </button>
              </div>

              {/* Elegant Real-Time Synthesizer Volume Slider Section */}
              <div className="space-y-3 mb-6">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-neutral-400 uppercase tracking-wider font-medium">2. Acoustic Gain Controls</span>
                  <span className="text-xs font-mono text-neutral-500 font-semibold">{isMuted ? 'MUTED' : `${volume}%`}</span>
                </div>

                <div className="bg-neutral-50 border border-neutral-150 rounded-xl p-4 space-y-4">
                  {/* Slider Control */}
                  <div className="flex items-center gap-3">
                    <button
                      id="btn-toggle-mute"
                      onClick={() => setIsMuted(!isMuted)}
                      className="text-neutral-500 hover:text-neutral-800 transition-colors p-1 bg-white rounded-md border border-neutral-200 shadow-xs active:bg-neutral-50"
                      title={isMuted ? "Unmute sound" : "Mute sound"}
                    >
                      {isMuted || volume === 0 ? (
                        <VolumeX className="w-4 h-4 text-rose-500" />
                      ) : volume < 40 ? (
                        <Volume1 className="w-4 h-4" />
                      ) : (
                        <Volume2 className="w-4 h-4 text-emerald-600" />
                      )}
                    </button>
                    <input
                      id="volume-slider"
                      type="range"
                      min="0"
                      max="100"
                      value={volume}
                      onChange={(e) => {
                        setVolume(Number(e.target.value));
                        if (isMuted) setIsMuted(false);
                      }}
                      className="w-full accent-neutral-900 cursor-pointer h-1.5 bg-neutral-200 rounded-lg appearance-none"
                    />
                  </div>

                  {/* Volume Test Utility Button */}
                  <div className="flex gap-2">
                    <button
                      id="btn-test-ping"
                      onClick={handleTestPing}
                      className="text-[11px] font-medium text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100 flex items-center justify-center gap-1.5 flex-1 py-1.5 px-2 border border-neutral-200/70 rounded-lg bg-white transition-colors"
                    >
                      <Music className="w-3.5 h-3.5 text-neutral-400" />
                      Test Synth Acoustic Ping
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Dynamic Status / Countdown Monitor */}
            <div className="space-y-4 pt-4 border-t border-neutral-100">
              <div className="flex items-center justify-between">
                <span className="text-xs text-neutral-400 uppercase tracking-wider font-medium">Session Progress</span>
                {activeTheme && (
                  <button
                    id="btn-stop-simulation"
                    onClick={handleManualStop}
                    className="text-xs font-semibold text-rose-600 hover:text-rose-800 flex items-center gap-1 bg-rose-50/50 hover:bg-rose-50 px-2 py-0.5 rounded border border-rose-200/40 transition-colors"
                  >
                    <Square className="w-3 h-3 fill-rose-600" /> Emergency Stop
                  </button>
                )}
              </div>

              {/* Progress Bar & Clock timer */}
              <div className="bg-neutral-50 border border-neutral-200/60 rounded-xl p-3.5 flex flex-col justify-center min-h-[90px]">
                {activeTheme ? (
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-neutral-500 font-mono">Loop Timer Duration</span>
                      <strong className="font-mono text-neutral-800 font-bold">{timerRemaining.toFixed(1)}s</strong>
                    </div>
                    {/* Linear Bar Indicator */}
                    <div className="w-full bg-neutral-200 h-2 rounded-full overflow-hidden">
                      <motion.div
                        className={cn(
                          "h-full rounded-full",
                          activeTheme === 'snow' ? 'bg-sky-500' : 'bg-rose-500'
                        )}
                        initial={{ width: '100%' }}
                        animate={{ width: `${(timerRemaining / 5) * 100}%` }}
                        transition={{ duration: 0.1, ease: 'linear' }}
                      />
                    </div>
                    <span className="text-[10px] text-neutral-400 italic block mt-1 text-center font-mono">
                      Synths looping seamlessly...
                    </span>
                  </div>
                ) : (
                  <div className="text-center text-xs text-neutral-400 flex flex-col items-center justify-center py-2">
                    <HelpCircle className="w-5 h-5 text-neutral-300 mb-1" />
                    <span>No active visualization session. Select a form above to activate loops.</span>
                  </div>
                )}
              </div>
            </div>

          </div>
        </div>

        {/* Right Side Rendering Window Container (Modern Canvas aesthetic) */}
        <div className="lg:col-span-8 flex flex-col">
          <div className="bg-white border border-neutral-200/90 rounded-2xl p-4 shadow-sm flex flex-col h-full">
            
            {/* Visual Screen Header Bar */}
            <div className="flex items-center justify-between px-3 pb-3 border-b border-neutral-100 mb-3 ml-1">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-neutral-300" />
                <span className="text-xs font-mono font-medium tracking-wide text-neutral-500 uppercase">Visual Render Pipeline Output</span>
              </div>
              
              {/* Reset Canvas Trigger */}
              <button
                id="btn-clear-canvas"
                onClick={() => {
                  setSnowflakes([]);
                  setBalloons([]);
                }}
                className="text-[11px] text-neutral-400 hover:text-neutral-800 flex items-center gap-1 bg-neutral-50 hover:bg-neutral-100 py-1 px-2.5 rounded-lg border border-neutral-200 transition-colors"
                title="Clears lingering elements instantly"
              >
                <RotateCcw className="w-3 h-3" /> Clear Screen
              </button>
            </div>

            {/* Sandbox Canvas Box */}
            <div
              id="active-render-canvas"
              className={cn(
                "h-[490px] w-full rounded-xl border border-neutral-950/20 relative overflow-hidden transition-all duration-700 shadow-inner flex items-center justify-center",
                activeTheme === 'snow' 
                  ? "bg-gradient-to-b from-[#0c1122] to-[#121930]" 
                  : activeTheme === 'balloon'
                  ? "bg-gradient-to-b from-[#0b0c14] to-[#131122]"
                  : "bg-[#0b0c0e]"
              )}
            >
              {/* Technical Blueprint Coordinate Grid Background (Clean Formal Lines) */}
              <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.015)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.015)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none" />
              <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.007)_2px,transparent_2px),linear-gradient(90deg,rgba(255,255,255,0.007)_2px,transparent_2px)] bg-[size:8px_8px] pointer-events-none" />

              {/* Standby/Idle Empty Center Prompt Block */}
              {!activeTheme && snowflakes.length === 0 && balloons.length === 0 && (
                <div className="text-center max-w-sm px-6 py-8 z-10 select-none bg-neutral-900/50 backdrop-blur-xs border border-neutral-800/40 rounded-2xl">
                  <div className="relative mb-4 flex justify-center">
                    <div className="absolute w-12 h-12 rounded-full border border-neutral-700 text-neutral-400 flex items-center justify-center animate-ping opacity-45" />
                    <div className="w-12 h-12 rounded-full border border-neutral-700 bg-neutral-800/80 text-neutral-300 flex items-center justify-center">
                      <Play className="w-4 h-4 ml-0.5 text-neutral-200" />
                    </div>
                  </div>
                  <h3 className="text-sm font-semibold text-neutral-200 uppercase tracking-wider mb-2">Display Mode Idle</h3>
                  <p className="text-xs text-neutral-400 leading-relaxed font-sans">
                    Use the controls interface on the left to inject medium-sized falling particles (❄️) or floating helium cells (🎈) into our dynamic render environment.
                  </p>
                </div>
              )}

              {/* Render Snowflakes Particles (Falling down top-to-bottom) */}
              <AnimatePresence>
                {snowflakes.map((flake) => (
                  <motion.div
                    key={flake.id}
                    className="absolute top-0 pointer-events-none select-none"
                    style={{ left: `${flake.x}%` }}
                    initial={{ 
                      y: -50, 
                      x: 0, 
                      rotate: flake.spin, 
                      scale: 0.1, 
                      opacity: 0 
                    }}
                    animate={{ 
                      y: 530, // Fall past the container height of 490px
                      x: flake.drift, // Subtle wind drift swaying
                      rotate: flake.spin + (360 * flake.spinSpeed),
                      scale: 1, 
                      opacity: flake.opacity 
                    }}
                    exit={{ 
                      opacity: 0,
                      scale: 0.4,
                      transition: { duration: 0.4 } 
                    }}
                    transition={{ 
                      duration: flake.duration, 
                      ease: "linear",
                    }}
                  >
                    {/* Handcrafted Medium-Sized Crisp Core Snowflake */}
                    <div style={{ transform: `scale(${flake.size / 24})` }} className="text-sky-100 filter drop-shadow-[0_0_2px_rgba(186,230,253,0.5)]">
                      <svg
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        fill="none"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        style={{ width: `${flake.size}px`, height: `${flake.size}px` }}
                      >
                        <line x1="12" y1="2" x2="12" y2="22" />
                        <line x1="2" y1="12" x2="22" y2="12" />
                        <line x1="4.93" y1="4.93" x2="19.07" y2="19.07" />
                        <line x1="4.93" y1="19.07" x2="19.07" y2="4.93" />
                        <polyline points="10,4  12,2  14,4" />
                        <polyline points="10,20 12,22 14,20" />
                        <polyline points="4,10  2,12  4,14" />
                        <polyline points="20,10 22,12 20,14" />
                        <polyline points="7.07,5.66 5.66,7.07 7.07,8.49" />
                        <polyline points="16.93,15.51 18.34,16.93 16.93,18.34" />
                        <polyline points="15.51,7.07 16.93,5.66 18.34,7.07" />
                        <polyline points="5.66,16.93 7.07,15.51 5.66,14.07" />
                      </svg>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>

              {/* Render Balloon Particles (Floating up bottom-to-top) */}
              <AnimatePresence>
                {balloons.map((balloon) => (
                  <motion.div
                    key={balloon.id}
                    className="absolute bottom-0 pointer-events-none select-none"
                    style={{ left: `${balloon.x}%` }}
                    initial={{ 
                      y: 100, 
                      x: 0, 
                      scale: 0.1, 
                      opacity: 0 
                    }}
                    animate={{ 
                      y: -540, // Float past screen top limits
                      x: balloon.drift, // Sways side to side relative to air density
                      scale: 1, 
                      opacity: balloon.opacity 
                    }}
                    exit={{ 
                      opacity: 0,
                      scale: 0.8,
                      transition: { duration: 0.5 }
                    }}
                    transition={{ 
                      duration: balloon.duration, 
                      ease: [0.25, 0.46, 0.45, 0.94], // Elegant, natural slow float curve
                    }}
                  >
                    {/* Render customized polished multi-dimension SVG Balloon */}
                    <div 
                      className="filter drop-shadow-lg" 
                      style={{ color: balloon.color }}
                    >
                      <svg
                        viewBox="0 0 100 160"
                        style={{ width: `${balloon.size}px`, height: `${balloon.size * 1.6}px` }}
                      >
                        {/* Hanging curved string */}
                        <path
                          d="M50,110 Q45,130 55,150 T48,170"
                          stroke="#ffffff"
                          strokeWidth="1.8"
                          fill="none"
                          opacity="0.5"
                        />
                        {/* Soft string attachment knot */}
                        <polygon
                          points="50,105 45,115 55,115"
                          fill="currentColor"
                        />
                        {/* Balloon Core Sphere */}
                        <ellipse
                          cx="50"
                          cy="60"
                          rx="32"
                          ry="42"
                          fill="currentColor"
                        />
                        {/* Top gloss highlight */}
                        <ellipse
                          cx="38"
                          cy="44"
                          rx="8"
                          ry="12"
                          fill="#ffffff"
                          opacity="0.32"
                          transform="rotate(-15 38 44)"
                        />
                      </svg>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>

              {/* Small Overlay indicator showing tracking loop is active */}
              {activeTheme && (
                <div className="absolute top-4 right-4 bg-black/75 px-3 py-1.5 rounded-lg border border-neutral-800 text-[10px] font-mono text-neutral-300 flex items-center gap-1.5 backdrop-blur-xs select-none">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                  <span>SYNTH TRACK LOOP - {activeTheme.toUpperCase()}</span>
                </div>
              )}
            </div>

            {/* Bottom Footer Description panel */}
            <div className="mt-4 px-1.5 py-1 text-xs text-neutral-400 leading-relaxed font-sans max-w-2xl">
              <span className="font-semibold text-neutral-700">Acoustic Logic Notes:</span> High-fidelity signals are synthesized directly via sine/triangle oscillators utilizing custom exponential envelope ramps. This allows volume adjustment smoothly without clicking noises. Loops complete seamlessly matching exactly the 5.0-second visual presentation span.
            </div>

          </div>
        </div>

      </section>

      {/* Tiny Footer */}
      <footer className="mt-16 text-center text-[11px] font-mono text-neutral-400 tracking-wider">
        FORMAL ANALYSIS PROTOCOL v4.1 • LOCAL PREVIEW SYSTEM
      </footer>
    </main>
  );
}
