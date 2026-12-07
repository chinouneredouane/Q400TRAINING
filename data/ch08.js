Q4.ch({n:8,id:"comms",ata:"ATA 23",t:"Communications",ref:"FCOM Vol 1 §12.4",
lead:"The Audio and Radio Management System (ARMS) puts all radios, interphone and PA under two Audio and Radio Control Display Units (ARCDUs). A standby panel keeps VHF 1 working if both ARCDUs fail.",
sections:[
{h:"ARCDUs",b:[
"Two ARCDUs (captain, first officer) tune the COM and NAV radios and the transponder, set audio volumes and select the transmitter.",
"VHF 1 and VHF 2 can also be tuned from the FMS (MCDU). Eight preset channels are available for VHF.",
"<b>Microphone/interphone selector</b>: VHF 1, VHF 2, HF, AUX, SERV/INT, PA.",
"<b>EMER/NORM switch</b>: EMER gives a fixed, degraded audio configuration (red EMER on the display) if the audio system fails.",
"A radio that fails or loses power shows a red <b>FAIL</b> in its window and cannot be tuned."]},
{h:"Radios",b:[
"Up to three VHF transceivers; VHF 3 is often used for ACARS data (8.33 kHz capable).",
"<b>Standby control panel</b> for <b>VHF 1</b> when both ARCDUs have failed.",
"HF is optional.",
"ACARS sends and receives data messages (clearances, weather, company messages, aircraft data) when fitted."]},
{h:"Interphone and PA (PACIS)",b:[
"Flight interphone between the pilots and observer, service interphone to the ground crew, cabin interphone to the flight attendants.",
"PA from the flight deck to the cabin, with CALL and EMER call functions to the cabin crew."]},
{h:"Recorders and ELT",b:[
"<b>Cockpit voice recorder</b> (solid state): records the last <b>2 hours</b> of crew audio and the area microphone whenever the aircraft is powered.",
"<b>Flight data recorder</b>: records flight parameters from the integrated flight cabinet; an optional quick-access recorder copies the data for maintenance.",
"<b>ELT</b> in the dorsal fin: starts automatically on high g, or manually with the overhead switch. Transmits on <b>121.5 and 243.0 MHz</b> with its own battery, independent of aircraft power."]}
],
keys:[
"2 ARCDUs control everything; standby panel controls <b>VHF 1</b> only",
"EMER/NORM switch = audio emergency mode",
"Red FAIL in an ARCDU window = radio failed or unpowered",
"CVR: last <b>2 h</b> · ELT: <b>121.5 / 243.0 MHz</b>, own battery, dorsal fin"],
quiz:[
{q:"If both ARCDUs fail, which radio can still be controlled?",o:["VHF 2","VHF 1 from the standby panel","HF","None"],a:1,e:"The standby control panel tunes VHF COM 1."},
{q:"The CVR records the last:",o:["30 min","1 h","2 h","25 h"],a:2,e:"Two hours of flight-deck audio."},
{q:"ELT frequencies:",o:["121.5 and 243.0 MHz","118.0 and 136.975 MHz","406 MHz only","121.5 MHz only"],a:0,e:"121.5 MHz civil and 243.0 MHz military emergency frequencies."},
{q:"A red FAIL in a radio window of the ARCDU means:",o:["Frequency not valid","The radio has failed or has no power; tuning disabled","Squelch open","Transmitting"],a:1,e:"Tuning is disabled when the radio fails or loses 28 V DC."}]
});
