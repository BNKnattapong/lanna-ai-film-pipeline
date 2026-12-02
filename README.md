# lanna-ai-film-pipeline

ไลน์ผลิตหนังสั้นตำนานแนวตั้ง 9:16 จากภาพ AI (Google AI Studio · Nano Banana 2.1)
ใช้เสียงพากย์/ดนตรีที่ตัดไว้แล้ว แล้ววางภาพใหม่ให้ตรงจังหวะเดิมทุกเฟรม พร้อมซับไทย ป้ายชื่อ ชื่อเรื่อง และสตอรีบอร์ด

ตัวอย่างในรีโปนี้: **พระนางจามเทวี — "เด็กที่นกคาบไป กลับมาเป็นราชินี"** (ทำหนังสั้นตำนาน AI ตอนที่ 3 · 35 ช็อต · 2:15 นาที)

## ภาพรวมขั้นตอน

```
คลิปอ้างอิงที่มีเสียงแล้ว (.mp4)
   │  1. detect_cuts.py   หาเฟรมเริ่มของแต่ละช็อต + ตัดชน/ภาพจางซ้อน
   ▼
shots.json  (เฟรมเริ่ม · ซับ · ป้าย · คำอธิบายภาพ · การเคลื่อนกล้อง)
   │  2. AI Studio        สร้างภาพทีละช็อต (prompts/ + examples/*/prompts.md)
   │  3. ดาวน์โหลด        tools/aistudio_open_shot.js + take_downloads.sh → images/sNN.jpg
   │  4. make_overlays.py ซับ / ป้าย / ชื่อเรื่อง เป็น PNG โปร่งใส
   │  5. render.py        เรนเดอร์เป็นช่วงๆ (Ken Burns + ภาพจางซ้อน + overlay)
   │  6. finish.sh        รวมช่วง + ใส่เสียงเดิม + ทำพรีวิว 540×960
   ▼
คลิป 1080×1920 + storyboard.py → สตอรีบอร์ด PNG/PDF
```

## เริ่มใช้

```bash
pip install pillow numpy fonttools brotli    # Pillow ต้องมี libraqm เพื่อจัดวรรณยุกต์ไทยให้ถูก
tools/get_fonts.sh                            # Kanit + Sarabun → fonts/
# ffmpeg ต้องมีในเครื่อง
```

ตอนใหม่: สร้างโฟลเดอร์ `examples/<ชื่อตอน>/` แล้วทำตามนี้

1. **หาจังหวะช็อต** จากคลิปที่มีเสียงอยู่แล้ว
   `python3 scripts/detect_cuts.py ref.mp4 0 3.10 5.74 ...` → ใส่ `start_frame` และ `cut_in` (`cut`/`dissolve`) ลง `shots.json`
2. **สร้างภาพ** ใน AI Studio ตาม `prompts/style_system_instruction.md` ขึ้นต้นทุก prompt ด้วย `SHOT NN:` · แชทละไม่เกิน 3 ภาพ
3. **ดาวน์โหลด** เรียงตามเลขช็อต แล้ว `scripts/take_downloads.sh ~/Downloads examples/<ตอน>/images 19 20 21`
   (ตั้งค่า Chrome ครั้งเดียว: ปิด "Ask where to save each file" + อนุญาต Automatic downloads ให้ `aistudio.google.com`)
4. **ตัวหนังสือบนจอ** `python3 scripts/make_overlays.py examples/<ตอน>/shots.json`
5. **เรนเดอร์** (ตัวอย่างแบ่ง 4 ช่วงรันขนานกัน)
   ```bash
   cd scripts
   python3 render.py ../examples/chamadevi/shots.json 0 1013 /tmp/c1.mp4 &
   python3 render.py ../examples/chamadevi/shots.json 1013 2026 /tmp/c2.mp4 &
   python3 render.py ../examples/chamadevi/shots.json 2026 3039 /tmp/c3.mp4 &
   python3 render.py ../examples/chamadevi/shots.json 3039 4051 /tmp/c4.mp4 & wait
   ./finish.sh ref.mp4 out.mp4 /tmp/c1.mp4 /tmp/c2.mp4 /tmp/c3.mp4 /tmp/c4.mp4
   ```
6. **สตอรีบอร์ด** `python3 scripts/storyboard.py examples/<ตอน>/shots.json out/`

## shots.json

| คีย์ | ความหมาย |
|---|---|
| `start_frame` | เฟรมแรกของช็อต (30 fps) — ภาพจางซ้อนเริ่มที่เฟรมนี้ |
| `cut_in` | `cut` = ตัดชน · `dissolve` = จางซ้อน `dissolve_frames` เฟรม |
| `subtitle` | รายการบรรทัดซับ (1–2 บรรทัด, Kanit 44px, กล่องกึ่งกลางที่ y 1208) |
| `card` | `{title, subtitle}` ป้ายการ์ดครีมด้านบน โผล่หลังต้นช็อต ~0.3 วิ |
| `move` | `[zoom0, zoom1, cx0, cx1, cy0, cy1]` การเคลื่อนกล้อง (ไม่ใส่ = ใช้แบบหมุนเวียน) |
| `shake` | `true` = กล้องสั่น 20 เฟรมแรก |
| `crop_rows` | `[บน, ล่าง]` (0–1) ครอปแนวตั้งเอง ใช้กับภาพที่มีแถบกระดาษ |
| `end_title` | ชื่อเรื่องตอนจบ (ช็อตไหน, ชื่อ, บรรทัดรอง) |

ภาพ (`images/`), overlay (`overlays/`), ฟอนต์ และไฟล์วิดีโอไม่ถูกเก็บในรีโป (ดู `.gitignore`)

## บทเรียนจากตอนจามเทวี
- สร้างภาพ 38 ภาพ ใช้จริง 35 · แชทยาวทำให้ช้า → แชทละ ≤3 ภาพ
- บางภาพไม่ถูกบันทึกในแชทที่เซฟ → ดาวน์โหลดทันที
- Chrome ดาวน์โหลดเฉพาะเมื่อคลิกจริง ไม่ใช่คลิกด้วยสคริปต์ · เบราว์เซอร์ในแอป Claude ดาวน์โหลดไม่ได้
- โฟลเดอร์บนไดรฟ์ภายนอกชื่อไทย: ไฟล์ที่เพิ่งเขียนอาจยังอ่านไม่ได้ทันที → `sleep 1–3` · ffmpeg `+faststart` ให้เขียนลง `/tmp` ก่อนแล้วค่อย copy
- ไม่วาดหน้าพระนางจามเทวี — ใช้มุมหลัง ม่าน ร่ม หรือพานดอกไม้

เครดิต: ภาพจาก Google Nano Banana 2.1 · ฟอนต์ Kanit / Sarabun โดย Cadson Demak (SIL OFL)
