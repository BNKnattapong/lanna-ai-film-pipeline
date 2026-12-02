"""Find shot boundaries in a reference cut so new images land on the same frames.

usage: python3 scripts/detect_cuts.py reference.mp4 0.00 3.10 5.74 ...   (rough shot start times in seconds)
Prints, for each time, the first frame of the shot and whether it starts with a hard cut or a dissolve.
"""
import subprocess, sys
import numpy as np

src, times = sys.argv[1], [float(t) for t in sys.argv[2:]]
w, h = 108, 192
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-vf', f'scale={w}:{h},format=gray',
                      '-f', 'rawvideo', '-'], capture_output=True).stdout
a = np.frombuffer(raw, np.uint8).reshape(-1, h, w).astype(int)
d = np.abs(np.diff(a, axis=0)).mean((1, 2))
print('frames', len(a))
for n, t in enumerate(times, 1):
    f = round(t * 30)
    if f == 0:
        print(n, 0, 'start'); continue
    win = d[f - 3:f + 12]
    hit = [f - 3 + j for j, x in enumerate(win) if x > 1.5]
    if not hit:
        print(n, f, '?'); continue
    kind = 'cut' if hit[-1] - hit[0] <= 1 and win.max() > 15 else 'dissolve'
    print(n, hit[0] + 1, kind, f'{hit[-1] - hit[0] + 1} frames')
