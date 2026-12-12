import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import gsap from 'gsap';
import { Eye, EyeOff, Volume2, VolumeX } from 'lucide-react';
import { proposalContent } from './data/proposalContent';
import './App.css';

type Scene = 'login' | 'palace' | 'video' | 'letter' | 'proposal' | 'ending';

function usePiano() {
  const contextRef = useRef<AudioContext | null>(null);
  const nodesRef = useRef<{ gain: GainNode; interval: number } | null>(null);
  const [muted, setMuted] = useState(false);

  const start = () => {
    if (contextRef.current) {
      void contextRef.current.resume();
      return;
    }
    const context = new AudioContext();
    const gain = context.createGain();
    gain.gain.value = 0.055;
    gain.connect(context.destination);
    contextRef.current = context;
    const notes = [261.63, 329.63, 392, 523.25, 392, 329.63, 293.66, 349.23];
    let index = 0;
    const interval = window.setInterval(() => {
      if (context.state !== 'running') return;
      const oscillator = context.createOscillator();
      const noteGain = context.createGain();
      oscillator.type = 'sine';
      oscillator.frequency.value = notes[index % notes.length];
      noteGain.gain.setValueAtTime(0.0001, context.currentTime);
      noteGain.gain.exponentialRampToValueAtTime(0.32, context.currentTime + 0.04);
      noteGain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 2.8);
      oscillator.connect(noteGain);
      noteGain.connect(gain);
      oscillator.start();
      oscillator.stop(context.currentTime + 3);
      index += 1;
    }, 1100);
    nodesRef.current = { gain, interval };
  };

  const toggle = () => {
    const gain = nodesRef.current?.gain;
    const nextMuted = !muted;
    setMuted(nextMuted);
    if (gain && contextRef.current) {
      gain.gain.cancelScheduledValues(contextRef.current.currentTime);
      gain.gain.setTargetAtTime(nextMuted ? 0 : 0.055, contextRef.current.currentTime, 0.08);
    }
  };

  useEffect(() => () => {
    if (nodesRef.current) window.clearInterval(nodesRef.current.interval);
    void contextRef.current?.close();
  }, []);

  return { start, toggle, muted };
}

function Dust() {
  return <div className="dust" aria-hidden="true">{Array.from({ length: 22 }, (_, i) => <span key={i} style={{ '--i': i } as React.CSSProperties} />)}</div>;
}

function RoyalLogin({ onSuccess }: { onSuccess: () => void }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [unlocking, setUnlocking] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (username.trim().toLowerCase() !== proposalContent.login.username || password !== proposalContent.login.password) {
      setError('The palace awaits the names written in the stars.');
      gsap.fromTo(formRef.current, { x: -8 }, { x: 8, duration: 0.08, repeat: 5, yoyo: true, onComplete: () => gsap.set(formRef.current, { x: 0 }) });
      return;
    }
    setError('');
    setUnlocking(true);
    window.setTimeout(onSuccess, 2200);
  };

  return (
    <main className={`scene login-scene ${unlocking ? 'is-unlocking' : ''}`}>
      <div className="palace-backdrop" style={{ backgroundImage: `url("${proposalContent.assets.palaceImage}")` }} />
      <div className="scene-vignette" /><Dust />
      <div className="royal-crest" aria-label="Royal crest"><span>L</span></div>
      <div className="login-frame">
        <p className="eyebrow">A private royal invitation</p>
        <h1>AN INVITATION TO<br />SOMEONE EXTRAORDINARY</h1>
        <p className="login-subtitle">Dear Labonno, a little world has been prepared just for you.</p>
        <form ref={formRef} onSubmit={submit}>
          <label><span>Username</span><input value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" /></label>
          <label><span>Password</span><div className="password-row">
            <input value={password} onChange={(e) => setPassword(e.target.value)} type={showPassword ? 'text' : 'password'} autoComplete="current-password" />
            <button type="button" className="icon-button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? 'Hide password' : 'Show password'}>
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div></label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="gold-button" type="submit" disabled={unlocking}><span>{unlocking ? 'THE DOORS ARE OPENING' : 'ENTER YOUR KINGDOM'}</span></button>
        </form>
      </div>
      <div className="door door-left" /><div className="door door-right" /><div className="unlock-seal"><span>NS</span></div>
    </main>
  );
}

function PalaceEntrance({ onContinue }: { onContinue: () => void }) {
  useEffect(() => { gsap.fromTo('.palace-kicker', { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 1.2, delay: 0.8 }); }, []);
  return (
    <main className="scene palace-scene">
      <div className="palace-backdrop" style={{ backgroundImage: `url("${proposalContent.assets.palaceImage}")` }} /><div className="scene-vignette" />
      <div className="palace-copy palace-kicker">
        <p className="eyebrow">The doors have opened</p><h1>WELCOME, YOUR HIGHNESS.</h1><p>Tonight, this little world belongs to you.</p>
        <button className="text-button" onClick={onContinue}>Enter the story <span>→</span></button>
      </div>
    </main>
  );
}

function CinematicVideo({ onEnded }: { onEnded: () => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [ready, setReady] = useState(false);
  const [ended, setEnded] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => { void videoRef.current?.play().catch(() => undefined); }, []);
  return (
    <main className="scene video-scene">
      <video ref={videoRef} src={proposalContent.assets.video} autoPlay muted playsInline preload="auto"
        onCanPlay={() => setReady(true)}
        onEnded={() => { setEnded(true); window.setTimeout(onEnded, 1600); }}
        onError={() => setFailed(true)} />
      {!ready && !failed && <div className="video-loader"><span /><p>Preparing your private premiere</p></div>}
      {failed && <div className="video-fallback"><p>The premiere film could not be loaded.</p><button className="gold-button" onClick={onEnded}><span>CONTINUE OUR STORY</span></button></div>}
      {ended && <motion.div className="video-ending" initial={{ opacity: 0 }} animate={{ opacity: 1 }}><div className="gold-line" /><p>EVERY BEAUTIFUL STORY<br />DESERVES A BEAUTIFUL BEGINNING.</p></motion.div>}
    </main>
  );
}

function RoyalLetter({ onContinue }: { onContinue: () => void }) {
  const [opened, setOpened] = useState(false);
  return (
    <main className={`scene letter-scene ${opened ? 'letter-open' : ''}`}>
      <div className="letter-glow" />
      <motion.section className="letter-stage" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}>
        {!opened ? (
          <button className="sealed-letter" onClick={() => setOpened(true)} aria-label="Open the sealed letter"><div className="letter-flap" /><div className="wax-seal"><span>S</span></div><p>A letter for Labonno</p></button>
        ) : (
          <motion.article className="letter-paper" initial={{ rotateX: 25, scale: 0.92 }} animate={{ rotateX: 0, scale: 1 }}>
            <p className="letter-date">From the heart</p><h2>Dear Labonno,</h2>
            <div className="letter-body">
              <p>I wanted to do something different.</p><p>Not just another message, not just another ordinary moment.</p>
              <p>I wanted to create a little world where I could express something that words sometimes struggle to explain.</p>
              <p>There is something about you that genuinely caught my attention.</p><p>I admire you, and I would love the opportunity to know you better.</p>
              <p>I don't know what tomorrow holds, but I would be happy to discover it with you.</p><p>This little royal story was created with one person in mind. You.</p>
            </div>
            <p className="signature">With admiration,<br /><span>Shakib</span></p><button className="text-button letter-next" onClick={onContinue}>Continue <span>→</span></button>
          </motion.article>
        )}
      </motion.section>
    </main>
  );
}

function Petals() {
  return <div className="petals" aria-hidden="true">{Array.from({ length: 18 }, (_, i) => <span key={i} style={{ '--i': i } as React.CSSProperties} />)}</div>;
}

function FinalProposal({ onChoice }: { onChoice: (choice: 'yes' | 'time') => void }) {
  const [choice, setChoice] = useState<'yes' | 'time' | null>(null);
  const choose = (value: 'yes' | 'time') => { setChoice(value); onChoice(value); };
  return (
    <main className={`scene proposal-scene ${choice === 'yes' ? 'celebrating' : ''}`}>
      <div className="ballroom"><div className="chandelier" aria-hidden="true"><span /><span /><span /></div><div className="roses roses-left" /><div className="roses roses-right" /></div><Petals />
      {choice === null ? (
        <motion.section className="proposal-card" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}>
          <p className="eyebrow">A question from the heart</p><h1>MY DEAR LABONNO</h1>
          <blockquote>I don't need a kingdom to feel like royalty. I just want the chance to make you feel special.</blockquote>
          <p>I admire you, and I would love to create beautiful memories with you, share smiles, and discover what the future might hold.</p>
          <h2>LABONNO, WOULD YOU GIVE ME A CHANCE?</h2>
          <div className="choice-row"><button className="gold-button" onClick={() => choose('yes')}><span>YES, LET'S BEGIN</span></button><button className="quiet-button" onClick={() => choose('time')}>I NEED SOME TIME</button></div>
        </motion.section>
      ) : choice === 'yes' ? (
        <motion.section className="answer-card" initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }}>
          <div className="answer-crest">L <span>&</span> S</div><p className="eyebrow">You chose to begin</p><h1>YOU JUST MADE THIS MOMENT MORE BEAUTIFUL.</h1>
          <p>Thank you, Labonno. I would love to begin this journey with you.</p><p className="signature">With love and admiration,<br /><span>Shakib</span></p>
        </motion.section>
      ) : (
        <motion.section className="answer-card" initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }}>
          <p className="eyebrow">Always with respect</p><h1>TAKE ALL THE TIME YOU NEED.</h1>
          <p>Of course, Labonno. Take all the time you need. Your feelings matter, and there is no pressure.</p><p className="signature">With care,<br /><span>Shakib</span></p>
        </motion.section>
      )}
    </main>
  );
}

function EmotionalEnding() {
  return (
    <main className="scene ending-scene">
      <div className="ending-stars" /><motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.8 }}>
        <p className="eyebrow">THE END OF ONE CHAPTER</p><h1>THE BEGINNING OF OURS</h1><p>Some stories are written in the stars.<br />This one begins with you.</p><p className="signature"><span>Shakib</span></p>
      </motion.section>
    </main>
  );
}

function App() {
  const [scene, setScene] = useState<Scene>('login');
  const { start, toggle, muted } = usePiano();
  const unlock = () => { start(); setScene('palace'); };
  return (
    <>
      {scene !== 'login' && <button className="music-toggle" onClick={toggle} aria-label={muted ? 'Unmute music' : 'Mute music'}>{muted ? <VolumeX size={17} /> : <Volume2 size={17} />}</button>}
      <AnimatePresence mode="wait">
        {scene === 'login' && <motion.div key="login" className="scene-wrap" exit={{ opacity: 0 }}><RoyalLogin onSuccess={unlock} /></motion.div>}
        {scene === 'palace' && <motion.div key="palace" className="scene-wrap" initial={{ opacity: 0 }} animate={{ opacity: 1 }}><PalaceEntrance onContinue={() => setScene('video')} /></motion.div>}
        {scene === 'video' && <motion.div key="video" className="scene-wrap" initial={{ opacity: 0 }} animate={{ opacity: 1 }}><CinematicVideo onEnded={() => setScene('letter')} /></motion.div>}
        {scene === 'letter' && <motion.div key="letter" className="scene-wrap" initial={{ opacity: 0 }} animate={{ opacity: 1 }}><RoyalLetter onContinue={() => setScene('proposal')} /></motion.div>}
        {scene === 'proposal' && <motion.div key="proposal" className="scene-wrap" initial={{ opacity: 0 }} animate={{ opacity: 1 }}><FinalProposal onChoice={(choice) => { if (choice === 'yes') window.setTimeout(() => setScene('ending'), 6500); }} /></motion.div>}
        {scene === 'ending' && <motion.div key="ending" className="scene-wrap" initial={{ opacity: 0 }} animate={{ opacity: 1 }}><EmotionalEnding /></motion.div>}
      </AnimatePresence>
    </>
  );
}

export default App;
