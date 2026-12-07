Q4.ch({n:10,id:"electrical",ata:"ATA 24",t:"Electrical",ref:"FCOM Vol 1 §12.5",
lead:"28 V DC from two engine starter/generators, two TRUs and three batteries, plus 115 V variable-frequency AC from two propeller-gearbox generators. An Electrical Power Control Unit (EPCU) reconfigures the buses automatically after a failure.",
sections:[
{h:"DC sources",b:[
"<b>Batteries</b>: MAIN and AUX, 24 V NiCad, 40 Ah, in the nose; STBY battery 17 Ah (40 Ah optional), in the tail or the nose if an APU is fitted. MAIN and AUX start the engines when there is no ground power. Battery temperature at least <b>−20 °C</b> before dispatch.",
"<b>Starter/generators</b> (one per engine, on the accessory gearbox): starter until the start ends, then generator above <b>50% NH</b> with the DC GEN switch ON. Output <b>28.5 V DC, 400 A</b> maximum, controlled by a GCU.",
"<b>Transformer rectifier units (TRUs)</b>, two in the nose: convert 115 V variable-frequency AC to 28 V DC, <b>300 A</b>, unregulated (26 to 29 V). Each normally powers its own secondary bus.",
"<b>APU starter/generator</b> (optional, ground use): feeds the right main feeder for APU start and DC supply."]},
{h:"DC buses (priority order)",b:[
"Left and right <b>essential</b> buses: always connected to the batteries with BATTERY MASTER ON, so flight-safety items keep power.",
"Left and right <b>main</b> buses: normally from the DC generators.",
"Left and right <b>secondary</b> buses: normally from the TRUs.",
"Four in-flight DC sources (2 generators + 2 TRUs) give strong fault tolerance: the EPCU closes bus ties to cover a lost source."]},
{h:"Bus faults",b:[
"<b>Main bus fault</b>: the EPCU stops the bus ties closing and the <b>DC BUS</b> caution comes on. After about 5 s it trips the generator on that side and locks out the battery contactors (DC GEN and battery cautions). Services on that main bus are lost. A cleared fault can be reset with BUS FAULT RESET.",
"<b>Secondary bus fault</b>: the TRU breaker trips. After about 7 s the secondary bus tie closes, the cross-tie fuse blows and isolates the fault. L or R TRU caution; that secondary bus is lost."]},
{h:"AC system",b:[
"Two <b>115 V, 45 kVA</b> variable-frequency generators on the propeller reduction gearbox, frequency <b>340 to 560 Hz</b> (it follows propeller speed).",
"Available with the condition levers out of START & FEATHER (MIN/850 to MAX/1020) and AC GEN switches ON.",
"Never paralleled. Each feeds its own AC bus; if one fails, the other takes both (#1 or #2 AC GEN caution).",
"AC users: ice-protection heaters, the standby hydraulic pump, galley, the TRUs and auxiliary fuel pumps."]},
{h:"External power and engine starting",b:[
"DC and AC ground power receptacles. AC external power (right forward fuselage) is checked by a protection unit before it can feed the buses.",
"Start modes: <b>battery start</b>, <b>generator-assisted</b> start (the running engine's generator in parallel with the batteries for the second start) and <b>DC external power</b> start.",
"A DC ground cart below 28 V will slowly discharge the batteries."]},
{h:"Indications",p:["Press ELEC on the ESCP to show the electrical page on the MFD: voltages, loads, battery temperatures and contactor states. Cautions include DC GEN, DC GEN HOT, TRU, TRU HOT, AC GEN, DC BUS and the battery lights."]}
],
keys:[
"DC: 2 generators <b>28.5 V / 400 A</b> + 2 TRUs <b>300 A</b> + MAIN/AUX <b>40 Ah</b> + STBY battery",
"Generator comes on line above <b>50% NH</b>",
"AC: 2 × <b>115 V 45 kVA</b> variable frequency <b>340–560 Hz</b>, never paralleled",
"Essential buses stay on the batteries with BATTERY MASTER ON",
"Battery temperature ≥ <b>−20 °C</b> for dispatch",
"Main bus fault → DC BUS caution, generator trip after about <b>5 s</b>"],
quiz:[
{q:"What drives the AC generators?",o:["Engine accessory gearbox","Propeller reduction gearbox","The APU","Ram-air turbine"],a:1,e:"They are on the propeller reduction gearbox, so AC frequency follows propeller speed."},
{q:"AC frequency range of the main generators:",o:["Fixed 400 Hz","340–560 Hz","50–60 Hz","800–1000 Hz"],a:1,e:"Variable frequency, 340 to 560 Hz."},
{q:"Normal source of the DC secondary buses:",o:["DC generators","Batteries","TRUs","APU generator"],a:2,e:"Each TRU powers its own secondary bus."},
{q:"A DC starter/generator switches to generator mode above:",o:["25% NH","50% NH","64% NH","80% NH"],a:1,e:"Above 50% NH after a successful start, with the DC GEN switch ON."},
{q:"After a main DC bus fault, the EPCU trips the generator on that side after about:",o:["1 s","5 s","7 s","30 s"],a:1,e:"About 5 seconds, then the batteries are locked out from the faulted bus."},
{q:"Minimum battery temperature for dispatch:",o:["−40 °C","−20 °C","0 °C","+5 °C"],a:1,e:"−20 °C or warmer, read on the electrical page."}]
});
