Q4.ch({n:2,id:"aircon",ata:"ATA 21",t:"Air Conditioning",ref:"FCOM Vol 1 §12.2.1",
lead:"Engine or APU bleed air is cooled by two air-cycle machines sharing one dual heat exchanger in the aft fuselage, then mixed with recirculated air and sent to two zones: flight deck and cabin.",
sections:[
{h:"Pack layout",b:[
"Two air-cycle machines (ACMs) with a <b>single primary and a single secondary heat exchanger</b>, in the aft equipment bay. This gives two-pack redundancy with one large heat exchanger.",
"Bleed air comes from the engines (BLEED 1 / BLEED 2 switches) or from the APU (BL AIR switchlight).",
"A ground-conditioned-air connection (standard 8-inch) on the lower right aft fuselage feeds the distribution ducts directly."]},
{h:"Controls",b:[
"<b>BLEED 1 / 2</b> switches: open or close bleed from each engine.",
"<b>BLEED selector MIN / NORM / MAX</b>: sets the flow the ECU asks from the engines. <b>MIN is the only setting allowed for take-off</b> with bleeds on; BLEED shows on the ED with NTOP or MTOP set.",
"<b>CABIN and FLT COMP PACKS</b>: OFF / MAN / AUTO, with a temperature selector for each zone. The cabin selector has an F/A position that hands cabin temperature to the flight attendant panel.",
"<b>RECIRC</b> fan switch: draws cabin air through a filter behind the aft baggage compartment and mixes it with pack air."]},
{h:"How it is controlled",b:[
"An Electronic Control Unit (ECU) with two digital channels and an analog backup controls the packs.",
"In AUTO, the ECU opens the pack flow control/shut-off valve (FCSOV), the turbine and bypass valves, and mixes warm bypass air with cold turbine air to reach the selected zone temperature.",
"With both engines running, the ECU balances flow by modulating the <b>nacelle shut-off valves</b>. With APU bleed, it controls flow with the pack FCSOV on its own schedule (the MIN/NORM/MAX knob does not apply).",
"If the pack FCSOV fails, it springs open so the ECS keeps working.",
"Selecting only one pack ON gives single-pack operation with the recirculation fan at low speed."]},
{h:"Loss of both packs: ram air",p:["If both packs are off, pressurization is lost. In unpressurized flight, outside ram air enters through a NACA vent in the dorsal fin and a check valve into the ducts downstream of the packs (emergency ram-air ventilation). See Chapter 3."]},
{h:"Avionics cooling",b:[
"Extraction cooling with three fans for the avionics rack, the five flight-deck LCDs and the wardrobe rack. Fully automatic.",
"Fans 1 and 2 run whenever the DC main bus is powered; if one fails, standby <b>fan 3</b> starts automatically."]}
],
keys:[
"Two ACMs, one shared dual heat exchanger, aft fuselage",
"Bleed selector <b>MIN</b> is the only setting allowed for take-off with bleeds on",
"Two zones: flight deck + cabin; F/A position hands cabin control to the cabin crew",
"Both packs lost → no pressurization → ram air through the dorsal-fin NACA vent",
"Avionics: 3 fans, fan 3 standby starts automatically"],
quiz:[
{q:"Which BLEED selector position is permitted for take-off with bleeds on?",o:["MIN","NORM","MAX","Any"],a:0,e:"MIN is the only selection permitted for take-off."},
{q:"How many air-cycle machines does the Q400 have?",o:["One","Two, with separate heat exchangers","Two, sharing one dual heat exchanger","Three"],a:2,e:"Two ACMs integrated with one primary and one secondary heat exchanger."},
{q:"If both packs are shut down in flight:",o:["Pressurization continues from the APU","Pressurization is lost; ram air can ventilate","The recirculation fan pressurizes the cabin","The forward safety valve pressurizes the cabin"],a:1,e:"No pack air means no pressurization; emergency ram air ventilates in unpressurized flight."},
{q:"Selecting the cabin temperature knob to F/A:",o:["Turns the cabin pack off","Gives cabin temperature control to the flight attendant panel","Selects full cold","Opens the ram-air valve"],a:1,e:"F/A enables the flight attendant's temperature control."}]
});
