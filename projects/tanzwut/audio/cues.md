# Die Tanzwut (Strasbourg 1518) - soundtrack cue sheet

All sound is original: synthesized in numpy/scipy by `sfx_gen.py` / `instruments.py`, placed by `sfx.py` / `music.py`, mixed by `mix.py`.
Voice = `voice/voice.wav`, gain only (no EQ, no compression, no pitch).

## Files
| file | content |
|---|---|
| `mix.wav` | final mix, 48 kHz, stereo, 24-bit, 3,624,000 samples = 75.500 s |
| `stem_voice.wav` / `stem_music.wav` / `stem_sfx.wav` | stems at mix gain (they sum to the mix before the master limiter) |

## Master loudness (own BS.1770-4 meter)
- Integrated **-16.0 LUFS**, true peak **-1.2 dBTP**, LRA 2.3 LU, max momentary -11.2 LUFS, max short-term -14.7 LUFS
- Stems: voice -16.1 LUFS, music -25.9 LUFS, sfx -34.3 LUFS (voice gain +1.26 dB, same gain on every stem)
- Master limiter (4x oversampled look-ahead, ceiling -1.2 dBTP): max gain reduction 1.40 dB, active (>0.1 dB) on 0.28 % of samples, >0.5 dB on 0.11 %

ffmpeg ebur128 cross-check:
```
Summary:
  Integrated loudness:
    I:         -16.0 LUFS
    Threshold: -26.3 LUFS
  Loudness range:
    LRA:         2.3 LU
    Threshold: -36.3 LUFS
    LRA low:   -17.5 LUFS
    LRA high:  -15.1 LUFS
  True peak:
    Peak:       -1.2 dBFS
```

## Voice on top: per-section loudness (LUFS, integrated per stem, at mix gain)
bed = music + sfx. margin = voice - bed (integrated over the section). speech median / p10 = median and 10th percentile of the 400 ms momentary margin (voice - bed) over windows centred on spoken words.

| section (shots) | time s | voice | music | sfx | bed | margin LU | speech median LU | speech p10 LU |
|---|---|---|---|---|---|---|---|---|
| open (1-2) | 0.00-7.83 | -16.4 | -25.5 | -36.7 | -25.6 | 9.2 | 9.4 | 3.7 |
| alone (3-7) | 7.83-15.83 | -16.0 | -33.5 | -33.8 | -30.7 | 14.7 | 15.2 | 10.4 |
| spread (8-11) | 15.83-27.17 | -15.8 | -26.8 | -34.9 | -26.5 | 10.7 | 11.4 | 6.4 |
| physicians (12-15) | 27.17-34.67 | -16.9 | -26.8 | -35.8 | -26.3 | 9.4 | 10.1 | 7.0 |
| council (16-18) | 34.67-40.43 | -15.7 | -26.9 | -30.4 | -25.3 | 9.6 | 11.1 | 4.8 |
| band (19-26) | 40.43-53.60 | -16.2 | -23.9 | -32.6 | -23.4 | 7.2 | 6.9 | 2.8 |
| mountains (27-30) | 53.60-62.67 | -16.0 | -26.2 | -36.2 | -26.0 | 10.0 | 10.6 | 7.0 |
| questions (31-34) | 62.67-69.67 | -15.5 | -27.1 | -38.5 | -26.8 | 11.3 | 10.9 | 8.6 |
| finale (35) | 69.67-75.50 | -15.6 | -23.4 | -37.6 | -23.2 | 7.6 | 8.0 | 2.8 |

## Music map (original dance tune 'Troffea's Reigen', D dorian)
Music target per section, LU under the voice (after a -3 dB speech duck keyed from words.json): open -9.0, alone -17.0, spread -11.0, physicians -11.0, more -8.0, council -10.0, band -8.0, mountains -10.0, sept -11.0, questions -11.5, finale -7.5. Applied section gains (dB): open -4.3, alone -6.6, spread -2.5, physicians -2.6, more -5.4, council -2.0, band -7.4, mountains -4.9, sept -5.1, questions -1.5, finale -7.2.

Rides (music only, dB):  - so quiet sentence-final words stay on top and the band blooms in the gaps after them. 

| time s | frame | music |
|---|---|---|
| 0.00 | 0 | low D drone + glassy fifths over the aerial of Strasbourg |
| 3.50 | 105 | a lone recorder hints the first notes of the dance tune |
| 6.95 | 208 | one deep drum beat on '...started to dance' |
| 7.40 | 222 | almost nothing: a whisper of drone under 'No music. No reason.' |
| 10.57 | 317 | a slow heartbeat drum begins and slowly quickens (she doesn't stop) |
| 13.11 | 393 | a dissonant glass Eb against the D on 'her feet bled' |
| 15.79 | 474 | the heartbeat becomes a dance beat: Landsknecht drum, then tabor, then lute as the dancers multiply |
| 21.00 | 630 | bagpipe drones come in under 'hundreds' |
| 23.60 | 708 | a lonely shawm plays fragments of the tune (heat, begging to stop) |
| 27.34 | 820 | staccato lute + dry rim ticks: the physicians examine (urine flask, books) |
| 31.25 | 938 | low drum on 'hot blood' |
| 32.08 | 962 | suspended chord hangs on 'Their cure?' |
| 33.21 | 996 | hit: 'More.' |
| 33.99 | 1020 | hit + drone blast: 'Dancing.' |
| 34.83 | 1045 | rim ticks under the council |
| 35.40 | 1062 | lute + tabor groove builds while the stage goes up |
| 39.00 | 1170 | THE BAND: bagpipe drones, Landsknecht drum, tabor, lute ('musicians were hired') |
| 40.80 | 1224 | the chanter takes the tune exactly on 'pipers' |
| 41.70 | 1251 | tabor fill on 'drummers', second drum joins |
| 48.00 | 1440 | B part, a second shawm doubles an octave up |
| 52.98 | 1589 | dead stop on 'banned' (seal slams down) |
| 54.35 | 1630 | pilgrimage: lute arpeggios + warm pad as the wagons climb into the Vosges |
| 55.95 | 1678 | the dance tune, slow and tender, on a recorder (shrine of St. Vitus) |
| 58.05 | 1742 | a high glass tone on the red shoes |
| 60.50 | 1815 | the recorder slows and fades with the dancing (September) |
| 63.20 | 1896 | low drone + slow pulse: 'To this day, no one knows why.' |
| 65.74 | 1972 | a rising plucked question figure on each theory (hysteria, bread, breaking point) |
| 69.85 | 2096 | rim-tick pickup: 'All we know...' |
| 70.50 | 2115 | the full band returns with the tune ('for one summer, Strasbourg couldn't stop dancing') |
| 75.00 | 2250 | ...and stops dead on the last beat, one final drum |

## SFX events
Level convention: every EVENT has a naive level (LU vs the voice stem, as the event's max momentary loudness); applied = naive - 6 dB (standard mix rule) + distance/intensity offsets. BEDS are integrated loudness, not reduced. 'mix LUFS' = the event's max momentary loudness in the final mix (voice stem = -16.1 LUFS integrated). 

| # | time s | frame | cue | what | naive LU | applied LU | mix LUFS | pan |
|---|---|---|---|---|---|---|---|---|
| 1 | 0.000 | 0.0 | amb_aerial (bed, integrated) | high above the town: wind, swifts screaming over the roofs, the town's distant murmur (shot 1) | -27 | -27.0 | -43.1 | +0.00 |
| 2 | 0.150 | 4.5 | cathedral_bell | the cathedral's great bell tolls over the town (distant) | -14 | -20.0 | -36.1 | -0.15 |
| 3 | 1.700 | 51.0 | crane_whoosh | the camera sinks over the roofs | -22 | -28.0 | -44.1 | +0.00 |
| 4 | 2.350 | 70.5 | cathedral_bell2 | second toll | -17 | -23.0 | -39.1 | -0.15 |
| 5 | 3.733 | 112.0 | amb_lane (bed, integrated) | the narrow lane: still summer air, swifts, sparrows, distant hammer and cart from other streets (shots 2-7) | -31 | -31.0 | -47.1 | +0.00 |
| 6 | 3.920 | 117.6 | door_creak | Frau Troffea opens her door (small wooden door creak + latch) | -16 | -22.0 | -38.1 | -0.25 |
| 7 | 4.050 | 121.5 | troffea_walk | her steps across the cobbles | -15 | -21.0 | -37.1 | -0.10 |
| 8 | 6.300 | 189.0 | first_taps | the first hesitant hops, then dancing | -12 | -18.0 | -34.1 | +0.00 |
| 9 | 7.833 | 235.0 | troffea_dance3 | her dance steps (the only rhythm: 'No music') | -10 | -16.0 | -32.1 | +0.00 |
| 10 | 8.133 | 244.0 | neighbours_whisper | the baker and a neighbour whisper | -20 | -26.0 | -42.1 | +0.00 |
| 11 | 9.000 | 270.0 | gasp | the neighbour gasps | -20 | -26.0 | -42.1 | +0.40 |
| 12 | 11.733 | 352.0 | troffea_dance4 | dancing, hours | -12 | -18.0 | -34.1 | +0.00 |
| 13 | 12.450 | 373.5 | time_whoosh | time-lapse whoosh into night | -20 | -26.0 | -42.1 | +0.00 |
| 14 | 12.600 | 378.0 | amb_night (bed, integrated) | ...become days: a cricket night falls for an instant (time lapse, shot 5) | -30 | -30.0 | -46.1 | +0.00 |
| 15 | 13.300 | 399.0 | troffea_feet_blood | close on her feet: heavier, wet steps | -9 | -15.0 | -31.1 | +0.00 |
| 16 | 13.500 | 405.0 | pain_breath | she breathes through the pain | -18 | -24.0 | -40.1 | +0.00 |
| 17 | 14.533 | 436.0 | troffea_dance7 | she keeps dancing, wiping her brow | -12 | -18.0 | -34.1 | +0.00 |
| 18 | 14.733 | 442.0 | pant7 | exhausted panting | -19 | -25.0 | -41.1 | +0.00 |
| 19 | 15.833 | 475.0 | amb_town (bed, integrated) | town summer air: swifts, flag halyard, open square (shots 8-11) | -31 | -31.0 | -47.1 | +0.00 |
| 20 | 15.833 | 475.0 | crowd_feet (bed, integrated) | the dancing crowd on the cobbles: 30 feet in the lane, then hundreds on the square; once the band plays a part of them stamps on the beat (shots 8-26, cut on 'banned') | -21 | -21.0 | -37.1 | +0.00 |
| 21 | 15.833 | 475.0 | crowd_voices (bed, integrated) | onlookers talk, dancers moan and call out | -30 | -30.0 | -46.1 | +0.00 |
| 22 | 16.033 | 481.0 | troffea_dance8 | Troffea at the head of the lane | -16 | -22.0 | -38.1 | +0.10 |
| 23 | 19.217 | 576.5 | quill | the chronicler's quill scratches across the page | -14 | -20.0 | -36.1 | -0.30 |
| 24 | 20.467 | 614.0 | page | he turns the page | -20 | -26.0 | -42.1 | -0.30 |
| 25 | 20.633 | 619.0 | swell_whoosh | camera rises over hundreds of dancers | -22 | -28.0 | -44.1 | +0.00 |
| 26 | 23.767 | 713.0 | flies | flies buzzing in the July heat ('in the heat') | -24 | -30.0 | -46.1 | +0.20 |
| 27 | 23.970 | 719.1 | heat_pant | heavy breathing in the heat | -18 | -24.0 | -40.1 | -0.10 |
| 28 | 25.280 | 758.4 | beg_voices | a dancer begs: breathy 'oh... oh...' | -16 | -22.0 | -38.1 | +0.15 |
| 29 | 27.217 | 816.5 | phys_walk0 | the physicians' measured steps | -17 | -23.0 | -39.1 | -0.30 |
| 30 | 27.297 | 818.9 | phys_walk1 | the physicians' measured steps | -17 | -23.0 | -39.1 | +0.00 |
| 31 | 27.367 | 821.0 | gown0 | heavy black gowns swish | -24 | -30.0 | -46.1 | -0.30 |
| 32 | 27.377 | 821.3 | phys_walk2 | the physicians' measured steps | -17 | -23.0 | -39.1 | +0.30 |
| 33 | 27.467 | 824.0 | gown1 | heavy black gowns swish | -24 | -30.0 | -46.1 | +0.00 |
| 34 | 27.567 | 827.0 | gown2 | heavy black gowns swish | -24 | -30.0 | -46.1 | +0.30 |
| 35 | 29.750 | 892.5 | flask | the physician raises the urine flask (glass clink, liquid) | -14 | -20.0 | -36.1 | +0.10 |
| 36 | 29.850 | 895.5 | slosh | liquid swirls in the flask | -20 | -26.0 | -42.1 | +0.10 |
| 37 | 30.950 | 928.5 | hmm | a knowing 'hmm' | -20 | -26.0 | -42.1 | +0.10 |
| 38 | 33.060 | 991.8 | finger | finger raised (cloth flick) | -20 | -26.0 | -42.1 | +0.00 |
| 39 | 33.890 | 1016.7 | laugh_whoosh | ...'Dancing.' (sleeve flourish) | -18 | -24.0 | -40.1 | +0.00 |
| 40 | 35.100 | 1053.0 | doors | the councillor unlocks the guild hall: lock, groaning oak doors swing open, hit the stops | -8 | -14.0 | -30.1 | +0.30 |
| 41 | 35.750 | 1072.5 | keys | keys jingle on the ring | -20 | -26.0 | -42.1 | +0.30 |
| 42 | 36.867 | 1106.0 | saw | a hand saw in the background | -24 | -30.0 | -46.1 | +0.50 |
| 43 | 36.950 | 1108.5 | hammer_bg | second carpenter's lighter blows | -15 | -21.0 | -37.1 | +0.40 |
| 44 | 36.967 | 1109.0 | planks | planks dropped onto the trestles | -12 | -18.0 | -34.1 | -0.20 |
| 45 | 37.150 | 1114.5 | hammer_bg | second carpenter's lighter blows | -15 | -21.0 | -37.1 | +0.40 |
| 46 | 37.400 | 1122.0 | hammer0 | carpenter's hammer drives a nail into the stage | -6 | -12.0 | -28.1 | -0.35 |
| 47 | 37.600 | 1128.0 | hammer_bg | second carpenter's lighter blows | -15 | -21.0 | -37.1 | +0.40 |
| 48 | 37.800 | 1134.0 | hammer1 | carpenter's hammer drives a nail into the stage | -6 | -12.0 | -28.1 | +0.35 |
| 49 | 38.000 | 1140.0 | hammer_bg | second carpenter's lighter blows | -15 | -21.0 | -37.1 | +0.40 |
| 50 | 38.100 | 1143.0 | hammer2 | carpenter's hammer drives a nail into the stage | -6 | -12.0 | -28.1 | +0.00 |
| 51 | 38.790 | 1163.7 | coins | the councillor pays the musicians from his purse (silver pfennigs) | -10 | -16.0 | -32.1 | +0.10 |
| 52 | 39.090 | 1172.7 | bag_fill | the piper fills his bag (air hiss) | -24 | -30.0 | -46.1 | +0.20 |
| 53 | 42.630 | 1278.9 | pro_steps | the professional dancers' crisp steps on the stage planks | -14 | -20.0 | -36.1 | +0.00 |
| 54 | 43.130 | 1293.9 | hey | a professional dancer shouts 'hei!' | -18 | -24.0 | -40.1 | +0.20 |
| 55 | 46.340 | 1390.2 | joiners | more people come running from the lane | -14 | -20.0 | -36.1 | +0.00 |
| 56 | 47.940 | 1438.2 | collapse | a dancer collapses onto the cobbles | -6 | -12.0 | -28.1 | -0.15 |
| 57 | 48.040 | 1441.2 | collapse_dust | dust puff | -18 | -24.0 | -40.1 | -0.15 |
| 58 | 48.140 | 1444.2 | gasp_crowd | the onlookers gasp | -14 | -20.0 | -36.1 | +0.10 |
| 59 | 49.433 | 1483.0 | handbell | the herald rings his handbell | -12 | -18.0 | -34.1 | +0.35 |
| 60 | 50.333 | 1510.0 | scroll | he unrolls the proclamation | -16 | -22.0 | -38.1 | +0.35 |
| 61 | 52.970 | 1589.1 | seal | 'BANNED.': the seal slams into the wax, music and dancing stop dead | -2 | -8.0 | -24.1 | +0.00 |
| 62 | 53.010 | 1590.3 | amb_after_ban (bed, integrated) | silence on the square after the ban: only wind and a flag | -30 | -30.0 | -46.1 | +0.00 |
| 63 | 53.160 | 1594.8 | crowd_stops | the crowd stops: shuffles and a murmur | -20 | -26.0 | -42.1 | +0.00 |
| 64 | 53.600 | 1608.0 | amb_mountains (bed, integrated) | the Vosges: mountain wind in firs, larks and blackbirds (shots 27-29) | -27 | -27.0 | -43.1 | +0.00 |
| 65 | 53.600 | 1608.0 | horse | the draught horse's hooves on the dirt road | -15 | -21.0 | -37.1 | -0.10 |
| 66 | 53.600 | 1608.0 | wagon | the wagon rumbles up the stony mountain road: wheels, axle creaks, load rattle | -15 | -21.0 | -37.1 | +0.10 |
| 67 | 56.130 | 1683.9 | chapel_bell | the little bell of St. Vitus' chapel | -10 | -16.0 | -32.1 | +0.25 |
| 68 | 57.150 | 1714.5 | snort | the horse snorts as the wagon stops at the chapel | -18 | -24.0 | -40.1 | -0.20 |
| 69 | 57.180 | 1715.4 | chapel_bell2 | second ring | -13 | -19.0 | -35.1 | +0.25 |
| 70 | 57.770 | 1733.1 | shoes_cloth | the priest holds out the little red shoes (cloth rustle) | -22 | -28.0 | -44.1 | +0.10 |
| 71 | 58.500 | 1755.0 | relief_sigh | a relieved breath | -18 | -24.0 | -40.1 | +0.00 |
| 72 | 58.600 | 1758.0 | trof_relief | Troffea's slow, relieved steps (soft grass) | -18 | -24.0 | -40.1 | +0.00 |
| 73 | 59.533 | 1786.0 | amb_sept (bed, integrated) | September by the chapel: golden wind, falling leaves, crickets | -28 | -28.0 | -44.1 | +0.00 |
| 74 | 60.200 | 1806.0 | slow_dance | the last dancers slowing in the grass | -20 | -26.0 | -42.1 | +0.00 |
| 75 | 61.850 | 1855.5 | sit_down | Troffea sits down in the grass | -20 | -26.0 | -42.1 | +0.00 |
| 76 | 62.150 | 1864.5 | final_sigh | she exhales | -17 | -23.0 | -39.1 | +0.00 |
| 77 | 62.667 | 1880.0 | amb_dusk (bed, integrated) | the town at dusk: evening swifts, a distant dog, quiet (shots 31-34) | -30 | -30.0 | -46.1 | +0.00 |
| 78 | 63.067 | 1892.0 | dusk_bell | evening bell from the cathedral (far) | -18 | -24.0 | -40.1 | -0.40 |
| 79 | 65.167 | 1955.0 | hysteria | a frantic knot of dancers: fast stamping, cries | -12 | -18.0 | -34.1 | +0.00 |
| 80 | 65.367 | 1961.0 | hysteria_cries | manic cries | -18 | -24.0 | -40.1 | +0.00 |
| 81 | 66.650 | 1999.5 | bread | the baker breaks open the rye loaf | -12 | -18.0 | -34.1 | -0.20 |
| 82 | 67.867 | 2036.0 | tired_sighs | worn-out people by the well sigh | -20 | -26.0 | -42.1 | -0.20 |
| 83 | 68.667 | 2060.0 | well_drip | a drip in the well bucket | -24 | -30.0 | -46.1 | +0.30 |
| 84 | 69.667 | 2090.0 | amb_final (bed, integrated) | golden lane, then the whole town dancing again on 'Strasbourg' | -29 | -29.0 | -45.1 | +0.00 |
| 85 | 70.067 | 2102.0 | final_crane | the camera cranes up the golden lane | -22 | -28.0 | -44.1 | +0.00 |
| 86 | 71.300 | 2139.0 | one_tap | the red shoe taps once on 'summer' | -8 | -14.0 | -30.1 | +0.00 |
| 87 | 72.190 | 2165.7 | city_dances | the whole town dances again, stamping on the beat (stops dead with the music) | -16 | -22.0 | -38.1 | +0.00 |
| 88 | 72.290 | 2168.7 | city_voices | whoops and calls | -26 | -32.0 | -48.1 | +0.00 |
