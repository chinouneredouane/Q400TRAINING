Q4.ch({n:21,id:"propellers",ata:"ATA 61",t:"Propellers",ref:"FCOM Vol 1 §12.22",
lead:"Each engine drives a six-blade Dowty R408 constant-speed, fully feathering propeller. A Propeller Electronic Control (PEC) sets the blade angle; hydraulic overspeed governing, autofeather and alternate feather give layered protection.",
sections:[
{h:"System parts",b:[
"<b>PEC</b> (dual channel): constant-speed governing, beta control, synchrophasing, autofeather logic and the AUPC.",
"<b>Pitch control unit (PCU)</b>: moves the pitch-change piston with high-pressure oil.",
"<b>HP oil pump and overspeed governor (OSG)</b>, and an electric <b>auxiliary feathering pump</b> with its own oil reserve in the reduction gearbox.",
"Counterweights on each blade make the natural twisting moment go toward <b>coarse (feather)</b> if oil pressure is lost."]},
{h:"Modes",b:[
"<b>Constant speed</b> (flight): the condition lever selects <b>1020, 900 or 850 RPM</b>; the PEC holds it by changing pitch.",
"<b>Beta</b> (FLT IDLE and below on the ground): the power lever sets the blade angle directly, through DISC to reverse.",
"<b>Overspeed</b>: if the propeller exceeds about <b>1071 RPM (105%)</b>, the OSG dumps HP oil and the blades coarsen.",
"<b>Synchrophasing</b>: in flight, when both speeds are close, the PEC holds a set phase angle between the propellers to cut cabin noise. Not active for take-off."]},
{h:"Autofeather and uptrim",b:[
"Selected for <b>take-off only</b> with the AUTOFEATHER switchlight: SELECT and A/F SELECT on the ED.",
"<b>ARM</b> when both torques exceed <b>50%</b> and both power levers are beyond <b>60° PLA</b>. <b>No ARM → reject the take-off.</b>",
"Trigger: failed engine torque below <b>25%</b> for <b>3 s</b> (both torque signals) → feather, the auxiliary feathering pump runs about 30 s, and the other side's autofeather disarms.",
"<b>Uptrim</b> (NTOP → MTOP, about +10%) is commanded to the good engine on autofeather, or when the failed engine's torque falls below 25% or NP below 80% with the lever in the rating detent.",
"Disarm: autofeather switch OFF, a power lever to FLT IDLE, or the other propeller has autofeathered.",
"Caution: switching AUTOFEATHER OFF before the condition lever reaches FUEL OFF can let the propeller unfeather."]},
{h:"Alternate and manual feathering",b:[
"<b>ALT FTHR</b> switchlight: with the condition lever at START/FEATHER or FUEL OFF, runs the auxiliary feathering pump (opposite secondary DC bus, 30 s timer) to feather through a backup valve, independent of the normal control.",
"<b>Manual</b>: condition lever to START & FEATHER, then FUEL OFF.",
"Without autofeather, a failed engine's propeller winds down to about <b>770–850 RPM</b> with the lever in the detent, creating high drag."]},
{h:"AUPC",p:["The Automatic Underspeed Protection Circuit guards against a failure that drives the blades coarse. Armed with power lever at or above FLT IDLE, condition lever above START & FEATHER and torque above 50%. It triggers if NP drops below <b>816 RPM</b> with torque above 50% for 1 s, drives the blades fine, and latches on the overspeed governor (PEC caution). Autofeather has priority over AUPC."]}
],
keys:[
"Dowty R408, <b>6 blades</b>, counterweighted toward feather",
"Autofeather ARM: both torques > <b>50%</b> + PLA > <b>60°</b>; <b>no ARM = reject</b>",
"Autofeather: torque < <b>25%</b> for <b>3 s</b> → feather + uptrim of the good engine",
"Overspeed governor about <b>1071 RPM</b>",
"ALT FTHR needs condition lever at START/FEATHER or FUEL OFF"],
quiz:[
{q:"Autofeather ARM requires:",o:["Torque > 25% and PLA > 45°","Both torques > 50% and both PLA > 60°","Condition levers at 1020 only","Airborne"],a:1,e:"Both engine torques above 50% and both power levers beyond 60° PLA."},
{q:"If A/F ARM does not appear during the take-off run:",o:["Continue, it arms later","Select MTOP","Reject the take-off","Select ALT FTHR"],a:2,e:"The FCOM states the take-off must be rejected."},
{q:"Autofeather triggers when the failed engine torque is below:",o:["10% for 1 s","25% for 3 s","50% for 3 s","25% immediately"],a:1,e:"Below 25% on both torque signals for at least 3 seconds."},
{q:"After an autofeather, the operating engine:",o:["Keeps NTOP","Uptrims to MTOP","Goes to MCP","Goes to flight idle"],a:1,e:"Uptrim increases it by about 10%, from NTOP to MTOP."},
{q:"ALT FTHR works when:",o:["Any time","The condition lever is at START/FEATHER or FUEL OFF","Only on the ground","Only with autofeather armed"],a:1,e:"The auxiliary feathering pump is energized only with the condition lever at START/FEATHER or FUEL OFF."}]
});
