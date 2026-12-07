Q4.ch({n:13,id:"fuel",ata:"ATA 28",t:"Fuel",ref:"FCOM Vol 1 §12.9 · AOM 1.11.6",
lead:"Two integral wing tanks, each feeding its own engine. There is no engine crossfeed: an imbalance is corrected only by tank-to-tank transfer.",
sections:[
{h:"Tanks",b:[
"Two integral (wet) wing tanks, No. 1 left and No. 2 right, from the fuselage to just inboard of the ailerons.",
"Each tank has a <b>surge bay</b> (outboard), the <b>main tank</b> and a <b>collector bay</b> that keeps the engine supplied in any attitude.",
"Usable capacity <b>2659 kg per tank</b> (5862 lb), about 5318 kg in total.",
"The left tank also feeds the optional APU."]},
{h:"Engine feed",b:[
"Scavenge ejector pumps keep the collector bay full; a <b>primary ejector pump</b>, driven by high-pressure motive flow from the engine pump, supplies low-pressure fuel to the engine.",
"An <b>AC auxiliary pump</b> (variable frequency) in each collector bay is the backup boost source: used for take-off and landing, and whenever the primary ejector gives too little pressure (TANK 1 / TANK 2 AUX PUMP switchlights).",
"Low pressure at the engine pump inlet gives <b>#1 / #2 ENG FUEL PRESS</b> caution.",
"The engine feed shut-off valve closes when the PULL FUEL/HYD OFF handle is pulled.",
"Fuel is filtered and heated by the fuel/oil heat exchanger before the FMU. A clogged filter is bypassed with a <b>FUEL FLTR BYPASS</b> caution."]},
{h:"Transfer and imbalance",b:[
"Tank-to-tank transfer only, with the TRANSFER switch: the <b>donor tank's auxiliary pump</b> runs and the transfer valves open. <b>No crossfeed</b>.","Transfer stops when deselected, or automatically when the receiving tank is full. It is not possible while FUELING ON is lit.",
"Maximum imbalance <b>272 kg (600 lb)</b>. Above that, a yellow <b>BALANCE</b> message flashes above the FUEL legend on the ED and the quantity pointer turns yellow.",
"Correct the imbalance by transferring from the heavy tank to the light one, and remember to stop it."]},
{h:"Quantity indication",b:[
"A fuel quantity computer uses <b>nine capacitance probes</b> per tank. Quantity is shown on the ED and on the MFD fuel page.",
"Magnetic dipsticks allow a ground check.",
"Fuel flow per engine on the ED in kg/h."]},
{h:"Refuelling",b:[
"Single-point pressure refuelling panel under the right (No. 2) nacelle; gravity refuelling through overwing caps is also possible.",
"DC power is needed. With the panel door open and power on, the <b>FUELING ON</b> caution is lit.",
"PRESELECT REFUEL stops automatically at the preset quantity. Closing the panel door closes the refuel/defuel valve.",
"Refuelling pressure: maximum <b>50 psi</b> (about 125 US gal/min), minimum 20 psi.",
"Defuel: PRESELECT DEFUEL stops at the preset quantity; the auxiliary pump assists if AC power is available."]}
],
keys:[
"2 tanks × <b>2659 kg</b> usable · surge bay, main tank, collector bay",
"<b>No crossfeed</b>: transfer tank to tank only",
"Max imbalance <b>272 kg</b> → flashing BALANCE message",
"Primary ejector pump normally, AC auxiliary pump as backup",
"Refuel pressure max <b>50 psi</b>, min 20 psi"],
quiz:[
{q:"Can the left tank feed the right engine on the Q400?",o:["Yes, through crossfeed","No, only tank-to-tank transfer is available","Only on the ground","Only with the APU running"],a:1,e:"There is no crossfeed; fuel can only be transferred between tanks."},
{q:"Maximum fuel imbalance between main tanks:",o:["136 kg","272 kg","453 kg","600 kg"],a:1,e:"272 kg (600 lb). The ED shows a flashing BALANCE message above it."},
{q:"Usable fuel per tank:",o:["2159 kg","2659 kg","2959 kg","3200 kg"],a:1,e:"2659 kg (5862 lb) per tank."},
{q:"What normally supplies fuel pressure from the collector bay to the engine?",o:["AC auxiliary pump","Primary ejector pump","Gravity only","DC boost pump"],a:1,e:"The primary ejector pump, driven by motive flow; the AC auxiliary pump is the backup."},
{q:"FUELING ON caution means:",o:["Transfer in progress","Refuel panel door open with power on","Fuel filter bypass","Fuel low"],a:1,e:"It is on while the refuel/defuel panel door is open with electrical power."}]
});
