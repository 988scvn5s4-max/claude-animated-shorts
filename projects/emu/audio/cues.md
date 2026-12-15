# The Emu War - soundtrack cue sheet

All sound is original: synthesized in numpy/scipy by `sfx_gen.py` / `instruments.py`, placed by `sfx.py` / `music.py`, mixed by `mix.py`.
Voice = `voice/voice.wav`, gain only (no EQ, no compression, no pitch).

## Files
| file | content |
|---|---|
| `mix.wav` | final mix, 48 kHz, stereo, 24-bit, 3,312,000 samples = 69.000 s |
| `stem_voice.wav` / `stem_music.wav` / `stem_sfx.wav` | stems at mix gain (they sum to the mix before the master limiter) |

## Master loudness (own BS.1770-4 meter)
- Integrated **-16.0 LUFS**, true peak **-1.2 dBTP**, LRA 1.9 LU, max momentary -11.1 LUFS, max short-term -14.6 LUFS
- Stems: voice -15.9 LUFS, music -25.4 LUFS, sfx -31.0 LUFS (voice gain +4.86 dB, same gain on every stem)
- Master limiter (4x oversampled look-ahead, ceiling -1.2 dBTP): max gain reduction 5.22 dB, active (>0.1 dB) on 7.82 % of samples, >0.5 dB on 3.46 %

ffmpeg ebur128 cross-check:
```
Summary:
  Integrated loudness:
    I:         -16.0 LUFS
    Threshold: -26.2 LUFS
  Loudness range:
    LRA:         1.9 LU
    Threshold: -36.1 LUFS
    LRA low:   -17.0 LUFS
    LRA high:  -15.1 LUFS
  True peak:
    Peak:       -1.2 dBFS
```

## Voice on top: per-section loudness (LUFS, integrated per stem, at mix gain)
bed = music + sfx. margin = voice - bed (integrated over the section). speech median / p10 = median and 10th percentile of the 400 ms momentary margin (voice - bed) over windows centred on spoken words.

| section (shots) | time s | voice | music | sfx | bed | margin LU | speech median LU | speech p10 LU |
|---|---|---|---|---|---|---|---|---|
| shot 1 | 0.00-5.60 | -16.5 | -26.4 | -38.2 | -26.6 | 10.1 | 11.1 | 4.4 |
| shot 2 | 5.60-6.90 | -13.2 | -32.5 | -33.7 | -30.1 | 16.9 | 18.0 | 11.6 |
| shot 3 | 6.90-12.00 | -15.8 | -26.8 | -43.2 | -26.7 | 10.9 | 10.2 | 5.7 |
| shot 4 | 12.00-16.00 | -16.0 | -26.0 | -31.4 | -24.9 | 8.9 | 9.2 | 4.5 |
| shot 5 | 16.00-20.27 | -15.7 | -26.2 | -38.8 | -26.0 | 10.3 | 11.8 | 7.8 |
| shot 6 | 20.27-25.33 | -16.3 | -24.8 | -34.0 | -24.3 | 8.0 | 7.1 | 5.1 |
| shot 7 | 25.33-29.50 | -15.6 | -24.6 | -26.4 | -22.6 | 7.0 | 5.9 | 3.7 |
| shot 8 | 29.50-33.33 | -15.7 | -27.1 | -37.2 | -26.6 | 10.9 | 10.4 | 6.0 |
| shot 9 | 33.33-35.33 | -14.8 | -25.1 | -26.6 | -23.6 | 8.9 | 9.8 | 2.9 |
| shot 10 | 35.33-37.00 | -15.5 | -31.6 | -37.9 | -30.9 | 15.4 | 16.9 | 8.5 |
| shot 11 | 37.00-42.70 | -16.0 | -24.3 | -25.8 | -22.0 | 5.9 | 6.1 | 1.5 |
| shot 12 | 42.70-44.50 | -15.3 | -25.0 | -35.9 | -24.7 | 9.4 | 10.0 | 6.0 |
| shot 13 | 44.50-46.17 | -14.6 | -24.6 | -33.1 | -23.9 | 9.3 | 13.1 | 5.2 |
| shot 14 | 46.17-50.17 | -16.4 | -27.4 | -40.4 | -27.2 | 10.8 | 9.7 | 7.8 |
| shot 15 | 50.17-56.00 | -16.3 | -26.8 | -42.2 | -26.7 | 10.4 | 9.7 | 5.8 |
| shot 16 | 56.00-62.67 | -16.1 | -26.1 | -31.3 | -25.4 | 9.3 | 11.0 | 3.2 |
| shot 17 | 62.67-65.60 | -15.0 | -25.2 | -41.3 | -25.0 | 10.0 | 9.6 | 6.7 |
| shot 18 | 65.60-69.00 | -15.3 | -20.9 | -39.2 | -20.8 | 5.5 | 5.0 | 0.7 |

## Music map (original 'Emu March', G major)
Music target per section, LU under the voice (after a -3 dB speech duck keyed from words.json): hook -10.0, farm -11.0, arrive -10.0, farmers -10.5, march -8.5, dayone -9.0, dam -11.0, jam -9.0, chase -8.5, hope -10.0, zip -9.0, retreat -11.0, verdict -10.5, refusals -10.0, anthem -7.5. Applied section gains (dB): hook -9.8, farm -10.4, arrive -13.2, farmers -8.8, march -9.5, dayone -10.5, dam -9.6, jam -7.8, chase -10.0, hope -7.1, zip -4.7, retreat -7.5, verdict -9.1, refusals -8.8, anthem -10.4.

Rides (music only, dB):  - so quiet sentence-final words stay on top and the band blooms in the gaps after them. 

| time s | frame | music |
|---|---|---|
| 0.15 | 4 | snare roll pp->mf under the hook |
| 3.70 | 111 | rising horn fanfare + timpani on G (soldiers + machine guns) |
| 4.45 | 134 | tuba steps down on 'against birds' |
| 5.85 | 176 | comic trombone fall on 'And lost.' |
| 6.90 | 207 | cymbal swell out of the flash; pastoral farm cue: plucked arpeggios + bass + warm pad |
| 9.00 | 270 | a farmer whistles the Emu March theme |
| 12.00 | 360 | tension ostinato in G minor: low plucked bass, timpani pulses (emus arrive, eat) |
| 14.95 | 448 | Eb brass stab + cymbal + timpani: the fence goes down |
| 16.00 | 480 | light snare + tuba: the farmers' grievance |
| 19.42 | 583 | D7 brass stab on 'Machine guns.' (dominant: the march is coming) |
| 20.43 | 613 | THE EMU MARCH, full band: fife + glock theme, tuba oompah, after-beat horns, field snare (army arrives) |
| 25.43 | 763 | march carries on into day one |
| 26.45 | 794 | the band scatters: pizzicato and glock runs in every direction |
| 28.60 | 858 | tuba slides down: the emus are gone |
| 29.50 | 885 | suspense at the dam: low E minor pad, heartbeat timpani, rising tremolo; cut to silence for the shots |
| 34.62 | 1039 | tuba 'bwomp' falls a fifth: the gun jams |
| 36.00 | 1080 | snare roll pickup: the gun goes on the truck |
| 37.00 | 1110 | galop: the Emu March at 160 bpm, driving snare, timpani on the bumps |
| 42.90 | 1287 | music box climbs hopefully on 'Luckily, emus can't fly.' |
| 44.64 | 1339 | dead stop on 'Unluckily' |
| 45.25 | 1358 | brass hit + rimshot: it doesn't need to |
| 46.27 | 1388 | the theme in G minor, slow and soft (horn, muted tuba): the army pulls out |
| 50.37 | 1511 | warm brass chorale (C-G-Am-D-G) under the major's verdict |
| 56.10 | 1683 | hopeful plucked walk: the farmers write again |
| 58.74 | 1762 | brass stabs on 1934 (C), 1943 (Cm), 1948 (Eb) |
| 61.80 | 1854 | trombone fall on 'always no' |
| 62.75 | 1882 | anthem: the Emu March in full brass over the coat of arms |
| 65.89 | 1977 | final G major chord, cymbal + timpani + glock sparkle on 'Undefeated.', rings out to the end |

## SFX events
Level convention: every EVENT has a naive level (LU vs the voice stem, as the event's max momentary loudness); applied = naive - 6 dB (standard mix rule) + distance/intensity offsets. BEDS are integrated loudness, not reduced. 'mix LUFS' = the event's max momentary loudness in the final mix (voice stem = -15.9 LUFS integrated). 

| # | time s | frame | cue | what | naive LU | applied LU | mix LUFS | pan |
|---|---|---|---|---|---|---|---|---|
| 1 | 0.000 | 0.0 | amb_wheat (bed, integrated) | hot wheat paddock: dry breeze, wheat rustle, distant magpie, emu drumming (shots 1-2) | -27 | -27.0 | -42.9 | +0.00 |
| 2 | 0.350 | 10.5 | emu_steps_fg | foreground emus pecking and stepping through the wheat | -18 | -24.0 | -39.9 | -0.20 |
| 3 | 0.900 | 27.0 | peck | emu pecks wheat (crunch) | -20 | -26.0 | -41.9 | -0.30 |
| 4 | 1.900 | 57.0 | cock | gunner cocks the Lewis gun (crew mid shot) | -12 | -18.0 | -33.9 | +0.15 |
| 5 | 2.600 | 78.0 | peck | emu pecks wheat (crunch) | -20 | -26.0 | -41.9 | -0.30 |
| 6 | 4.150 | 124.5 | slide_in | close-up emu slides into frame (whoosh) | -18 | -24.0 | -39.9 | +0.40 |
| 7 | 4.400 | 132.0 | peck | emu pecks wheat (crunch) | -20 | -26.0 | -41.9 | -0.30 |
| 8 | 5.170 | 155.1 | blink_pop | emu blinks on 'birds' (cartoon pop) | -16 | -22.0 | -37.9 | +0.00 |
| 9 | 5.600 | 168.0 | stars | dazed crew: cartoon 'tweety' stars circling | -18 | -24.0 | -39.9 | -0.10 |
| 10 | 5.620 | 168.6 | hat_emu_steps | emu struts past in a stolen slouch hat | -15 | -21.0 | -36.9 | +0.00 |
| 11 | 6.050 | 181.5 | smug_grunt | the emu's smug grunt | -12 | -18.0 | -33.9 | +0.20 |
| 12 | 6.350 | 190.5 | flash_whoosh | whoosh into the white flash (title hit) | -10 | -16.0 | -31.9 | +0.00 |
| 13 | 6.900 | 207.0 | amb_farm (bed, integrated) | farm daytime: breeze, windmill pump, magpie carol, distant kookaburra laugh, small birds (shots 3-7) | -28 | -28.0 | -43.9 | +0.00 |
| 14 | 12.000 | 360.0 | herd_rumble | a long line of emus coming over the rise: rolling thunder of feet | -12 | -18.0 | -33.9 | +0.00 |
| 15 | 13.000 | 390.0 | munching | emus eating the crop | -14 | -20.0 | -35.9 | +0.10 |
| 16 | 14.450 | 433.5 | fence_push | emus press against the wire (strain creak) | -14 | -20.0 | -35.9 | -0.20 |
| 17 | 14.650 | 439.5 | emu_thunder | emus barge through onto the road | -12 | -18.0 | -33.9 | +0.00 |
| 18 | 14.950 | 448.5 | wire_twang | fence wire snaps and twangs | -10 | -16.0 | -31.9 | -0.40 |
| 19 | 14.980 | 449.4 | posts_fall | fence posts crack and slam down | -6 | -12.0 | -27.9 | +0.00 |
| 20 | 15.020 | 450.6 | wire_twang | fence wire snaps and twangs | -10 | -16.0 | -31.9 | +0.00 |
| 21 | 15.050 | 451.5 | fence_dust | dust cloud | -16 | -22.0 | -37.9 | +0.00 |
| 22 | 15.080 | 452.4 | wire_twang | fence wire snaps and twangs | -10 | -16.0 | -31.9 | +0.40 |
| 23 | 18.000 | 540.0 | fist_shake | farmer shakes his fist (cloth swish) | -20 | -26.0 | -41.9 | -0.30 |
| 24 | 19.360 | 580.8 | mg_sting | 'Machine guns.': a single cocking clack | -10 | -16.0 | -31.9 | +0.00 |
| 25 | 20.267 | 608.0 | truck_arrive | army truck rolls up the dirt road and idles | -10 | -16.0 | -31.9 | +0.00 |
| 26 | 21.317 | 639.5 | truck_brake | brakes squeal, truck stops | -14 | -20.0 | -35.9 | +0.20 |
| 27 | 21.600 | 648.0 | truck_stop | truck settles on its springs (creak + clunk) | -14 | -20.0 | -35.9 | +0.00 |
| 28 | 21.650 | 649.5 | boots_down | crew jumps down onto the road | -16 | -22.0 | -37.9 | +0.00 |
| 29 | 22.900 | 687.0 | guns_set | two Lewis guns set down on their tripods | -14 | -20.0 | -35.9 | -0.10 |
| 30 | 23.950 | 718.5 | crates | ammunition crates stacked: 'ten thousand rounds' | -13 | -19.0 | -34.9 | +0.15 |
| 31 | 24.120 | 723.6 | crates | ammunition crates stacked: 'ten thousand rounds' | -13 | -19.0 | -34.9 | +0.15 |
| 32 | 24.290 | 728.7 | crates | ammunition crates stacked: 'ten thousand rounds' | -13 | -19.0 | -34.9 | +0.15 |
| 33 | 24.460 | 733.8 | crates | ammunition crates stacked: 'ten thousand rounds' | -13 | -19.0 | -34.9 | +0.15 |
| 34 | 26.200 | 786.0 | burst_day1 | Lewis gun opens up: 7 rounds | -2 | -8.0 | -23.9 | +0.05 |
| 35 | 26.300 | 789.0 | scatter | 130 emus explode in every direction: thunder of feet | -8 | -14.0 | -29.9 | +0.00 |
| 36 | 26.450 | 793.5 | squawks | startled emu grunts | -14 | -20.0 | -35.9 | +0.30 |
| 37 | 26.500 | 795.0 | feathers | feathers flutter | -22 | -28.0 | -43.9 | -0.30 |
| 38 | 27.750 | 832.5 | run_past | emus run past the lens | -10 | -16.0 | -31.9 | +0.00 |
| 39 | 29.500 | 885.0 | amb_dam (bed, integrated) | dusk at the dam: crickets, still air, water lapping, a thousand emus drumming softly (shots 8-9) | -28 | -28.0 | -43.9 | +0.00 |
| 40 | 29.600 | 888.0 | column | a thousand emus walk in to drink | -16 | -22.0 | -37.9 | +0.30 |
| 41 | 31.300 | 939.0 | drinking | emus drinking at the water | -24 | -30.0 | -45.9 | +0.30 |
| 42 | 32.600 | 978.0 | cock_dam | the gunner readies the gun | -12 | -18.0 | -33.9 | +0.00 |
| 43 | 33.830 | 1014.9 | burst_dam | the gun fires 5 rounds | -2 | -8.0 | -23.9 | +0.00 |
| 44 | 34.560 | 1036.8 | jam | ...and jams: dud click, spring sproing, stuck bolt clank, dead clicks | -4 | -10.0 | -25.9 | +0.00 |
| 45 | 34.900 | 1047.0 | emus_look | emus at the water lift their heads (grunt) | -18 | -24.0 | -39.9 | +0.50 |
| 46 | 35.333 | 1060.0 | amb_road (bed, integrated) | open road: wind, dry grass (shots 10-13) | -30 | -30.0 | -45.9 | +0.00 |
| 47 | 35.483 | 1064.5 | clamp | gun clamped onto the truck bed: wrench ratchet + clanks | -12 | -18.0 | -33.9 | +0.00 |
| 48 | 36.350 | 1090.5 | engine_start | engine cranks and catches | -12 | -18.0 | -33.9 | +0.00 |
| 49 | 37.000 | 1110.0 | truck_chase | the truck roars along the rutted road, body rattling | -8 | -14.0 | -29.9 | +0.00 |
| 50 | 37.200 | 1116.0 | emus_run | emus running beside the truck | -12 | -18.0 | -33.9 | -0.30 |
| 51 | 40.200 | 1206.0 | burst_truck | gunner sprays wildly: 14 rounds | -3 | -9.0 | -24.9 | +0.00 |
| 52 | 40.550 | 1216.5 | ricochet | miss: bullet ricochet whine | -14 | -20.0 | -35.9 | -0.60 |
| 53 | 40.620 | 1218.6 | bump | truck slams through a rut (suspension crash) | -8 | -14.0 | -29.9 | +0.00 |
| 54 | 40.980 | 1229.4 | bump | truck slams through a rut (suspension crash) | -8 | -14.0 | -29.9 | +0.00 |
| 55 | 41.150 | 1234.5 | ricochet | miss: bullet ricochet whine | -14 | -20.0 | -35.9 | +0.50 |
| 56 | 41.300 | 1239.0 | bump | truck slams through a rut (suspension crash) | -8 | -14.0 | -29.9 | +0.00 |
| 57 | 41.450 | 1243.5 | yelp | the gunner yelps on a bump | -12 | -18.0 | -33.9 | +0.10 |
| 58 | 41.600 | 1248.0 | ricochet | miss: bullet ricochet whine | -14 | -20.0 | -35.9 | -0.20 |
| 59 | 41.720 | 1251.6 | bump | truck slams through a rut (suspension crash) | -8 | -14.0 | -29.9 | +0.00 |
| 60 | 42.100 | 1263.0 | bump | truck slams through a rut (suspension crash) | -8 | -14.0 | -29.9 | +0.00 |
| 61 | 42.750 | 1282.5 | flap | emu flaps its tiny useless wings | -16 | -22.0 | -37.9 | +0.10 |
| 62 | 45.220 | 1356.6 | zip | ...it doesn't need to: the emu zips off (cartoon zip + whoosh) | -8 | -14.0 | -29.9 | +0.30 |
| 63 | 45.250 | 1357.5 | dust_kick | dust kicked up | -16 | -22.0 | -37.9 | +0.20 |
| 64 | 46.167 | 1385.0 | amb_evening (bed, integrated) | evening outback: crickets, light breeze, distant birds (shots 14-18) | -30 | -30.0 | -45.9 | +0.00 |
| 65 | 46.167 | 1385.0 | truck_leave | the truck drives away into the sunset | -16 | -22.0 | -37.9 | +0.00 |
| 66 | 52.550 | 1576.5 | salute | the major snaps a salute (cloth snap) | -20 | -26.0 | -41.9 | -0.20 |
| 67 | 53.650 | 1609.5 | emu_nod | the emu nods (proud grunt) | -14 | -20.0 | -35.9 | +0.20 |
| 68 | 54.750 | 1642.5 | puff | chest puffs up | -18 | -24.0 | -39.9 | +0.20 |
| 69 | 57.000 | 1710.0 | pecks | emu pecks beside the mailbox | -22 | -28.0 | -43.9 | +0.40 |
| 70 | 58.620 | 1758.6 | letter | refusal letter 1 pops up (paper) | -18 | -24.0 | -39.9 | +0.10 |
| 71 | 58.740 | 1762.2 | stamp | 'NO' stamp 1 slams down | -6 | -12.0 | -27.9 | +0.00 |
| 72 | 59.830 | 1794.9 | letter | refusal letter 2 pops up (paper) | -18 | -24.0 | -39.9 | +0.10 |
| 73 | 59.950 | 1798.5 | stamp | 'NO' stamp 2 slams down | -6 | -12.0 | -27.9 | +0.00 |
| 74 | 60.430 | 1812.9 | letter | refusal letter 3 pops up (paper) | -18 | -24.0 | -39.9 | +0.10 |
| 75 | 60.550 | 1816.5 | stamp | 'NO' stamp 3 slams down | -6 | -12.0 | -27.9 | +0.00 |
| 76 | 61.760 | 1852.8 | sigh | the farmer sighs, defeated | -14 | -20.0 | -35.9 | -0.10 |
| 77 | 62.917 | 1887.5 | arms_ding | coat-of-arms reveal shimmer | -16 | -22.0 | -37.9 | +0.00 |
| 78 | 65.850 | 1975.5 | undefeated_puff | 'Undefeated.': the emu puffs up, starburst | -10 | -16.0 | -31.9 | +0.00 |
| 79 | 66.900 | 2007.0 | crane_whoosh | camera cranes up over the field | -20 | -26.0 | -41.9 | +0.00 |
