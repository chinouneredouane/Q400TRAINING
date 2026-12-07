Q4.ch({n:23,id:"performance",ata:"AFM 5 · AOM 4",t:"Performance",ref:"AOM Ch 4 Performance (Rev. 27, metric) · AFM Section 5 and 6",
lead:"The maximum take-off mass is the lowest of the structural, climb (MAT), field-length, obstacle and brake-energy limits. The AOM gives these in tables (V1 = VR); the AFM charts take precedence.",
sections:[
{h:"Rules used (JAR-OPS / EASA Air OPS)",b:[
"Take-off: 2nd-segment gross gradient at least <b>2.4%</b> (twin), guaranteed by the <b>MAT</b> tables.",
"Net flight path = gross − <b>0.8%</b>; clear obstacles by <b>35 ft</b> vertically, or laterally by 75 m + 0.125 × distance from the end of TODA.",
"Missed approach (approach flap, one engine out): <b>2.1%</b> (CAT I/NPA), <b>2.5%</b> (CAT II), or more if the procedure needs it.",
"Landing (propeller aircraft, dispatch): unfactored distance ≤ <b>70% of LDA</b> (× 1.43); wet: a further × 1.15 (61% of LDA)."]},
{h:"Speeds",b:[
"VMCG 89 KCAS · VMCA 98/95/91 KCAS for flap 5/10/15.",
"AOM tables use <b>V1 = VR</b>. Minimum V1: 97 KIAS (flap 5), 96 KIAS (flap 10, 15). Minimum VR: 108/104/100 KIAS.",
"VR and V2 change with density by up to 4 kt: read them for the actual PA and OAT.",
"VFR (flap retraction) and VFTO (final take-off speed, flap 0) by mass, e.g. 29,000 kg: VFR 144/136/132 (flap 5/10/15), VFTO 156 KIAS.",
"VAPP = 1.23 VSR in the approach flap; VREF = 1.23 VSR in the landing flap.",
"Icing: add 20 kt to VFR, VFTO and, above 400 ft, to the take-off speeds."]},
{h:"Take-off field length",b:[
"1. Subtract the <b>line-up allowance</b> (AOM 1.9.2; e.g. 90° entry at 45° steering: TODA −22 m, ASDA −36 m).",
"2. Correct ASDA and TODA for wind and slope (AOM 4.1.2.1).",
"3. Read the maximum mass for the corrected ASDA and for the corrected TODA (PA, OAT, flap). <b>Keep the lower.</b>",
"4. Compare with MAT, obstacles, brake energy and the structural MTOM.",
"<b>Worked example</b> (flap 5, sea level, 40 °C, no wind, level, 1500 m runway, 90° entry): ASDA 1464 m → 25,023 kg; TODA 1478 m → 25,370 kg. Limit 25,023 kg (ASDA). Line-up cost about 330 kg. VR ≈ 122 KIAS = V1."]},
{h:"Wet and contaminated runways",b:[
"<b>Wet</b>: screen height may be 15 ft. Reduce V1 by <b>8 kt</b> (less 0.1 kt per kt headwind, plus 0.3 kt per kt tailwind), never below the minimum V1. If the calculated V1 is below the minimum, use the minimum and reduce ASDA by 2.4% per knot of difference.",
"Example above, wet: V1 = 122 − 8 = 114 KIAS (above 97), same mass.",
"<b>Contaminated</b> (> 25% covered by water, slush, snow or ice): no reduced power; standing water/slush/loose snow: airport ≤ 6000 ft, WED ≤ 15 mm, depth ≤ 6 cm, crosswind 14 kt; compacted snow: crosswind 20 kt (AFM Supplement 37)."]},
{h:"Climb limit (MAT) and obstacles",b:[
"MAT example, flap 5: PA 4000 ft / 40 °C → 28,725 kg; PA 5000 ft / 40 °C → 27,503 kg. Hot and high airports are climb-limited first.",
"More flap = shorter field length but lower climb gradient.",
"Net gradient available, flap 5, sea level, 29,000 kg: 4.21% at 30 °C but 3.41% at 45 °C.",
"Ice protection ON: −0.3% (flap 5) / −0.4% (flap 10, 15); more if the 2nd segment continues above 400 ft.",
"Banked climb: 15° bank costs about 0.5% (exact 0.36/0.45/0.51% for flap 5/10/15); 20° → V2 + 5; 25° → V2 + 10; 30° not allowed."]},
{h:"En route",b:[
"Single-engine service ceiling, e.g. 27,000 kg: ISA 18,578 ft · ISA +20 14,662 ft · ISA +35 9,946 ft. In icing subtract <b>4750 ft</b>.",
"Drift-down speed by mass (156 KIAS at 29 t, 145 at 25 t, minimum 130). +20 kt in icing.",
"If the ceiling is below the MEA/MORA, plan a drift-down profile and escape routes (AOM 4.2.3 tables)."]},
{h:"Landing",b:[
"Landing flap 10 / 15 / 35 with approach flap 5 / 10 / 15.",
"<b>Worked example</b>: flap 35, 27,000 kg, PA 2000 ft: unfactored 783 m → dispatch dry 1119 m (÷ 0.7) → wet 1286 m (× 1.15). Flap 15: 847 m unfactored (1210 m dry).",
"<b>Before the approach</b>: unfactored distance corrected for wind (and contamination), × 1.15; never less than the dispatch figure.",
"Brake energy: accelerate-stop limit 57.7 × 10⁶ ft·lb. Minimum turn-around time from landing and take-off energy levels (e.g. landing 30, take-off 50 → 34 min)."]}
],
keys:[
"TOM = lowest of MTOM · MAT · ASDA · TODA · obstacles · brake energy",
"AOM tables: <b>V1 = VR</b>; min V1 97 (flap 5) / 96 (flap 10–15)",
"Wet: V1 − <b>8 kt</b>, screen 15 ft",
"Net = gross − <b>0.8%</b>; 15° bank ≈ −0.5%",
"Landing dispatch: <b>70%</b> of LDA (× 1.43), wet × 1.15",
"Icing: +20 kt speeds, ceiling −4750 ft"],
quiz:[
{q:"In the AOM take-off tables, V1 is assumed equal to:",o:["VMCG","VR","V2","VEF + 2 s"],a:1,e:"For simplicity the AOM uses V1 = VR."},
{q:"Wet runway, zero wind: V1 reduction?",o:["4 kt","8 kt","10 kt","None"],a:1,e:"8 kt, adjusted for wind; never below the minimum V1."},
{q:"Net take-off flight path = gross gradient minus:",o:["0.5%","0.8%","1.1%","1.6%"],a:1,e:"0.8% for a twin."},
{q:"Landing dispatch on a dry runway: unfactored distance must not exceed:",o:["60% of LDA","61% of LDA","70% of LDA","87% of LDA"],a:2,e:"70% for propeller aircraft; × 1.15 more if wet."},
{q:"Single-engine service ceiling in icing is reduced by:",o:["2000 ft","3500 ft","4750 ft","6000 ft"],a:2,e:"Subtract 4750 ft."},
{q:"After line-up correction, ASDA allows 25,023 kg and TODA 25,370 kg. Field-limited mass?",o:["25,023 kg","25,197 kg","25,370 kg","29,257 kg"],a:0,e:"Always keep the lower of the ASDA and TODA limits."},
{q:"Maximum accelerate-stop brake energy:",o:["28 × 10⁶ ft·lb","40 × 10⁶ ft·lb","57.7 × 10⁶ ft·lb","70 × 10⁶ ft·lb"],a:2,e:"57.7 × 10⁶ ft·lb (AOM 4.6.1)."}]
});
