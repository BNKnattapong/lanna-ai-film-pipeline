# โยนกนคร — สรุปตอน (ทำหนังสั้นตำนาน AI ตอนที่ 5)

- 20 ช็อต · 1:13 นาที · 1080×1920 · 30 fps · **ไม่มีซับ** (มีป้ายชื่อสถานที่/ปี 8 ช็อต + ชื่อเรื่องตอนจบ)
- ภาพ: Google Flow · Nano Banana 2.1 · 9:16 · 0 เครดิต · พรอมต์ใน `prompts.md` (ฉบับมี system instruction) และ `flow_image_prompts.json` (ฉบับต่อสไตล์ในตัวสำหรับ Flow)
- เสียงพากย์/เพลง/บท: repo `ai-legend-short-film/examples/yonok/` (ขั้นตอนครบใน `elevenlabs.md`)
- `motion_prompts.json`: เตรียมไว้สำหรับทำให้ขยับด้วย Veo (ยังไม่ได้ใช้)

## คำสั่ง
```bash
python3 scripts/make_overlays.py examples/yonok/shots.json
cd scripts
python3 render.py ../examples/yonok/shots.json 0 1100 /tmp/n1.mp4 &
python3 render.py ../examples/yonok/shots.json 1100 2194 /tmp/n2.mp4 & wait
printf "file '/tmp/n1.mp4'\nfile '/tmp/n2.mp4'\n" > /tmp/n.txt
ffmpeg -f concat -safe 0 -i /tmp/n.txt -i mix.wav -map 0:v -map 1:a -c:v libx264 -crf 20 -pix_fmt yuv420p \
  -c:a aac -b:a 192k -shortest -movflags +faststart Yonok_noSubs.mp4
python3 storyboard.py ../examples/yonok/shots.json out/
```

## บทเรียน
- Flow ส่งพรอมต์ต่อกันได้ไม่ต้องรอ เร็วกว่า AI Studio มาก และไม่เสียเครดิตในโหมดรูปภาพ
- ภาพมีขอบกระดาษครีมบางๆ บางภาพ — `trim()` ใน `common.py` ตัดให้
- ภาพที่ดาวน์โหลดได้ 768×1376 ถูกขยายเป็น 1080×1920 ดูนุ่มลงเล็กน้อย
