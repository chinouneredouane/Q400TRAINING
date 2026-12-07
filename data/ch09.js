Q4.ch({n:9,id:"alerting",ata:"ATA 31",t:"Crew Alerting, GPWS and TCAS",ref:"FCOM Vol 1 §12.12.2",
lead:"A caution and warning panel with MASTER WARNING and MASTER CAUTION lights, aural tones from two warning tone generators, a take-off configuration horn, EGPWS and TCAS together alert the crew to non-normal conditions.",
sections:[
{h:"Caution and warning panel",b:[
"Red <b>warning</b> lights (flash) and amber <b>caution</b> lights (steady) on the panel forward of the overhead console, arranged by system.",
"<b>MASTER WARNING</b> flashes with <b>three chimes</b>; <b>MASTER CAUTION</b> flashes with <b>one chime</b>. Pressing the master light resets it; pressing MASTER WARNING also turns the panel warning steady.",
"A light stays on as long as the condition exists. A new fault flashes the master light again.",
"FUELING ON is the exception: it lights during refuelling without a MASTER CAUTION."]},
{h:"Aural alerts",b:[
"Two warning tone generators make the tones; the flight data processing system sets the priority, including GPWS and TCAS voices.",
"Examples: fire bell, AP disconnect, landing-gear horn, take-off warning horn, stall warning, overspeed clacker."]},
{h:"Take-off warning horn",b:[
"Intermittent horn when weight is on the nose wheel, both power levers are above 50% torque and any of these is wrong:",
"Spoilers extended · elevator trim outside the take-off range · parking brake set · a condition lever not at MAX/1020 · flaps outside the take-off range (below about 3.5° or above 20°)."]},
{h:"EGPWS",b:[
"Modes: 1 excessive descent rate, 2 excessive closure to terrain, 3 descent after take-off, 4 insufficient terrain clearance, 5 below glideslope, 6 callouts and excessive bank; plus enhanced terrain awareness with a terrain display on the MFD.",
"<b>Landing flap selector switch (LFSS)</b>: set the planned landing flap (10, 15 or 35). With less flap than selected below 200 ft AGL, TOO LOW FLAPS sounds.",
"Ground self-test from the GPWS annunciator; wait 30 s before repeating it.",
"A stick shaker inhibits the GPWS PULL UP voice."]},
{h:"TCAS",b:[
"Shows traffic on the MFD NAV page and PFD: white/cyan other and proximate traffic, amber traffic advisory (TA), red resolution advisory (RA) with vertical-speed guidance.",
"Follow an RA promptly and smoothly, even against an ATC instruction, and tell ATC."]}
],
keys:[
"MASTER WARNING = <b>3 chimes</b>, red, flashing · MASTER CAUTION = <b>1 chime</b>, amber",
"Take-off horn: spoilers, trim, park brake, condition levers not 1020, flaps out of range",
"LFSS sets the landing flap for the TOO LOW FLAPS alert below <b>200 ft</b>",
"EGPWS modes 1–6 + terrain awareness",
"TCAS RA: follow it, then report"],
quiz:[
{q:"MASTER WARNING is accompanied by:",o:["One chime","Two chimes","Three chimes","A continuous horn"],a:2,e:"Three chimes; MASTER CAUTION has one."},
{q:"Which is NOT a take-off warning horn condition?",o:["Parking brake set","Condition lever at 900","Autofeather not selected","Spoilers extended"],a:2,e:"Autofeather is not part of the take-off configuration horn logic."},
{q:"The TOO LOW FLAPS alert depends on:",o:["The FMS landing data","The landing flap selector switch setting","Flap 35 only","The ED flap indication"],a:1,e:"The LFSS tells EGPWS the intended landing flap."},
{q:"Which caution comes on without a MASTER CAUTION?",o:["DC BUS","FUELING ON","HYD ISO VLV","ENG FUEL PRESS"],a:1,e:"FUELING ON lights during refuel/defuel only, without the master caution."}]
});
