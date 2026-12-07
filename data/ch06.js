Q4.ch({n:6,id:"instruments",ata:"ATA 31/34",t:"Flight Instruments and Displays",ref:"FCOM Vol 1 §12.12.1",
lead:"Five identical LCD display units form the Electronic Instrument System (EIS): two PFDs, two MFDs and the Engine Display (ED). The Flight Data Processing System collects the sensor data, and an integrated standby instrument backs everything up.",
sections:[
{h:"The five displays",b:[
"<b>PFD 1 / PFD 2</b> (outboard): flight mode annunciator, speed tape, attitude (EADI), altitude, vertical speed (IVSI), HSI and radio altitude.",
"<b>MFD 1 / MFD 2</b> (inboard): NAV page (map, weather radar, terrain, TCAS) or SYS pages (electrical, engine, fuel, doors). A permanent-data area shows flight controls, flaps and hydraulics.",
"<b>ED</b> (centre): engine parameters, fuel, SAT, ice and fuel advisories, A/F ARM, BLEED, power derate.",
"Sources: two air data computers (ADC), two AHRS, plus a standby air data and attitude source."]},
{h:"Colour code",b:[
"<b>Red</b>: warning, immediate action (red-line exceedance, VMO, TCAS RA).",
"<b>Yellow (amber)</b>: caution, action will be needed (mismatch, AFCS caution, yellow-line exceedance, TCAS TA).",
"<b>White</b>: actual values, legends, AFCS armed modes.",
"<b>Green</b>: active modes and functions.",
"<b>Cyan</b>: pilot-selected values: heading, course, altitude, speed and torque bugs, baro and DH.",
"<b>Magenta</b>: flight director, VOR/ILS/DME and FMS data, TCAS other traffic."]},
{h:"Control panels",b:[
"<b>ICP</b> (index control panel) per side: speed bugs, BARO (push for STD), DH/MDA.",
"<b>EFCP</b> (EFIS control panel) per side: bearing sources, NAV source, map range and format, weather and terrain overlays.",
"<b>ESCP</b> (ESID control panel): MFD 1/MFD 2 page selection, system pages (ELEC, ENG, FUEL, DOORS, ALL), AHRS and ADC source reversion."]},
{h:"Display failures and reversion",b:[
"A failed PFD or ED can be shown on the adjacent MFD with the ESCP selector; the failed unit then blanks (auto shutdown).",
"The ED reverts <b>automatically to MFD 1</b> if it fails for more than 1 s with MFD 1 on NAV or SYS and IAS above 50 kt.",
"On battery power only, the MFD 1 reversion and the ALL pushbutton are still available."]},
{h:"Standby instruments",b:[
"<b>Integrated Standby Instrument (ISI)</b>: attitude, airspeed tape, altitude tape, slip and VMO on one independent screen. It aligns for about 90 s on the ground; its attitude must agree with both PFDs within ±1°.",
"Standby magnetic compass on the windshield centre post, with its correction card.",
"Radio altimeter data goes to the PFDs, AFCS, stall protection, GPWS and TCAS."]}
],
keys:[
"5 DUs: PFD 1, MFD 1, ED, MFD 2, PFD 2, all interchangeable",
"Red = warning · amber = caution · green = active · white = armed/actual · cyan = selected · magenta = FD/nav/FMS",
"ED fails → automatic reversion to <b>MFD 1</b> (after 1 s, above 50 kt)",
"ISI = standby attitude + speed + altitude; aligns in about 90 s"],
quiz:[
{q:"What colour shows a pilot-selected value such as selected heading?",o:["White","Green","Cyan","Magenta"],a:2,e:"Cyan is used for pilot-selectable parameters and bugs."},
{q:"AFCS armed modes are shown in:",o:["Green","White","Cyan","Amber"],a:1,e:"Armed = white; active = green."},
{q:"If the Engine Display fails in flight, its image goes automatically to:",o:["MFD 2","MFD 1","PFD 1","Nowhere; select manually"],a:1,e:"Automatic reversion to MFD 1 after 1 second (MFD 1 on NAV or SYS, IAS above 50 kt)."},
{q:"Which instrument gives standby attitude, airspeed and altitude?",o:["The ED","The ISI","The magnetic compass","MFD 2"],a:1,e:"The Integrated Standby Instrument."}]
});
