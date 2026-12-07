Q4.ch({n:15,id:"ice",ata:"ATA 30",t:"Ice and Rain Protection",ref:"FCOM Vol 1 §12.11 · AOM 4",
lead:"The Q400 is approved for flight into known icing. Bleed-air boots de-ice the leading edges, electric heaters protect the propellers, intakes, probes and windows, and two probes detect ice automatically.",
sections:[
{h:"Ice detection",b:[
"Two ice detector probes on the forward fuselage, active whenever 115 V AC is available. No crew control.",
"When either probe senses about 0.5 mm of ice, <b>ICE DETECTED</b> flashes on the ED (below SAT) for 5 s or until the PROPS selector is ON.",
"Selecting PROPS ON also changes the stall-protection schedule; <b>INCR REF SPEED</b> then shows on the ED: fly the increased reference speeds.",
"<b>ICE DETECT FAIL</b> caution only if both probes fail."]},
{h:"Airframe de-icing boots",b:[
"Pneumatic boots on the wing, horizontal and vertical stabilizer leading edges and the <b>nacelle inlet lips</b>.",
"Air from each engine's bleed port, available <b>whatever the BLEED switch position</b>. Regulated to <b>18 psi</b> (DEICE PRESS gauge, co-pilot side panel).",
"<b>BOOT AIR</b> switch: NORM = isolation valve open (either engine supplies all boots); ISO = sides separated, to check each side or isolate a leak.",
"<b>AIRFRAME MODE SELECT</b>: SLOW (3-minute cycle) or FAST (1-minute cycle), controlled by a timer and monitor unit. The selector is self-homing: OFF finishes the cycle in progress. MANUAL lets the crew inflate boot groups individually.",
"Green WING, TAIL and nacelle boot lights confirm inflation pressure. Between inflations the boots are held flat by suction.",
"The same regulated air inflates the passenger and aft baggage door seals."]},
{h:"Electric anti-ice and de-ice",b:[
"<b>Propellers</b>: heated blade leading edges, 115 V AC from the related bus, all six blades of one propeller together; the PROPS selector starts the cycle (cycle time depends on temperature).",
"<b>Engine intake</b>: heater in each intake flange, on when the intake <b>bypass door</b> is open; inhibited with the engine stopped or above +15 °C. HTR shows on the ED.",
"<b>Pitot/static</b>: No. 1 and No. 2 probes from the left/right AC bus, standby probe from the right essential DC bus. PITOT HEAT caution if a heater fails or is OFF.",
"<b>AOA vanes</b>: heated automatically whenever AC is available.",
"<b>Windshields</b>: WARM UP (half power) or NORM (full power); pilot side window on its own switch. Cautions: WSHLD CTRL, WSHLD HOT, SIDE WDO HOT."]},
{h:"Rain removal",b:["Two wipers on one switch: PARK, OFF, LOW, HIGH. ALTERNATE PILOT WIPER button as a backup for the captain's wiper."]},
{h:"Performance in icing (see Chapter 23)",b:[
"With REF SPEEDS INCR, add <b>20 kt</b> to VFR, VFTO and the take-off speeds above 400 ft.",
"Single-engine service ceiling in icing: <b>minus 4750 ft</b>.",
"Ice protection ON reduces the take-off net gradient by about 0.3–0.4%."]}
],
keys:[
"Boots: wings, tail, <b>nacelle lips</b>; bleed air regulated <b>18 psi</b>, independent of the BLEED switches",
"SLOW = <b>3 min</b> cycle · FAST = <b>1 min</b> cycle",
"BOOT AIR NORM = cross-connected · ISO = separated",
"ICE DETECTED → PROPS ON → <b>INCR REF SPEED</b>",
"Intake heater works only with the bypass door open"],
quiz:[
{q:"Regulated de-ice boot pressure:",o:["8 psi","18 psi","28 psi","45 psi"],a:1,e:"18 psi, shown on the DEICE PRESS indicator."},
{q:"Airframe de-ice in FAST mode completes a cycle every:",o:["30 s","1 min","3 min","5 min"],a:1,e:"FAST = 1 min, SLOW = 3 min."},
{q:"Boot air is available with the BLEED switches OFF?",o:["Yes","No","Only on the ground","Only from the APU"],a:0,e:"De-icing air comes from each engine bleed port regardless of the BLEED switches."},
{q:"What appears on the ED after PROPS is selected ON?",o:["ICE DETECTED","INCR REF SPEED","DEICE PRESS","BLEED"],a:1,e:"The stall protection system is modified for icing; fly increased reference speeds."},
{q:"The engine intake heater is energized when:",o:["PROPS is ON","The intake bypass door is open","Pitot heat is on","Always in flight"],a:1,e:"It is on with the bypass door open, inhibited above +15 °C or with the engine stopped."}]
});
