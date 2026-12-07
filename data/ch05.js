Q4.ch({n:5,id:"apu",ata:"ATA 49",t:"Auxiliary Power Unit (APU)",ref:"FCOM Vol 1 §12.19",
lead:"The optional APU is a small gas turbine in the tail cone that gives 28 V DC and bleed air on the ground only. Its FADEC starts, runs and protects it automatically.",
sections:[
{h:"Installation",b:[
"Titanium tail cone and firewall replace the composite tail cone; access through two clamshell doors underneath.",
"Air intake on the right rear fuselage; exhaust through an ejector pointing upward. The exhaust ejector also ventilates the compartment.",
"<b>Ground use only</b>: the APU cannot be operated in flight."]},
{h:"Fuel and starting",b:[
"Fuel from the <b>left collector bay</b> through an APU shut-off valve, which opens with the APU PWR switchlight.",
"28 V DC starter-generator on the APU gearbox. Start power comes from the aircraft batteries (2 × 40 Ah) or external DC power.",
"The starter stays engaged up to about 50% APU speed. RUN shows when the generator is available."]},
{h:"Bleed air and generator",b:[
"BL AIR switchlight opens the APU bleed valve (green OPEN) to supply the packs. APU bleed also holds the aft outflow safety valve open on the ground.",
"GEN switchlight connects the APU generator to the DC system. It can assist an engine start in parallel with the batteries."]},
{h:"APU fire protection",b:[
"A detection loop above the APU, active whenever the right essential DC bus is powered.",
"Fire indications: red FIRE light on the fire panel, flashing MASTER WARNING and CHECK FIRE DET, amber BTL ARM.",
"<b>Automatic</b>: the APU shuts down and the bottle discharges after <b>7 seconds</b>. If it does not, BTL ARM stays on and the crew uses the guarded EXTG switchlight."]},
{h:"Shutdown and limits",b:[
"Normal shutdown: close BL AIR, GEN off, then push PWR.",
"The FADEC shuts the APU down for faults such as start or acceleration failure.",
"Check the AFM supplement for ambient temperature limits (for example with a cooling duct removed or an inlet louvre installed)."]}
],
keys:[
"APU = <b>ground only</b>: 28 V DC + bleed air",
"Fuel from the <b>left</b> collector bay",
"APU fire: automatic shutdown + bottle after <b>7 s</b>; manual EXTG as backup",
"Shutdown order: BL AIR off → GEN off → PWR"],
quiz:[
{q:"Can the Q400 APU be used in flight?",o:["Yes, for electrical power only","Yes, below 15,000 ft","No, ground only","Only for engine restart"],a:2,e:"The Q400 APU is for ground operation only."},
{q:"The APU is fed from:",o:["Right collector bay","Left collector bay","A separate APU tank","Either tank, selectable"],a:1,e:"From the left wing collector bay via the APU shut-off valve."},
{q:"After an APU fire is detected, the bottle discharges:",o:["Only when the crew pushes EXTG","Automatically after 7 s","Immediately","After 30 s"],a:1,e:"The APU shuts down and the agent discharges automatically after 7 seconds."},
{q:"Correct APU shutdown sequence:",o:["PWR, then GEN, then BL AIR","BL AIR off, GEN off, then PWR","GEN off, PWR, BL AIR","Any order"],a:1,e:"Close bleed air, select the generator off, then push PWR."}]
});
