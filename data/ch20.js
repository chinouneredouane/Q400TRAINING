Q4.ch({n:20,id:"powerplant",ata:"ATA 71–80",t:"Power Plant (PW150A)",ref:"FCOM Vol 1 §12.23–12.27",
lead:"Each PW150A is a three-shaft free-turbine turboprop controlled by a dual-channel FADEC. The FADEC closes the loop on torque: it sets fuel to match the requested power (the torque bug) for the rating selected.",
sections:[
{h:"Engine architecture",b:[
"<b>NL</b>: low-pressure axial compressor on its own turbine. <b>NH</b>: high-pressure centrifugal compressor on its own turbine; NH also drives the accessory gearbox.",
"Two-stage <b>power turbine</b> (NPT) drives the propeller through the reduction gearbox. The AC generator is on the reduction gearbox.",
"Accessory gearbox: oil pumps, high-pressure fuel pump, permanent magnet alternator (PMA) and the DC starter/generator.",
"<b>PMA</b> powers the FADEC above about 20% NH; the aircraft essential buses are the backup.",
"Two handling bleed-off valves (LP and HP) give surge margin at start and during transients. Two igniters per engine, controlled automatically by the FADEC, including automatic relight after a flame-out."]},
{h:"Ratings",b:[
"<b>NTOP</b> (normal take-off): <b>4580 SHP</b>, default with condition lever at <b>1020</b> (MAX).",
"<b>MTOP</b> (maximum take-off): <b>5071 SHP</b>, by the MTOP button or by automatic <b>uptrim</b> (ATPCS) when the other engine fails during take-off.",
"<b>MCL</b> (maximum climb): default at <b>900 RPM</b>. <b>MCR</b> (maximum cruise): default at <b>850 RPM</b>. MCP is the single-engine continuous rating.",
"Rated power is obtained with the power lever in the <b>rating detent</b>. MTOP, MCL and MCR discretes can override the default rating.",
"<b>Power derate</b> (NTOP only, before take-off): DEC reduces power in 2% steps to 10%; RESET cancels it. Not available in MTOP or MCP."]},
{h:"Power levers",b:[
"Forward range: FLT IDLE to the rating detent, then overtravel. The FADEC scales power between flight idle and rated power.",
"Gate: lifting the triggers allows movement aft of FLT IDLE into <b>DISC</b> and reverse (beta) down to <b>MAX REV</b>. A <b>beta warning horn</b> sounds if the gate is lifted in flight.",
"Torque is limited to about 106% in the forward range, 125% in overtravel and 35% in reverse."]},
{h:"Condition levers",b:[
"<b>MAX/1020</b> · <b>900</b> · <b>MIN/850</b> (constant-speed range), <b>START & FEATHER</b>, <b>FUEL OFF</b>. Lift gates protect START & FEATHER and FUEL OFF.",
"On the ground at FLT IDLE with the lever in the governing range, the FADEC holds the propeller at <b>660 RPM</b> (underspeed governing).",
"FUEL OFF commands a FADEC shutdown and tests the NH overspeed circuit at the same time.",
"If the condition lever goes to START & FEATHER in flight at high power and is moved back, the <b>AUPC</b> latches the propeller at about 1070 RPM on the overspeed governor (PEC caution). The unfeather procedure starts with the power lever at FLT IDLE to avoid this."]},
{h:"Protections and faults",b:[
"NPT overspeed limit <b>115% (1173 RPM)</b>. Independent dual-channel NH overspeed shuts off fuel.",
"FADEC faults: <b>critical</b> (engine held at flight or ground idle), <b>cautionary</b> (#1/#2 ENG FADEC caution: use asymmetric levers if needed, move them gently), <b>advisory</b> (logged only).",
"Fire handle: the PULL FUEL/HYD OFF handle shuts off fuel at the FMU independently of the FADEC."]},
{h:"Intake bypass doors",p:["Each intake has a bypass door, opened from the ice protection panel to keep ice, water and debris out of the engine. Open it in icing conditions and in heavy precipitation per the AOM. Opening the door also energizes the intake heater."]}
],
keys:[
"NTOP <b>4580 SHP</b> at 1020 RPM · MTOP <b>5071 SHP</b> (button or uptrim)",
"Condition lever sets prop RPM <b>and</b> default rating: 1020 = NTOP · 900 = MCL · 850 = MCR",
"Ground underspeed governing <b>660 RPM</b> · NPT overspeed <b>1173 RPM (115%)</b>",
"Gate lifted in flight → <b>beta warning horn</b>",
"FADEC powered by its PMA above about 20% NH",
"Unfeather in flight: power lever FLT IDLE first (avoids AUPC)"],
quiz:[
{q:"Normal take-off power (NTOP) of the PW150A:",o:["4071 SHP","4580 SHP","5071 SHP","5500 SHP"],a:1,e:"4580 SHP; MTOP is 5071 SHP."},
{q:"What gives MTOP automatically after an engine failure on take-off?",o:["PEC","ATPCS uptrim","Autofeather only","The power derate"],a:1,e:"The ATPCS uptrim changes the good engine's rating from NTOP to MTOP."},
{q:"Condition lever at 900 RPM selects which default rating?",o:["NTOP","MTOP","MCL","MCR"],a:2,e:"900 = MCL; 850 = MCR; 1020 = NTOP."},
{q:"On the ground at FLT IDLE, the propeller is governed at:",o:["660 RPM","850 RPM","900 RPM","1020 RPM"],a:0,e:"Propeller underspeed governing holds 660 RPM."},
{q:"What happens if the power lever gate is lifted in flight?",o:["Nothing","A beta warning horn sounds","Autofeather arms","The FADEC goes to manual"],a:1,e:"A beta warning horn warns of a possible movement into the beta range."},
{q:"Power derate is available:",o:["In MTOP","In NTOP before take-off, 2% steps up to 10%","In cruise","Only with autofeather off"],a:1,e:"DEC reduces NTOP in 2% steps to a maximum of 10%."}]
});
