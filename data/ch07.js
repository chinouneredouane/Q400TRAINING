Q4.ch({n:7,id:"navigation",ata:"ATA 34",t:"Navigation and FMS",ref:"FCOM Vol 1 §12.15 · AFM Supplement (FMS)",
lead:"Dual VOR/ILS, DME, ADF, marker, two AHRS and two air data units, Mode S transponders, weather radar and a Universal UNS-1 series FMS. Radios are tuned by the ARCDUs or automatically by the FMS.",
sections:[
{h:"Radio navigation",b:[
"<b>VOR/ILS</b> (NAV 1, NAV 2): VOR 108.00–117.95 MHz; localizer 108.10–111.95 MHz (odd tenths) with paired glideslope. Tuned on the ARCDU or by the FMS.",
"<b>DME 1/2</b>: slant range and ground speed on the PFD; <b>DME HOLD</b> keeps a station while the NAV frequency changes. DME data also feeds the FMS position.",
"<b>ADF 1/2</b>: bearing to NDBs; modes ADF, ANT, BFO and TEST.",
"Marker beacon receiver: outer, middle and inner markers on the PFD."]},
{h:"AHRS and air data",b:[
"Two AHRUs with flux valves give attitude and heading to the displays, AFCS and stall protection. AHRS control panel: SLAVED or DG mode.",
"If TAS is lost, the AHRU goes to <b>BASIC</b> mode (reduced attitude accuracy, green light on the AHRS panel).",
"A heading error in SLAVED mode can be cleared by selecting DG and then back to SLAVED.",
"Two air data units from two heated pitot-static probes and a dual-sensor temperature probe; a standby probe feeds the ISI. ADC and AHRS sources can be switched on the ESCP."]},
{h:"Transponder and weather radar",b:[
"Two Mode S transponders: one active, one standby. They report identity and altitude to ATC and to TCAS-equipped aircraft.",
"<b>Weather radar</b> (Honeywell Primus 660, X-band): green, yellow, red and magenta for increasing rainfall; ground mapping and target alert; shown on the MFD NAV page. Do not transmit on the ground near people or refuelling."]},
{h:"FMS (Universal UNS-1 series)",b:[
"MCDU on the centre console: 11-line colour screen, line select keys, function keys and a keyboard. Data is entered at the cursor with ENTER.",
"ON/DIM starts a self-test, then initialization: position, date and time, database check, flight plan, fuel and performance data.",
"Provides LNAV and VNAV guidance to the AFCS, radio auto-tuning and RNAV capability. RNAV and approach use follow the AFM FMS supplement.",
"Always cross-check the FMS against raw data (VOR/DME, ILS) and the published procedure."]}
],
keys:[
"VOR 108.00–117.95 · LOC 108.10–111.95 (odd tenths)",
"DME HOLD keeps the DME on the old station",
"AHRS: lost TAS → BASIC mode; DG then SLAVED clears a heading error",
"2 Mode S transponders (one active, one standby)",
"WX radar: green < yellow < red < magenta"],
quiz:[
{q:"Localizer frequencies are in which range?",o:["108.00–117.95 MHz, even","108.10–111.95 MHz, odd tenths","118.00–136.97 MHz","190–1750 kHz"],a:1,e:"Localizer 108.10 to 111.95 MHz on odd tenths, paired with a glideslope."},
{q:"An AHRU loses TAS input. It reverts to:",o:["DG mode","BASIC mode","Fails completely","ATT only on the ISI"],a:1,e:"BASIC mode: reduced attitude accuracy, like a gimbaled gyro."},
{q:"DME HOLD is used to:",o:["Freeze the DME display","Keep the current DME station when a new NAV frequency is tuned","Hold a DME arc","Stop FMS DME updating"],a:1,e:"It keeps the DME station active while another frequency is selected."},
{q:"The heaviest rainfall on the Primus 660 radar is shown in:",o:["Red","Yellow","Magenta","White"],a:2,e:"Magenta is the highest intensity."}]
});
