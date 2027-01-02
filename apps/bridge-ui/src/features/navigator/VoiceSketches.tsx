import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { attempt, call } from './remote.js';
import { barLabel, rulerLabel, type Song } from './song.js';
import styles from './Navigator.module.css';

const RATE = 24_000;
const LIMIT = 120;
type Take = { id: string; position: number; duration: number; created: number };
type Props = { song: Song; url: string; at: number; canPlay: boolean; playFrom: (position: number) => void };

/** decodeAudioData resamples to the context rate, but preserves the source channels. */
async function encode(blob: Blob) {
  const audio = await new OfflineAudioContext(1, 1, RATE).decodeAudioData(await blob.arrayBuffer());
  if (!audio.length) throw new Error('Empty recording');
  // A recorder can deliver a final packet just past the stop timer.
  const frames = Math.min(audio.length, RATE * LIMIT);
  const channels = Array.from({ length: audio.numberOfChannels }, (_, i) => audio.getChannelData(i));
  const bytes = new DataView(new ArrayBuffer(frames * 2));
  for (let i = 0; i < frames; i++) {
    let sum = 0;
    for (const channel of channels) sum += channel[i];
    const sample = Math.max(-1, Math.min(1, sum / channels.length));
    bytes.setInt16(i * 2, Math.round(sample * (sample < 0 ? 32768 : 32767)), true);
  }
  return { pcm: bytes.buffer, trimmed: frames < audio.length };
}

function Capture({ countIn, onStart, onFinish, onError }: {
  countIn: boolean; onStart: () => void; onFinish: (blob: Blob) => void; onError: () => void;
}) {
  const recorder = useRef<MediaRecorder | null>(null);
  const [status, setStatus] = useState('Waiting for microphone access…');
  const [recording, setRecording] = useState(false);
  const start = useEffectEvent(onStart);
  const finish = useEffectEvent(onFinish);
  const fail = useEffectEvent(onError);
  useEffect(() => {
    let closed = false;
    let timer: number;
    let stream: MediaStream | undefined;
    let mic: MediaRecorder | undefined;
    function release() {
      closed = true;
      window.clearTimeout(timer);
      if (mic && mic.state !== 'inactive') mic.stop();
      stream?.getTracks().forEach((track) => track.stop());
      stream = undefined;
    }
    function error() {
      if (closed) return;
      release();
      fail();
    }
    navigator.mediaDevices.getUserMedia({ audio: true }).then((input) => {
      stream = input;
      if (closed) return release(); // Permission came through after the panel closed.
      const active = new MediaRecorder(input);
      mic = active;
      recorder.current = active;
      const chunks: Blob[] = [];
      active.ondataavailable = (event) => { if (event.data.size) chunks.push(event.data); };
      active.onerror = error;
      active.onstop = () => {
        if (closed) return;
        release();
        finish(new Blob(chunks, { type: active.mimeType }));
      };
      function begin(seconds: number) {
        if (seconds) {
          setStatus(`Recording in ${seconds}…`);
          timer = window.setTimeout(() => begin(seconds - 1), 1000);
          return;
        }
        try {
          active.start();
        } catch {
          return error();
        }
        setRecording(true);
        setStatus('Recording…');
        timer = window.setTimeout(() => active.stop(), LIMIT * 1000);
        start();
      }
      begin(countIn ? 3 : 0);
    }).catch(error);
    return release;
  }, [countIn]);
  return <div className={styles.sketchRow}>
    <span role="status">{status}</span>
    {recording && <button className={styles.primary} onClick={() => recorder.current?.stop()}>Stop recording</button>}
  </div>;
}

export function VoiceSketches({ song, url, at, canPlay, playFrom }: Props) {
  const direct = window.isSecureContext && !!navigator.mediaDevices?.getUserMedia && typeof MediaRecorder !== 'undefined';
  const [countIn, setCountIn] = useState(false);
  const [backing, setBacking] = useState(false);
  const [capturing, setCapturing] = useState(false);
  const [preview, setPreview] = useState<Blob | null>(null);
  const player = useRef<HTMLAudioElement>(null);
  useEffect(() => {
    if (!preview || !player.current) return;
    const src = URL.createObjectURL(preview);
    player.current.src = src;
    return () => URL.revokeObjectURL(src);
  }, [preview]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [takes, setTakes] = useState<Take[]>([]);
  const [listFailed, setListFailed] = useState(false);
  const [refresh, setRefresh] = useState(0);
  useEffect(() => {
    let current = true;
    call<{ takes: Take[] }>(url).then(({ takes }) => {
      if (current) {
        setTakes(takes);
        setListFailed(false);
      }
    }).catch(() => { if (current) setListFailed(true); });
    return () => { current = false; };
  }, [url, refresh]);

  async function save(blob: Blob) {
    setSaving(true);
    setError('');
    const audio = await encode(blob).catch(() => null);
    if (!audio || (audio.trimmed && blob instanceof File)) {
      setError(audio ? 'Choose a recording up to two minutes long.' : 'Could not read this recording. Try another take or file.');
      setSaving(false);
      return;
    }
    const { value, error } = await attempt<Take>(`${url}&position=${at}`, audio.pcm);
    setSaving(false);
    if (error) return setError(error.message);
    setPreview(null);
    setTakes((before) => [...before, value]);
    setRefresh((n) => n + 1);
  }

  return <section className={styles.sketches} aria-label="Voice sketches">
    <h2 className={styles.heading}>Voice sketches · bar {barLabel(song, at)} ({rulerLabel(song, at)})</h2>
    {preview ? <>
      <audio aria-label="Preview take" controls ref={player} />
      <div className={styles.sketchRow}>
        <button className={styles.primary} disabled={saving} onClick={() => save(preview)}>{saving ? 'Saving…' : error ? 'Retry save' : 'Save take'}</button>
        <button className={styles.button} disabled={saving} onClick={() => { setPreview(null); setError(''); }}>Retake</button>
      </div>
    </> : capturing ? <>
      <Capture countIn={countIn} onStart={() => { if (backing && canPlay) playFrom(at); }}
        onFinish={(blob) => { setCapturing(false); setPreview(blob); }}
        onError={() => { setCapturing(false); setError('Could not record. Allow microphone access in your browser settings or choose a file.'); }} />
      <button className={styles.button} onClick={() => setCapturing(false)}>Cancel recording</button>
    </> : <>
      <p className={styles.hint}>Up to two minutes. Your recording stays on this device until you save.</p>
      {direct ? <div className={styles.sketchRow}>
        <button className={styles.primary} onClick={() => { setError(''); setCapturing(true); }}>Record</button>
        <label><input type="checkbox" checked={countIn} onChange={(ev) => setCountIn(ev.target.checked)} />3-second count-in</label>
        <label><input type="checkbox" disabled={!canPlay} checked={canPlay && backing} onChange={(ev) => setBacking(ev.target.checked)} />Play song from here</label>
      </div> : <p className={styles.hint}>Record or choose audio below. For direct microphone access, open Navigator over HTTPS or on localhost in a supported browser.</p>}
      {(!direct || error) && <input aria-label="Record or choose audio" type="file" accept="audio/*" capture onChange={(ev) => {
        const file = ev.target.files?.[0];
        if (file) { setError(''); setPreview(file); }
      }} />}
    </>}
    {error && <p role="alert">{error}</p>}
    {listFailed && <button className={styles.button} onClick={() => setRefresh((n) => n + 1)}>Retry loading takes</button>}
    {takes.map((take, index) => {
      const label = `Take ${index + 1} at ${rulerLabel(song, take.position)}`;
      return <div key={take.id} className={styles.take}>
        <span>{label} · {take.duration.toFixed(1)} s</span>
        <audio controls preload="none" aria-label={label} src={`${url}&id=${encodeURIComponent(take.id)}`} />
      </div>;
    })}
  </section>;
}
