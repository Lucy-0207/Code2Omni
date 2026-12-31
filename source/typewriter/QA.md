# Typewriter v2 · 2026-12-29 · Final QA

**Pass** for the full export, word and event grid, caption coverage and measured paper movement. Native Mandarin remains audibly synthetic. The listening review is qualitative. Timing checks use the authored MDCT anchors and do not independently establish syllable recognition by viewers.

## What changed

The six supplied sentences, including the optional closing line, match the joined subtitle text character for character. The original 86 markers were replaced by 112 new readings in 13 cues. The film grew from 29.60 to 37.76 seconds. The voice occupies 32 seconds of marked syllables, averaging 3.50 characters per active second. The main change in pacing is how the pauses and continuous views are placed. The question is followed by 416 ms before the demonstrated press. The first blow has a 320 ms speech gap after “字锤一击，” before the account of the ink.

| Time in seconds | Picture and cause |
| --- | --- |
| 0–4.600 | Key and sheet together under “按下一个键，为什么纸上就多了一个字？” |
| 4.600–20.520 | One camera follows the complete T stroke. The wide view holds through the key lever, link and rising hammer. The camera then closes in on cloth, paper and platen. |
| 13.280–14.016 | Cloth lifts ahead of the strike. |
| 16.240 | Hammer and imprint sound coincide at sample 779,520. The T detail appears at 16.768 during the same held contact. |
| 19.776–20.470 | Recoil and ribbon descent reveal the paper again. |
| 22.656–23.656 | Two catches let the wheel turn one tooth. The rack, scale, T and paper move left in two matching half steps. The new cell is marked at 24.064. |
| 27.136–29.360 | Y key depresses, then Y lands at the same printing position. |
| 32.920 | Single margin bell follows TYPEW. The last five strokes complete TYPEWRITER. |
| 34.656–37.760 | The lever moves, the carriage returns right, the sheet advances up one line and the master view returns. |

## Verification

- FFmpeg decoded both complete streams with error abort enabled. All 944 video timestamps are consecutive. H.264 High level 3.1, yuv420p, BT.709, 1280 × 720, 25 fps, fast-start MP4. AAC-LC stereo, 48 kHz, 1,812,480 decoded sample pairs. RMS −19.50 dBFS and peak −2.68 dBFS. Identical left and right content.
- All 13 SRT intervals and texts matched their MDCT phrases. The compiled source passed caption and active-character checks at all 944 frame times. Of 810 captioned frames, 797 carried an active syllable and 13 held text across internal punctuation pauses. Pixel checks on the encoded movie detected the amber character at its expected location on all 797 active frames. The maximum time to the first visible frame was 32 ms.
- All 112 syllables and 30 mechanical cues matched their sample targets including MDCT preroll. Ten impacts each have an associated leftward step. No score or external speech service was used. The original native engine is byte-identical, with the same local reference library supplying additional spectral frames. A new render of the master mix and each isolated stem matched the delivered WAV bytes.
- The two linkage lengths varied by less than 0.000001 drawing unit over 101 poses. The fixed pointer measured x = 905.82 px on decoded frames 541, 576 and 622. The T stem moved from x = 904.47 through 847.62 to 792.75 px, a leftward shift of 111.72 px, matching one projected 76-unit pitch at 1.47×. The mechanism is an illustrative cutaway with slowed motion.
- Both master and CLI compatibility builds resolved the same 328 intervals. The film uses the master voice. The local preview uses the same mix with vector rendering. Film grain and optical falloff are applied in the MP4 renderer.
- Inspected the draft stills, revised the label positions and key framing, then checked the decoded contact sheet. Proof.jpg contains 15 frames selected from 25 decoded PNGs. Reviewed the Mandarin stem, compared three attacks on 杆, and listened through the decoded AAC in three consecutive excerpts. Some initials and tone transitions remain less distinct than a recorded narrator.
- The original MP4, master SVG, Proof.jpg and archive passed the old project's SHA-256 manifest. All generated outputs are in the separate v2 directory.

MP4 SHA-256 `a652c7deb3f479e88655bf52489878b206ff0dfd93d6fe52cf4d8f6e407a8cc0`
