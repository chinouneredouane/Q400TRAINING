Q4.ch({n:16,id:"gear",ata:"ATA 32",t:"Landing Gear and Brakes",ref:"FCOM Vol 1 §12.13",
lead:"Retractable tricycle gear, electrically controlled by the PSEU and hydraulically moved by No. 2. Main gear retracts aft into the nacelles, nose gear forward. Normal brakes are on No. 1 with anti-skid; the emergency/parking brake is on No. 2 with an accumulator.",
sections:[
{h:"Normal operation",b:[
"Gear selector UP/DN on the LANDING GEAR panel; the LOCK RELEASE must be pressed to move it.",
"The Proximity Sensor Electronics Unit (<b>PSEU</b>) controls sequencing and indications (it also gives weight-on-wheels to other systems).",
"Doors: with gear down, the main-gear forward doors and the nose aft doors stay open.",
"Downlock verification: an alternate system with three green lights under the floor door confirms the downlocks if the primary indication is in doubt."]},
{h:"Gear warning horn",b:[
"Sounds if the gear is not down and locked and any of these is true:",
"1. Flaps beyond about 8.5° with either torque below 50% and both power levers below the rating detent;",
"2. Both power levers near flight idle, below 156 KIAS and below 1053 ft RA;",
"3. One power lever near flight idle, both below the rating detent, below 156 KIAS and 1053 ft RA. <b>Only this case can be muted</b> (engine failure case)."]},
{h:"Alternate extension",b:[
"Use it for LDG GEAR INOP, failed gear indication or loss of No. 2 pressure.",
"INHIBIT switch (ceiling): isolates all hydraulic pressure from the gear system.",
"1. Open the <b>ceiling MAIN L/G ALTERNATE RELEASE door</b> (opens a bypass valve) and pull the <b>MAIN L/G RELEASE</b> handle: the main gear free-falls but may not lock.",
"2. Open the <b>floor ALTERNATE EXTENSION door</b> fully (selects the alternate valve), pull the <b>NOSE L/G RELEASE</b> handle: the nose gear free-falls and locks with airflow.",
"3. If the main gear is not locked, fit the hand-pump handle (behind the co-pilot) and pump until locked.",
"Leave both doors fully open afterwards. Follow the QRH."]},
{h:"Nose-wheel steering",b:[
"Powered by <b>No. 2</b>. Steering hand control (tiller): up to <b>70°</b> each side for slow taxi.",
"Rudder pedals: up to <b>8°</b> each side for high-speed taxi, take-off and landing.",
"The nose wheel centres automatically after take-off. The STEERING switch must be ON for steering."]},
{h:"Brakes",b:[
"Multi-disc brakes on each main wheel, powered by <b>No. 1</b>, with anti-skid (ASCU) modulating each brake to prevent lock-up.",
"ANTI SKID switch on the co-pilot glareshield; active above about 10 kt wheel speed. TEST on the ground lights INBD/OUTBD ANTISKID for 6 s.",
"<b>EMERG BRAKE</b> lever: powered by No. 2 or the park-brake accumulator; no anti-skid, no differential braking. A full accumulator gives about <b>six applications</b>. Pressure on the PK BRK gauge.",
"Check brake energy and the minimum turn-around time between a landing and the next take-off (Chapter 23)."]}
],
keys:[
"Gear and steering on <b>No. 2</b> · normal brakes on <b>No. 1</b> · emergency/park brake on No. 2 + accumulator",
"Tiller <b>70°</b> · pedals <b>8°</b>",
"Emergency brake: no anti-skid, no differential; about <b>6</b> applications from the accumulator",
"Alternate extension: ceiling door + MAIN release → floor door + NOSE release → pump the mains",
"Gear horn can be muted only in the engine-failure case"],
quiz:[
{q:"Which hydraulic system powers the normal brakes?",o:["No. 1","No. 2","No. 3","Accumulator only"],a:0,e:"Normal anti-skid brakes are on No. 1."},
{q:"Maximum nose-wheel angle with the rudder pedals:",o:["4°","8°","17°","70°"],a:1,e:"8° with pedals; 70° with the tiller."},
{q:"Emergency brake lever braking has:",o:["Anti-skid only","No anti-skid and no differential braking","Differential braking only","Full anti-skid and differential"],a:1,e:"It applies both brakes evenly with no anti-skid."},
{q:"During alternate extension, how does the nose gear come down?",o:["Hand pump","No. 3 system","Free fall assisted by airflow","PTU"],a:2,e:"Pulling NOSE L/G RELEASE lets it free-fall and lock with airflow help."},
{q:"A fully charged park-brake accumulator gives about:",o:["2 applications","6 applications","10 applications","Unlimited"],a:1,e:"About six applications."}]
});
