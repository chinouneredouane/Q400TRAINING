Q4.ch({n:3,id:"pressurization",ata:"ATA 21",t:"Pressurization",ref:"FCOM Vol 1 §12.2.2 · AOM 1",
lead:"An electric aft outflow valve controls cabin pressure automatically. Two safety valves (aft and forward) protect against over- and negative pressure; the forward one is also used for smoke removal and emergency control.",
sections:[
{h:"Valves",b:[
"<b>Aft outflow valve</b> (aft pressure dome): electrically operated, used in AUTO and MAN, and for DUMP.",
"<b>Aft safety valve</b> (aft dome): positive and negative pressure relief. It is held open on the ground when an engine is running or the APU bleed is on.",
"<b>Forward safety (outflow) valve</b> (forward bulkhead): emergency pressure control with the FWD OUTFLOW knob, and flight-deck smoke removal."]},
{h:"Limits",b:[
"Normal maximum differential (controller): <b>5.46 psi</b>, giving about <b>8,000 ft cabin at 25,000 ft</b>.",
"Safety valve relief: <b>5.8 ± 0.15 psi</b>. AOM maximum differential limit 5.95 psid.",
"Negative pressure relief: <b>−0.5 psi</b>.",
"Maximum differential for taxi, take-off and landing: <b>0.5 psid</b>.",
"<b>CABIN PRESS</b> warning when cabin altitude exceeds about <b>9,800 ft</b>."]},
{h:"Automatic sequence",b:[
"Power-up self-test: the FAULT light on the pressure panel comes on briefly.",
"<b>Ground</b>: power levers below 60° → outflow valve fully open, no pressurization.",
"<b>Take-off</b>: power levers above 60° → the valve leaves the fully open position and modulates through the take-off (including a take-off-abort sequence); after lift-off it holds the scheduled pressure.",
"<b>Climb, cruise, descent</b>: the controller follows its schedule. A high-rate descent schedule starts automatically when needed.",
"<b>Landing</b>: set the landing field elevation. Set higher than actual → lands unpressurized. Set lower → lands slightly pressurized and then bleeds off.",
"Taking off with bleeds off closes the aft outflow and aft safety valves to hold any pressure available."]},
{h:"Manual, emergency and dump",b:[
"<b>MAN</b>: the AUTO/MAN/DUMP switch to MAN, then hold the toggle to INCR or DECR (cabin altitude) while watching the cabin rate.",
"<b>DUMP</b>: opens the outflow valve to depressurize.",
"<b>FWD OUTFLOW knob</b>: regulates pressure through the forward safety valve if the aft valve is unserviceable, and removes smoke from the flight deck.",
"Loss of both packs → depressurization → descend per QRH; emergency ram air ventilates (Chapter 2)."]}
],
keys:[
"Controller max ΔP <b>5.46 psi</b> = cabin <b>8,000 ft at FL250</b>",
"Safety valves relieve at <b>5.8 psi</b>, negative relief <b>−0.5 psi</b>",
"<b>CABIN PRESS</b> warning above about <b>9,800 ft</b> cabin",
"Max ΔP for taxi, take-off, landing <b>0.5 psid</b>",
"Power levers < 60° on the ground → outflow valve fully open"],
quiz:[
{q:"Cabin altitude at FL250 with the normal maximum differential:",o:["6,000 ft","8,000 ft","10,000 ft","12,000 ft"],a:1,e:"5.46 psi gives about 8,000 ft cabin at 25,000 ft."},
{q:"The CABIN PRESS warning comes on above a cabin altitude of about:",o:["8,000 ft","9,800 ft","12,500 ft","14,000 ft"],a:1,e:"About 9,800 ft cabin altitude."},
{q:"Which valve is used to remove smoke from the flight deck?",o:["Aft outflow valve","Aft safety valve","Forward safety valve (FWD OUTFLOW)","Ram-air check valve"],a:2,e:"The forward safety valve, controlled by the FWD OUTFLOW knob."},
{q:"If the landing field elevation set is higher than the actual field elevation:",o:["The aircraft lands pressurized","The aircraft lands unpressurized","The FAULT light comes on","The outflow valve closes"],a:1,e:"The cabin reaches the set (higher) altitude first, so it lands unpressurized."},
{q:"On the ground with power levers below 60°, the aft outflow valve is:",o:["Fully closed","Modulating","Fully open","Controlled manually only"],a:2,e:"It is held fully open to prevent pressurization on the ground."}]
});
