Q4.ch({n:12,id:"flightcontrols",ata:"ATA 27",t:"Flight Controls",ref:"FCOM Vol 1 §12.8",
lead:"Ailerons are cable-operated and manual; elevators, rudder and roll spoilers are hydraulically powered (PFCS). Disconnect handles split the pilots' controls if something jams, and a stall protection system gives stick shaker and stick pusher.",
sections:[
{h:"Roll",b:[
"Each wing: one aileron and two roll spoilers (inboard and outboard).",
"The <b>co-pilot's wheel drives the ailerons</b> (cables, geared tab, ±17° for 70° of wheel). The <b>pilot's wheel drives the spoilers</b> (mechanical input, hydraulic PCUs). Normally the two systems are linked.",
"Inboard spoilers on No. 1, outboard spoilers on No. 2. SPLR 1 / SPLR 2 PUSH OFF switchlights depressurize a jammed pair.",
"<b>ROLL DISC</b> handle (pull and turn 90°): separates the systems after a jam; the pilot with the free wheel keeps roll control.",
"Aileron trim and centering unit; a ground-adjustable tab on the right aileron.",
"<b>Ground spoilers</b>: lift-dump valves in series in each spoiler system; both must open before the spoilers extend on the ground."]},
{h:"Pitch",b:[
"Two elevators, each driven by <b>three PCUs</b>: outboard (No. 1), centre (No. 2), inboard (No. 3 standby).",
"Left column → left elevator, right column → right elevator, through two independent cable runs, normally coupled.",
"<b>PITCH DISCONNECT</b> handle (pull and turn 90°) separates them after a jam; the pilot with the free column keeps pitch control of one elevator.",
"Pitch trim by two trim actuators (autopilot or trim switches); trim position on the centre console.",
"Artificial elevator feel is scheduled by a flight-control computer (FCECU) using airspeed."]},
{h:"Yaw",b:[
"Fore rudder driven by two PCUs: lower (No. 1) and upper (No. 2); either alone gives control. Trailing rudder follows at twice the deflection.",
"<b>Rudder travel limiter</b> linked to the flap lever: flap 0 → fore rudder ±12°; flap 5 or more → ±18°.",
"Yaw damper through the feel and trim unit; always engaged with the autopilot."]},
{h:"Flaps",b:[
"Single-slotted Fowler flaps, inboard and outboard, driven by screw jacks from one flap power unit on <b>No. 1</b> hydraulics, controlled by a flap control unit (FCU).",
"Gates: <b>0, 5, 10, 15, 35°</b>. Lift the trigger to move between gates.",
"Moving the flaps from 0 turns on the standby hydraulic pump and the PTU automatically.",
"Cautions: FLAP POWER, FLAP DRIVE."]},
{h:"Cautions to know",b:[
"<b>PITCH TRIM</b>, <b>ELEV FEEL</b>, <b>RUD CNTRL</b>, <b>SPLR OUTBD</b>: together with an <b>IAS MISMATCH</b> message when the two airspeeds differ by more than 17 kt.",
"<b>ELEVATOR ASYMMETRY</b> and <b>ELEVATOR PRESS</b>: reduce speed below <b>200 kt</b>.",
"Trim switch stuck for 3 s: ELEVATOR TRIM SHUTOFF lights with a clicking aural; push it."]},
{h:"Gust lock",p:["The CONTROL LOCK lever (ahead of the power levers) locks the ailerons in neutral and limits power-lever travel, so take-off power cannot be set with it ON. Elevators and rudder are held by trapped hydraulic pressure in their actuators."]},
{h:"Stall protection",b:[
"Two stall protection modules use AOA (both vanes), flap position, Mach, torque/lever angles and the icing status.",
"Stick shaker on each column; it disconnects the autopilot. The stick pusher uses the average of the two AOA vanes.",
"Daily test: STALL WARN switch to TEST 1 and TEST 2, each held more than 10 s.",
"Selecting icing mode (PROPS ON / REF SPEEDS INCR) lowers the warning angle: fly the increased speeds."]}
],
keys:[
"Captain wheel = <b>spoilers</b> · co-pilot wheel = <b>ailerons</b>",
"Elevator PCUs: outboard No. 1 · centre No. 2 · inboard No. 3 standby",
"Rudder: lower PCU No. 1 · upper No. 2 · ±12° flap 0, ±18° flap ≥ 5",
"Flaps 0/5/10/15/35, on <b>No. 1</b> hydraulics",
"ROLL DISC / PITCH DISC: pull and turn 90°; the free side keeps control",
"IAS mismatch > <b>17 kt</b> → PITCH TRIM, ELEV FEEL, RUD CNTRL, SPLR OUTBD"],
quiz:[
{q:"Which control does the captain's hand wheel operate directly?",o:["Ailerons","Roll spoilers","Both, always","Rudder trim"],a:1,e:"The pilot's wheel drives the spoilers, the co-pilot's wheel the ailerons; they are normally interconnected."},
{q:"Maximum fore-rudder deflection with flap 0:",o:["±8°","±12°","±18°","±24°"],a:1,e:"±12° at flap 0, ±18° with flap 5 or more."},
{q:"Which PCU on each elevator is powered by No. 3 hydraulics?",o:["Outboard","Centre","Inboard","None"],a:2,e:"The inboard PCU is the No. 3 standby unit."},
{q:"Flap positions available:",o:["0, 5, 10, 15, 35","0, 5, 15, 25, 35","0, 10, 20, 30, 40","0, 8, 15, 25, 35"],a:0,e:"Five gates: 0, 5, 10, 15 and 35°."},
{q:"ELEVATOR PRESS caution. What speed limit applies?",o:["Below 160 kt","Below 200 kt","Below 245 kt","No limit"],a:1,e:"Reduce airspeed below 200 kt."},
{q:"After a roll control jam and ROLL DISC is pulled, who has roll control?",o:["Always the captain","Always the co-pilot","The pilot with the free wheel","Nobody; use rudder"],a:2,e:"Separating the systems leaves the free wheel's surfaces working."}]
});
