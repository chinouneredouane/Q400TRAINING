Q4.ch({n:19,id:"pneumatics",ata:"ATA 36",t:"Pneumatics (Bleed Air)",ref:"FCOM Vol 1 §12.2, §12.11, §12.19",
lead:"Compressed air comes from each engine and, on the ground, from the APU. It feeds the air-conditioning packs (and so pressurization) and, through a separate regulated circuit, the de-icing boots and door seals.",
sections:[
{h:"Sources",b:[
"<b>Engine bleed</b> to the packs: through each engine's <b>Nacelle Shut-Off Valve (NSOV)</b>, opened with the BLEED 1/2 switches and modulated by the ECS controller (ECU) to the MIN/NORM/MAX schedule.",
"<b>APU bleed</b> (ground): BL AIR switchlight; flow controlled by the pack flow control valve on an internal schedule.",
"<b>De-ice air</b>: taken from each engine's bleed port <b>independently of the BLEED switches</b>, regulated to 18 psi; left and right sides cross-connected by the BOOT AIR isolation valve."]},
{h:"Users",b:[
"Air-conditioning packs → cabin and flight deck air and pressurization (Chapters 2 and 3).",
"De-icing boots on the wings, tail and nacelle lips (Chapter 15).",
"Passenger door and aft baggage door inflatable seals.",
"The ejector that operates the aft safety valve of the pressurization system."]},
{h:"Bleed and power",b:[
"Bleed extraction costs engine power: the FADEC knows the ECS bleed state (single, dual or off) when it sets the rating.",
"For take-off with bleeds on, only <b>MIN</b> flow is allowed; BLEED shows on the ED. Performance data state whether they assume bleeds on or off.",
"Engine handling bleed-off valves (P2.2 and P2.7) are inside the engine for surge margin; they are not part of the aircraft bleed system."]},
{h:"Cautions",b:[
"<b>CABIN PACK HOT / FLT COMPT PACK HOT</b>: that pack is too hot and shuts down.",
"<b>CABIN DUCT HOT / FLT COMPT DUCT HOT</b>: supply duct too hot; the pack shuts down.",
"The caution stays on until the overheat clears and the pack switch is set OFF.",
"Single-pack operation runs at about 70% of the selected flow."]}
],
keys:[
"Engine bleed → <b>NSOV</b> (BLEED 1/2) → packs; ECU sets MIN/NORM/MAX",
"De-ice air does <b>not</b> depend on the BLEED switches; 18 psi, BOOT AIR NORM/ISO",
"Take-off with bleeds on: <b>MIN</b> only",
"PACK HOT / DUCT HOT → that pack shuts down"],
quiz:[
{q:"Which valve does the BLEED 1 switch control?",o:["The pack flow control valve","The No. 1 nacelle shut-off valve","The boot air isolation valve","The HP bleed-off valve"],a:1,e:"BLEED switches control the nacelle shut-off valves feeding the packs."},
{q:"With both BLEED switches OFF, are the de-icing boots still available?",o:["Yes","No","Only on the left side","Only from the APU"],a:0,e:"De-ice air comes from the engine bleed ports regardless of the BLEED switches."},
{q:"CABIN DUCT HOT caution:",o:["Only a warning, the pack keeps running","The related pack shuts down","Both packs shut down","The ram-air valve opens"],a:1,e:"The associated pack shuts down until the condition clears and the switch is cycled OFF."}]
});
