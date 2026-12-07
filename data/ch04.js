Q4.ch({n:4,id:"hydraulics",ata:"ATA 29",t:"Hydraulics",ref:"FCOM Vol 1 §12.10",
lead:"Three independent main systems at 3000 psi (No. 1 left, No. 2 right, No. 3 backup for the elevators) plus a hand-pump system to lower the main gear. No fluid is ever shared between systems.",
sections:[
{h:"Who powers what",b:[
"<b>No. 1 (left engine EDP)</b>: flaps, rudder lower PCU, inboard roll spoilers, elevator outboard PCUs, main-wheel brakes and anti-skid, and the PTU motor.",
"<b>No. 2 (right engine EDP)</b>: landing gear, nose-wheel steering, outboard roll spoilers, emergency/parking brake, rudder upper PCU, elevator centre PCUs.",
"<b>No. 3 (DC motor pump + accumulator)</b>: the inboard PCU of each elevator, only when No. 1 and/or No. 2 is lost, or after a dual engine failure.",
"<b>Alternate (hand pump)</b>: lowers and locks the main gear when No. 2 is not available."]},
{h:"No. 1 and No. 2 systems",b:[
"Each has an engine-driven pump (EDP), a reservoir in its nacelle pressurized by system pressure (about 55 psi suction to the pump), a firewall shut-off valve and a fuel-cooled heat exchanger in the tank.",
"Normal pressure <b>3000 psi</b>. Pressure and quantity for all three systems appear on the MFD (SYS page).",
"<b>Firewall shut-off valve</b> closes when the PULL FUEL/HYD OFF handle is pulled. Green HYD light = open, white = closed (fire panel).",
"<b>Isolation valves</b>: if fluid quantity becomes too low, the valve closes and <b>#1 / #2 HYD ISO VLV</b> caution comes on. Only essential users (elevators, rudder) stay powered."]},
{h:"Standby pump, priority valve and PTU",b:[
"<b>Standby hydraulic pump</b>: AC motor pump on <b>No. 1</b>, powered by the <b>right</b> variable-frequency AC bus. Selected ON for take-off and landing; also runs automatically, for example after a No. 1 engine failure. Automatic running does not light the green ON segment.",
"<b>Priority valve</b> (No. 1): if pressure drops below about <b>2100 psi</b> under high demand, it cuts the flaps and the PTU, keeping elevators, rudder, inboard spoilers and brakes.",
"<b>Power Transfer Unit (PTU)</b>: No. 1 pressure drives a motor that drives a pump in No. 2. It is a backup for <b>No. 2</b> (gear, steering) when the No. 2 EDP is lost. Fluid is never transferred; No. 2 must still have fluid. Selected ON for take-off and landing per the procedures."]},
{h:"No. 3 system",p:[
"No. 3 is a separate system in the tail, with a DC motor pump that keeps an accumulator charged. In normal flight it waits on standby with its isolation valve closed. It opens automatically when No. 1 and/or No. 2 pressure is lost, powering the two inboard elevator PCUs. It can also be opened by the crew with the <b>HYD #3 ISOL VLV</b> switchlight. The <b>ELEVATOR PRESS</b> light comes on when No. 3 and a main system are powering the elevators together."]},
{h:"Alternate landing-gear extension",b:[
"Hand pump below a floor door next to the co-pilot seat; the handle is stowed behind the co-pilot seat.",
"Its own small reservoir in the nose (about 1 US quart).",
"Opening the door fully closes the gear selector valve and lets the handle be fitted. Pumping drives the main gear actuators to down-lock. The nose gear free-falls with the release handle (see Chapter 16)."]}
],
keys:[
"Main systems <b>3000 psi</b>; 3 main + 1 hand-pump system; fluids never mix",
"No. 1 = <b>flaps</b>, brakes, rudder lower, inboard spoilers · No. 2 = <b>gear, steering</b>, park brake, rudder upper, outboard spoilers",
"No. 3 = <b>elevators only</b> (inboard PCUs), automatic on loss of No. 1 and/or No. 2",
"Standby pump backs up <b>No. 1</b> (right AC bus) · PTU backs up <b>No. 2</b> using No. 1 pressure",
"Priority valve below about <b>2100 psi</b> sheds flaps and PTU",
"Low quantity → isolation valve closes → <b>HYD ISO VLV</b> caution"],
quiz:[
{q:"Which hydraulic system normally powers the landing gear?",o:["No. 1","No. 2","No. 3","Standby pump"],a:1,e:"No. 2 powers gear retraction/extension and nose-wheel steering."},
{q:"The PTU provides backup pressure to:",o:["No. 1, using No. 2 pressure","No. 2, using No. 1 pressure","No. 3, using No. 1 pressure","The brakes only"],a:1,e:"No. 1 pressure drives the PTU motor, which pressurizes No. 2 without fluid transfer."},
{q:"The standby hydraulic pump is powered by:",o:["The left DC bus","The right AC variable-frequency bus","The No. 3 accumulator","The APU"],a:1,e:"It is an AC motor pump on No. 1, supplied by the right 115 V variable-frequency AC bus."},
{q:"When the priority valve closes, which users lose No. 1 pressure?",o:["Elevators and rudder","Brakes","Flaps and PTU","Inboard spoilers"],a:2,e:"Below about 2100 psi the priority valve sheds the flaps and the PTU to protect the flight controls and brakes."},
{q:"No. 3 hydraulic system powers:",o:["The main gear alternate extension","The inboard elevator PCUs","The rudder","The nose-wheel steering"],a:1,e:"No. 3 is an elevator backup only, through the inboard PCU of each elevator."},
{q:"What does the HYD ISO VLV caution mean?",o:["Firewall valve closed","Low fluid quantity; the isolation valve has closed","PTU failed","Standby pump overheating"],a:1,e:"Low quantity closes the isolation valve so the remaining fluid serves only essential users."}]
});
