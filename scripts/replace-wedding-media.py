"""Install supplied media, trimming only the soundtrack's requested first 10s."""
import hashlib
import json
from pathlib import Path
import shutil
import subprocess
import sys

root = Path(__file__).resolve().parent.parent
ffmpeg, soundtrack, intro = map(Path, sys.argv[1:4])
audio = root / 'public/audio/wedding-music.mp3'
video = root / 'public/videos/wedding-intro.mp4'
poster = root / 'public/videos/intro-poster.webp'

def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

def run(*args):
    subprocess.run([str(ffmpeg), '-hide_banner', '-loglevel', 'error', '-y', *map(str,args)], check=True)

# Decode at the exact requested timestamp; no further browser seek is needed.
run('-i', soundtrack, '-ss', '10', '-map', '0:a:0', '-vn',
    '-c:a', 'libmp3lame', '-q:a', '2', '-map_metadata', '-1', audio)
shutil.copyfile(intro, video)
run('-i', video, '-frames:v', '1', '-c:v', 'libwebp', '-lossless', '1', poster)
manifest = {
    'soundtrack': {'source': soundtrack.name, 'sourceSha256': digest(soundtrack),
                  'startSeconds': 10, 'end': 'source end', 'publicAsset': '/audio/wedding-music.mp3',
                  'sha256': digest(audio), 'encoding': 'MP3 VBR quality 2; no volume or fade changes'},
    'intro': {'source': intro.name, 'publicAsset': '/videos/wedding-intro.mp4',
              'sourceSha256': digest(intro), 'sha256': digest(video), 'originalBytesPreserved': True},
    'poster': {'publicAsset': '/videos/intro-poster.webp', 'sha256': digest(poster),
               'source': 'exact first decoded intro frame, lossless WebP'},
}
(root / 'scripts/wedding-media.json').write_text(json.dumps(manifest, indent=2)+'\n',encoding='utf-8')
print(json.dumps(manifest,indent=2))
