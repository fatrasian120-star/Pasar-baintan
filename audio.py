import subprocess, wave, numpy as np

SR = 48000

def load_voice():
    p = subprocess.run(["ffmpeg", "-v", "error", "-i", "voice.mp3", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True)
    return np.frombuffer(p.stdout, dtype=np.float32)

voice = load_voice()
N = len(voice)
DUR = N / SR
t_all = np.arange(N) / SR

# Warm coastal Nusantara acoustic-marimba + gentle bass bed (stops at twist f=2775 = 92.5s)
music = np.zeros(N, dtype=np.float32)
TWIST_S = 2775 / 30.0
bpm = 104.0
beat = 60.0 / bpm
# Gentle pentatonic-ish progression: C - G - Am - F
chords = [
    [261.63, 329.63, 392.00],
    [196.00, 246.94, 293.66],
    [220.00, 261.63, 329.63],
    [174.61, 220.00, 261.63],
]
mel_notes = [523.25, 587.33, 659.25, 783.99, 659.25, 587.33, 523.25, 392.00]

for i in range(int(TWIST_S / (beat * 0.5))):
    t0 = i * beat * 0.5
    idx0 = int(t0 * SR)
    if idx0 >= N:
        break
    ch = chords[(i // 8) % 4]
    # Soft marimba pluck every half-beat
    dur_n = int(0.45 * SR)
    end = min(N, idx0 + dur_n)
    tt = np.arange(end - idx0) / SR
    f_note = mel_notes[i % len(mel_notes)]
    pluck = 0.28 * np.sin(2 * np.pi * f_note * tt) * np.exp(-tt * 7.5)
    # Warm pad chord on beat 0 & 4
    if i % 4 == 0:
        for cf in ch:
            pluck += 0.12 * np.sin(2 * np.pi * cf * tt) * np.exp(-tt * 2.2)
    # Soft bass on beat 0 & 2
    if i % 2 == 0:
        pluck += 0.35 * np.sin(2 * np.pi * (ch[0] * 0.5) * tt) * np.exp(-tt * 4.5)
    music[idx0:end] += pluck.astype(np.float32)

# Gentle ocean breeze ambience after twist
twist_idx = int(TWIST_S * SR)
if twist_idx < N:
    tt = np.arange(N - twist_idx) / SR
    drone = 0.14 * np.sin(2 * np.pi * 130.81 * tt) * np.exp(-tt * 0.45)
    music[twist_idx:] += drone.astype(np.float32)

# ---------------- SFX ----------------
sfx = np.zeros(N, dtype=np.float32)
def place(buf, sig, t_sec, gain=1.0):
    i0 = int(t_sec * SR)
    if i0 < 0 or i0 >= len(buf): return
    i1 = min(len(buf), i0 + len(sig))
    buf[i0:i1] += sig[:i1 - i0] * gain

def whoosh(d=0.45):
    tt = np.arange(int(d * SR)) / SR
    env = np.sin(np.pi * tt / d) ** 1.6
    noise = np.random.default_rng(7).normal(0, 1, len(tt)).astype(np.float32)
    return (noise * env * 0.35).astype(np.float32)

def thud(d=0.28):
    tt = np.arange(int(d * SR)) / SR
    f = 135 * np.exp(-tt * 14) + 45
    noise = np.random.default_rng(11).normal(0, 0.22, len(tt)).astype(np.float32) * np.exp(-tt * 18)
    return (np.sin(2 * np.pi * f * tt) * np.exp(-tt * 12) * 0.65 + noise).astype(np.float32)

def pop(freq=340):
    tt = np.arange(int(0.14 * SR)) / SR
    return (np.sin(2 * np.pi * freq * (1 + tt * 3) * tt) * np.exp(-tt * 28) * 0.5).astype(np.float32)

def ting():
    tt = np.arange(int(0.55 * SR)) / SR
    return ((np.sin(2 * np.pi * 1174.66 * tt) + 0.5 * np.sin(2 * np.pi * 1760.0 * tt)) * np.exp(-tt * 7) * 0.35).astype(np.float32)

def finale_sting():
    tt = np.arange(int(1.6 * SR)) / SR
    chord = (np.sin(2 * np.pi * 261.63 * tt) + np.sin(2 * np.pi * 329.63 * tt) + np.sin(2 * np.pi * 392.0 * tt)) * 0.3
    return (chord * np.exp(-tt * 2.1)).astype(np.float32)

F = lambda f: f / 30.0
place(sfx, thud(), F(165), 0.75)         # sand bed flop!
place(sfx, whoosh(0.5), F(228), 0.5)     # pull back village reveal
place(sfx, pop(310), F(760), 0.5)        # guest doubt ?
place(sfx, ting(), F(930), 0.55)         # unused foam bed reveal
place(sfx, pop(360), F(1485), 0.5)       # why sand ?
place(sfx, whoosh(0.4), F(1613), 0.5)    # beach sieve cut
place(sfx, ting(), F(1850), 0.6)         # cool breeze relief
place(sfx, ting(), F(2489), 0.5)         # night lantern chime
place(sfx, pop(260), F(2626), 0.5)       # city luxury bed cut
place(sfx, finale_sting(), F(2775), 0.9) # twist sting back to village!

# ---------------- mix & level verification ----------------
def gated_rms(x, thresh=0.01):
    m = np.abs(x) > thresh
    return float(np.sqrt(np.mean(x[m] ** 2))) if np.any(m) else 1e-6

ve = np.abs(voice)
k = int(0.06 * SR)
ve = np.convolve(ve, np.ones(k) / k, "same")
duck = 1.0 - 0.36 * np.clip(ve / (ve.max() * 0.25 + 1e-6), 0, 1)

music_bed = music * duck
v_rms = gated_rms(voice, 0.02)
m_rms = gated_rms(music_bed, 0.002)
target_m_rms = v_rms * 0.501187
music_scaled = music_bed * (target_m_rms / max(m_rms, 1e-6))

v_peak = float(np.max(np.abs(voice)))
s_peak = float(np.max(np.abs(sfx)))
sfx_scale = min(0.55, (0.70 * v_peak) / max(s_peak, 1e-6))
sfx_scaled = sfx * sfx_scale

mix = voice + music_scaled + sfx_scaled
mix = np.tanh(mix * 0.95) / np.tanh(0.95)
fade = int(0.04 * SR)
mix[-fade:] *= np.linspace(1, 0, fade)

db_diff = 20 * np.log10(gated_rms(music_scaled, 0.001) / v_rms)
print(f"voice_rms={v_rms:.4f} music_rms={gated_rms(music_scaled, 0.001):.4f} diff={db_diff:.2f}dB sfx_peak_ratio={np.max(np.abs(sfx_scaled))/v_peak:.2f}x")

def write_wav(path, arr):
    pcm = (np.clip(arr, -1, 1) * 32767).astype(np.int16)
    with wave.open(path, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())

write_wav("music.wav", music_scaled)
write_wav("sfx.wav", sfx_scaled)
write_wav("mix_raw.wav", mix)
print("ok", len(mix) / SR)
