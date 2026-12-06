import subprocess, wave, numpy as np

SR = 48000

def load_voice():
    p = subprocess.run(["ffmpeg", "-v", "error", "-i", "voice.mp3", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True)
    return np.frombuffer(p.stdout, dtype=np.float32)

voice = load_voice()
N = len(voice)

# Eerie atmospheric minor synth bed + deep pulse (cuts at f=2926 = 97.53s for whispered twist!)
music = np.zeros(N, dtype=np.float32)
TWIST_S = 2926 / 30.0
bpm = 90.0
beat = 60.0 / bpm
# D minor mysterious progression: Dm - Bb - Gm - A7
chords = [
    [146.83, 174.61, 220.00],
    [116.54, 146.83, 174.61],
    [98.00, 116.54, 146.83],
    [110.00, 138.59, 164.81],
]
mel = [587.33, 523.25, 440.00, 349.23, 440.00, 523.25, 554.37, 440.00]

for i in range(int(TWIST_S / (beat * 0.5))):
    t0 = i * beat * 0.5
    idx0 = int(t0 * SR)
    if idx0 >= N: break
    ch = chords[(i // 8) % 4]
    dur_n = int(0.65 * SR)
    end = min(N, idx0 + dur_n)
    tt = np.arange(end - idx0) / SR
    sig = np.zeros_like(tt)
    # Atmospheric pad on beat 0 & 4
    if i % 4 == 0:
        for cf in ch:
            sig += 0.14 * np.sin(2 * np.pi * cf * tt) * np.exp(-tt * 1.6)
    # Eerie high bell pluck on odd/even beats
    if i % 2 == 1:
        f_n = mel[i % len(mel)]
        sig += 0.16 * np.sin(2 * np.pi * f_n * tt) * np.exp(-tt * 5.5)
    # Deep sub pulse on beat 0
    if i % 4 == 0:
        sig += 0.35 * np.sin(2 * np.pi * (ch[0] * 0.5) * tt) * np.exp(-tt * 3.8)
    music[idx0:end] += sig.astype(np.float32)

# Chilling low sub-drone after twist
twist_idx = int(TWIST_S * SR)
if twist_idx < N:
    tt = np.arange(N - twist_idx) / SR
    music[twist_idx:] += (0.16 * np.sin(2 * np.pi * 73.42 * tt) * np.exp(-tt * 0.4)).astype(np.float32)

# ---------------- SFX ----------------
sfx = np.zeros(N, dtype=np.float32)
def place(buf, sig, t_sec, gain=1.0):
    i0 = int(t_sec * SR)
    if i0 < 0 or i0 >= len(buf): return
    i1 = min(len(buf), i0 + len(sig))
    buf[i0:i1] += sig[:i1 - i0] * gain

def whoosh(d=0.5):
    tt = np.arange(int(d * SR)) / SR
    env = np.sin(np.pi * tt / d) ** 1.6
    return (np.random.default_rng(7).normal(0, 1, len(tt)).astype(np.float32) * env * 0.35).astype(np.float32)

def shimmer(d=0.9):
    tt = np.arange(int(d * SR)) / SR
    return ((np.sin(2 * np.pi * 880 * tt) + 0.6 * np.sin(2 * np.pi * 1318.5 * tt)) * np.exp(-tt * 3.5) * 0.3).astype(np.float32)

def pop(freq=310):
    tt = np.arange(int(0.14 * SR)) / SR
    return (np.sin(2 * np.pi * freq * (1 + tt * 3) * tt) * np.exp(-tt * 28) * 0.45).astype(np.float32)

def horror_sting():
    tt = np.arange(int(1.8 * SR)) / SR
    sub = np.sin(2 * np.pi * 73.42 * tt) * np.exp(-tt * 1.4) * 0.7
    high = (np.sin(2 * np.pi * 587.33 * tt) + np.sin(2 * np.pi * 622.25 * tt)) * 0.25 * np.exp(-tt * 2.5)
    return (sub + high).astype(np.float32)

F = lambda f: f / 30.0
place(sfx, shimmer(1.0), F(115), 0.6)     # golden city emerges in mist!
place(sfx, pop(280), F(315), 0.5)         # compass/map check ?
place(sfx, whoosh(0.5), F(601), 0.5)      # flight into city
place(sfx, whoosh(0.6), F(960), 0.6)      # city vanishes!
place(sfx, pop(320), F(1455), 0.55)       # "Masalahnya..." freeze!
place(sfx, whoosh(0.45), F(1576), 0.5)    # cut to 1845 archive
place(sfx, shimmer(0.7), F(1996), 0.55)   # 1845 map SARANJANA reveal
place(sfx, whoosh(0.6), F(2181), 0.5)     # sunken kingdom cut
place(sfx, horror_sting(), F(2926), 0.95) # whisper twist: Gerbang Saranjana!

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
