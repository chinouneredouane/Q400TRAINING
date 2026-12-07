Q4.ch({n:14,id:"autoflight",ata:"ATA 22",t:"Autoflight (AFCS)",ref:"FCOM Vol 1 §12.3 · AOM 1.11.12",
lead:"The AFCS gives flight director guidance, autopilot, yaw damper and automatic pitch trim from two Flight Guidance Modules (FGMs), controlled on the Flight Guidance Control Panel (FGCP) and shown on the PFD flight mode annunciator.",
sections:[
{h:"Components",b:[
"One <b>FGCP</b> on the glareshield; two <b>FGMs</b> (FGM 1 master, FGM 2 slave; FGM 2 takes over if FGM 1 fails).",
"Two autopilot servo actuators (pitch, roll) and one yaw-damper actuator.",
"On the wheels: AP DIS switches and <b>TCS</b> (Tactile Control Steering) switches. GA buttons on the power levers.",
"Only FGM 1 commands are coupled to the autopilot. If either FGM fails, the AP disengages and cannot be re-engaged."]},
{h:"Flight director modes",b:[
"Lateral basic: ROLL HOLD (bank above 6°), WING LVL, HDG HOLD. Selected: HDG SEL, NAV (VOR or <b>LNAV</b> with the FMS), VOR APP, LOC, back course, APPR (LOC + GS).",
"Vertical: PITCH HOLD (basic), <b>IAS</b>, <b>VS</b>, <b>ALT</b> (hold), <b>ALT SEL</b> (capture a preset altitude), <b>VNAV</b> (only with LNAV active), GS, and GA.",
"IAS and VS targets are changed with the pitch wheel on the FGCP or with TCS.",
"Armed modes show in white, active modes in green, on the FMA at the top of each PFD.",
"<b>GA</b> button: disconnects the AP, commands <b>10° nose up</b> and wings level, and disarms all armed modes."]},
{h:"Autopilot",b:[
"AP button on the FGCP. Engaging the AP also engages the yaw damper. AP and YD cannot be engaged beyond ±45° bank; the AP also not beyond ±20° pitch.",
"<b>TCS</b>: hold the switch to fly by hand with the AP engaged, then release to resume with the new attitude or target.",
"Automatic disconnection: red AP DISENGAGE lights on the glareshield and a continuous aural tone, cancelled with an AP DIS switch. A manual disconnection shows AP DISENGAGED on the PFD for 5 s.",
"AP INHIBIT = blocked by an external condition; AP FAIL or AP/YD FAIL = internal AFCS failure."]},
{h:"Trim and yaw damper",b:[
"With the AP engaged, the AFCS trims pitch to unload the servo. An amber MISTRIM (TRIM NOSE UP/DN or TRIM L/R WING DN) asks the crew to check trim before disconnecting.",
"<b>Flap auto pitch trim</b> reduces the stick force during flap changes when flying by hand.",
"Yaw damper: damps Dutch roll and coordinates turns; authority limited to <b>±4.5°</b> of rudder by mechanical stops."]},
{h:"Key AOM limitations (check your AFM)",b:[
"AP approaches approved to <b>CAT I</b> limits only.",
"Minimum height to engage the AP after take-off or go-around: <b>1000 ft AGL</b>.",
"Disengage the AP at or above <b>200 ft AGL</b> on precision and non-precision approaches.",
"No AP approach with an engine inoperative (disengage at or above 1000 ft AGL). Flap 35° not allowed in APPR with the AP engaged.",
"Glideslope 2.5° to 4°. AP off in severe icing and severe turbulence."]}
],
keys:[
"2 FGMs: FGM 1 master; either FGM failure → AP off and unavailable",
"GA button = AP off, <b>10° pitch up</b>, wings level",
"AP engage minimum <b>1000 ft AGL</b> after take-off/GA · disengage ≥ <b>200 ft AGL</b> on approach",
"No AP approach on one engine · no flap 35 in APPR with AP",
"Yaw damper authority <b>±4.5°</b> rudder"],
quiz:[
{q:"What does pressing a GA button do?",o:["Engages the autopilot in GA","Disconnects the AP and commands 10° pitch up, wings level","Sets MTOP","Arms LNAV"],a:1,e:"The AP disengages, the FD commands 10° nose up and wings level, armed modes are cleared."},
{q:"Minimum height for autopilot engagement after take-off:",o:["400 ft AGL","500 ft AGL","1000 ft AGL","1500 ft AGL"],a:2,e:"1000 ft AGL after take-off or go-around."},
{q:"VNAV can be active only when:",o:["ALT SEL is armed","LNAV is active","The AP is off","IAS is active"],a:1,e:"VNAV needs LNAV (NAV with FMS) active."},
{q:"An automatic AP disconnection is shown by:",o:["Amber message only","Red AP DISENGAGE lights and a continuous tone","Master caution","Nothing"],a:1,e:"Red glareshield lights and a continuous aural, cancelled with AP DIS."},
{q:"With an engine inoperative, an AP-coupled approach is:",o:["Allowed to 200 ft","Allowed to CAT I minima","Not allowed","Allowed with flap 35"],a:2,e:"An AP approach must not be started or continued with an inoperative engine."}]
});
