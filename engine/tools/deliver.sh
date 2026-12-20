#!/bin/zsh
set -e
cd "$(dirname "$0")/.."
O=~/Downloads/FrenchAvenueMasterGuideReel; N=French_Avenue_Master_Guide
mkdir -p "$O"; ls out/_part{0..7}.mp4 >/dev/null
printf "file '_part%d.mp4'\n" {0..7} > out/list.txt
ffmpeg -v error -y -f concat -safe 0 -i out/list.txt -c copy out/video.mp4
ffmpeg -v error -y -i out/video.mp4 -i audio/mix_final.wav -map 0:v -map 1:a \
  -vf "fps=30,format=yuv420p" -c:v libx264 -preset slow -profile:v high -level 4.1 -b:v 8M -maxrate 10M -bufsize 16M \
  -color_primaries bt709 -color_trc bt709 -colorspace bt709 -c:a aac -b:a 256k -ar 48000 -shortest -movflags +faststart \
  "$O/${N}_INSTAGRAM.mp4"
cp out/cover.jpg "$O/${N}_cover.jpg"
rm -rf "$O/engine"; mkdir -p "$O/engine"
cp -R film tools README.md "$O/engine/"; cp audio/cues.json assets/script_roman.txt assets/vo_words_fixed.json "$O/engine/"
ffprobe -v error -show_entries format=duration,bit_rate:stream=codec_name,width,height,r_frame_rate -of compact "$O/${N}_INSTAGRAM.mp4"
