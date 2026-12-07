/* Q400 STATION — extra depth for the system chapters (written from the Dash 8-Q400 systems notes).
   Each entry adds sections, key points and check questions to a chapter. Original training wording:
   always use the current approved AFM, FCOM, AOM and QRH. */
Q4.plus(2,{sections:[
{h:"Temperature control in detail",b:[
"<b>AUTO</b>: the ECU controls the <b>zone</b> temperature from the zone and duct sensors. Full COOL aims for about <b>15 °C</b>, full WARM about <b>27 °C</b>. In AUTO, ignore the duct temperature gauge.",
"<b>MAN</b>: the ECU controls the <b>duct</b> supply temperature, about <b>3 °C</b> (full cool) to <b>71 °C</b> (full warm). Use the duct gauge only as a trend, and watch the cabin. MAN is the backup for an AUTO failure.",
"<b>OFF</b> closes the pack flow-control/shutoff valve, the turbine shutoff valves and the bypass valves: the packs stop.",
"Flight-deck air quantity is also adjusted with the flow levers under each side window.",
"Cabin selector at <b>F/A</b>: the flight attendant panel takes cabin temperature and shows FA CONTROL ENABLED. Turn the knob out of F/A to take control back."]},
{h:"Cautions and the QRH (section 4)",b:[
"<b>#1 / #2 BLEED HOT</b>: bleed air from that engine is too hot. The QRH has separate drills for one light and for both lights.",
"<b>CABIN PACK HOT</b>, <b>FLT COMPT PACK HOT</b>: a pack outlet overheat. <b>CABIN DUCT HOT</b>, <b>FLT COMPT DUCT HOT</b>: a duct overheat in that zone. Combinations of these lights have their own QRH checklists.",
"Losing both packs leads to ram-air ventilation (see Chapter 3 and the QRH RAM VENTILATION drill).",
"With NORM or MAX bleed and NTOP set, BLEED shows <b>amber</b> on the ED: only MIN is allowed for take-off with bleeds on."]}],
keys:["AUTO controls zone temperature (≈15–27 °C); MAN controls duct temperature (≈3–71 °C)"],
quiz:[
{q:"With PACKS in AUTO and the temperature selector at full COOL, the ECU aims for a zone temperature of about:",o:["3 °C","15 °C","21 °C","27 °C"],a:1,e:"AUTO regulates the compartment between about 15 °C (full cool) and 27 °C (full warm)."},
{q:"In MAN, what does the temperature selector control?",o:["Zone temperature","Duct supply temperature","Bleed flow","Recirculation fan speed"],a:1,e:"MAN controls duct temperature (about 3 to 71 °C); the zone temperature has to be watched by the crew."},
{q:"In AUTO, the duct temperature gauge should be:",o:["Kept below 40 °C by the crew","Disregarded","Used to set the knob","Checked every 15 minutes"],a:1,e:"In AUTO the ECU works from the zone sensors; the duct reading is not meaningful for the crew."},
{q:"BLEED selector at NORM with NTOP set and bleeds ON. What does the ED show?",o:["Nothing","BLEED in white","BLEED in amber","MCP"],a:2,e:"Amber BLEED reminds the crew that only MIN is permitted for take-off."},
{q:"Which light means an overheat downstream of the pack, in the distribution to one zone?",o:["CABIN PACK HOT","#1 BLEED HOT","CABIN DUCT HOT","CABIN PRESS"],a:2,e:"DUCT HOT lights are for the zone ducts; PACK HOT lights are for the pack outlets."}]});

Q4.plus(3,{sections:[
{h:"Controls in detail",b:[
"<b>AUTO / MAN / DUMP</b>: AUTO lets the controller move the aft outflow valve on its schedule; MAN switches the controller off and the crew drives the aft valve with <b>MAN DIFF</b>; DUMP opens the aft outflow valve fully.",
"<b>MAN DIFF</b> (spring-loaded): <b>INCR</b> closes the aft valve, cabin pressure rises (cabin altitude goes down); <b>DECR</b> opens it, cabin altitude goes up. Works only in MAN.",
"<b>FWD OUTFLOW</b> knob: CLSD to OPN, independent of the aft valve. Normally fully CLSD in AUTO. Opening it raises the cabin altitude, for example to clear smoke.",
"<b>Forward safety valve selector</b> (under a guard): NORMAL keeps the valve closed, OPEN opens it fully for emergencies. It cannot modulate.",
"<b>LDG ALT</b> sets the field elevation. <b>FAULT</b> (amber) = the controller has found a fault; it also flashes briefly during the power-up test.",
"The cabin indication works on standard pressure (1013 hPa) with no altimeter-setting correction, so cabin altitude on the ground can differ from the field elevation."]},
{h:"Landing and the QRH (section 4)",b:[
"Field elevation set <b>higher</b> than the real field: the aircraft lands unpressurized.",
"Field elevation set <b>lower</b>: the aircraft lands slightly pressurized; after touchdown the cabin goes to field altitude over about one minute, then the valves open fully.",
"QRH drills: <b>RAPID DEPRESSURIZATION / EMERGENCY DESCENT</b> (memory items, masks on/100 %), <b>CABIN PRESS</b> warning, <b>UNPRESSURIZED FLIGHT</b>, <b>RAM VENTILATION</b> (bleeds off), loss of cabin altitude/rate control, cabin ΔP above 1.0 psi on approach, cracked windshield."]}],
keys:["MAN DIFF INCR = cabin altitude down; DECR = cabin altitude up (MAN only)","Forward safety valve selector: NORMAL or fully OPEN, no modulation"],
quiz:[
{q:"With AUTO/MAN/DUMP at MAN, holding MAN DIFF to INCR will:",o:["Open the aft outflow valve, cabin altitude up","Close the aft outflow valve, cabin altitude down","Open the forward safety valve","Increase bleed flow"],a:1,e:"INCR closes the aft outflow valve, so cabin pressure increases and cabin altitude decreases."},
{q:"Where is the FWD OUTFLOW knob normally set in AUTO?",o:["Fully OPN","Mid position","Fully CLSD","It is not used on the Q400"],a:2,e:"It is normally fully closed; it works independently of the aft outflow valve."},
{q:"Can the forward safety valve be modulated with its selector?",o:["Yes, in small steps","No: NORMAL (closed) or fully OPEN only","Only on the ground","Only with MAN selected"],a:1,e:"The selector has only two positions and cannot modulate the valve."},
{q:"The amber FAULT light on the pressurization panel on steadily means:",o:["Cabin altitude above 10,000 ft","The pressure controller has detected a fault","Outflow valve frozen","Doors not closed"],a:1,e:"Steady FAULT = controller fault. It also comes on briefly during the power-up test."},
{q:"Which QRH checklist starts with oxygen masks on/100 % and the mic switch to MASK?",o:["CABIN PRESS","RAPID DEPRESSURIZATION / EMERGENCY DESCENT","RAM VENTILATION","SMOKE"],a:1,e:"Rapid depressurization / emergency descent starts with the masks, mic switch and passenger signs, then the descent items."}]});

Q4.plus(4,{sections:[
{h:"Numbers and logic",b:[
"Normal system pressure <b>3000 psi</b>; the MFD hydraulic gauges are marked every 1000 psi.",
"No. 3 system: a DC motor pump keeps its accumulator between about <b>2600 and 3250 psi</b>.",
"Each engine-driven pump (EDP) failure gives <b>#1 / #2 ENG HYD PUMP</b>. A fluid loss closes the isolation valve: <b>#1 / #2 HYD ISO VLV</b>.",
"The PTU (No. 1 system drives a pump for No. 2) runs automatically when the logic allows it, for example No. 1 pressure above about 2400 psi and No. 2 reservoir not empty.",
"With <b>#1 ENG HYD PUMP</b> on, do <b>not</b> select PTU CNTRL ON. After a total loss of No. 2 fluid, follow the QRH for the PTU switch to avoid damage."]},
{h:"Cautions and the QRH (section 12)",b:[
"<b>#1 / #2 ENG HYD PUMP</b>, <b>#1 / #2 HYD ISO VLV</b> (partial fluid loss), <b>#1 / #2 HYD FLUID HOT</b>, <b>#1 STBY HYD PUMP HOT</b> (motor windings), <b>#3 HYD PUMP</b>, PTU failure (amber PTU CNTRL FAIL).",
"<b>#3 STBY HYD PUMP</b> type warning on No. 3: pressure down to about 900 psi, or the motor pump running more than 60 s on the ground.",
"The QRH also shows the three hydraulic system schematics (pages 12.2 to 12.4): see the diagrams below when unlocked."]}],
keys:["System pressure 3000 psi; No. 3 accumulator 2600–3250 psi","#1 ENG HYD PUMP on → do not select PTU ON"],
quiz:[
{q:"Normal hydraulic system pressure:",o:["1500 psi","2400 psi","3000 psi","3250 psi"],a:2,e:"3000 psi."},
{q:"What closes the HYD ISO VLV?",o:["High fluid temperature","Low fluid quantity from a leak","PTU operation","Gear retraction"],a:1,e:"When fluid quantity is too low, the isolation valve closes to protect the essential users; the HYD ISO VLV caution comes on."},
{q:"#1 ENG HYD PUMP caution is on. PTU CNTRL should:",o:["Be selected ON at once","Not be selected ON","Be cycled every minute","Be selected ON only for landing"],a:1,e:"The note in the systems manual: with #1 ENG HYD PUMP on, do not select PTU CNTRL to ON."},
{q:"The No. 3 system motor pump keeps its accumulator between about:",o:["1500–2000 psi","2600–3250 psi","3000–3500 psi","900–1500 psi"],a:1,e:"A pressure switch runs the DC motor pump to stay between about 2600 and 3250 psi."},
{q:"STBY HYD PUMP HOT means:",o:["Fluid temperature high in No. 3","The standby pump motor windings are overheating","The PTU is overheating","The engine pump is cavitating"],a:1,e:"It refers to the electric standby pump motor."}]});

Q4.plus(5,{sections:[
{h:"APU control panel in detail",b:[
"<b>PWR</b>: arms the start circuits and opens the APU fuel valve (FUEL VALVE OPEN, green). It arms only on the ground, with no fire detected and the extinguisher not selected. RUN (green) = at operating speed. <b>FAIL</b> = a fault stopped the APU; PWR must be selected again after an automatic shutdown.",
"<b>START</b>: STARTER (amber) while the automatic start runs; the starter drops out at about half speed.",
"<b>GEN</b>: ON (green) = supplying DC; <b>WARN</b> (amber) = generator off line with the APU running. <b>GEN OHT</b>: generator overheat, the APU shuts down by itself.",
"<b>BL AIR</b>: OPEN (green) = APU bleed valve open; it feeds the packs when engine bleed is off.",
"The APU generator is locked out when AC or DC external power is connected; with the engine generators on line it keeps feeding the DC buses in parallel."]},
{h:"Faults, fire and the QRH (section 5)",b:[
"Automatic shutdown for faults such as high oil temperature, failed sensors or valves: FAIL light, fuel valve closed, APU caution.",
"Fire: FIRE light, MASTER WARNING and CHECK FIRE DET flash, fuel valve closes, BTL ARM until the bottle has discharged.",
"QRH: <b>POST APU AUTOMATIC SHUTDOWN</b>, <b>APU START FAILURE</b>, <b>APU STARTER FAILURE</b>, <b>APU BLEED AIR OVERHEAT</b>."]}],
keys:["APU PWR arms only on the ground, no fire, extinguisher not selected","GEN WARN = APU running, generator off line; GEN OHT = auto shutdown"],
quiz:[
{q:"The APU PWR switchlight will NOT arm the start circuits when:",o:["Battery power only","A fire is detected","The aircraft is parked","Engine bleeds are off"],a:1,e:"It arms only on the ground, with no fire detected and the extinguisher not selected."},
{q:"Amber WARN in the APU GEN switchlight means:",o:["Generator overheat","APU running with the generator off line","APU fire","Low APU oil"],a:1,e:"WARN = the starter-generator is off line while the APU runs."},
{q:"After an automatic APU shutdown, to restart the crew must first:",o:["Pull the APU fire handle","Select PWR again","Wait 30 minutes","Reset the EPCU"],a:1,e:"The PWR switchlight must be reselected after an automatic shutdown or failed start."},
{q:"With AC or DC external power connected, the APU generator:",o:["Charges the batteries only","Is prevented from supplying the buses","Runs in parallel with the ground power","Trips the APU"],a:1,e:"The APU logic blocks generator output when external power is applied."}]});

Q4.plus(6,{sections:[
{h:"Display messages and the QRH (section 6)",b:[
"PFD messages: <b>ATT FAIL</b>, <b>HDG FAIL</b>, <b>IVSI FAIL</b> (source data lost); <b>PITCH / ROLL MISMATCH</b> and <b>HDG MISMATCH</b> (AHRS 1 and 2 disagree); <b>IAS MISMATCH</b>, <b>ALT MISMATCH</b> (air data 1 and 2 disagree); <b>CHECK PFD1/2</b>.",
"ED messages: <b>IOP1 / IOP2 FAIL</b> (input/output processor), <b>IOM1 / IOM2 FAIL</b> (input/output module), <b>HOT PFD / HOT MFD / HOT ED</b>, <b>FANS FAIL</b> (two or more display cooling fans), <b>DU BAD CONF</b>, <b>RA1/RA2 FAIL</b>, <b>WTG1/WTG2 FAIL</b> (warning tone generator).",
"Whole-display failures: PRIMARY FLIGHT DISPLAY FAILURE, MULTIFUNCTION DISPLAY FAILURE, ENGINE DISPLAY FAILURE each have a QRH drill.",
"Loss of pilot, co-pilot and standby airspeed and altitude: QRH section 6 gives pitch and power settings."]}],
quiz:[
{q:"HDG MISMATCH on the PFD means:",o:["Heading bug not synchronised","AHRS 1 and 2 headings disagree","Magnetic compass failed","FMS heading invalid"],a:1,e:"The two AHRS headings do not match."},
{q:"IAS MISMATCH is generated when:",o:["IAS differs from TAS","Air data 1 and 2 airspeeds disagree","The standby airspeed fails","Vmo is exceeded"],a:1,e:"The two air data airspeeds differ; several flight control cautions (PITCH TRIM, ELEVATOR FEEL, RUD CTRL, SPLR OUTBD) come on with it."},
{q:"FANS FAIL on the ED means:",o:["Recirculation fan failed","Two or more EIS display cooling fans failed","Avionics cooling fan in the nose failed","Engine nacelle fan failed"],a:1,e:"It is about the electronic display cooling fans."},
{q:"An IOP is:",o:["An input/output processor of the avionics data system","An ice detector","An inertial position sensor","An oil pressure transducer"],a:0,e:"IOP1 and IOP2 are the avionics data input/output processors."}]});

Q4.plus(7,{sections:[
{h:"Navigation messages and the QRH (section 6)",b:[
"<b>LOC MISMATCH</b> / <b>GS MISMATCH</b>: ILS 1 and 2 deviations disagree.",
"<b>RAD ALT MISMATCH</b>: radar altimeter 1 and 2 disagree.",
"<b>GPS INTEG</b>, <b>NAV INTEG</b>, <b>NAV DR</b>: FMS navigation integrity or dead-reckoning messages; revert to another navigation means when required.",
"<b>CHECK NAV SOURCE</b> and <b>FD NAV DATA INVLD</b>: the selected navigation source for the flight director is not valid."]}],
quiz:[
{q:"LOC MISMATCH on the PFD indicates:",o:["Wrong ILS frequency","ILS 1 and 2 localizer deviations disagree","Localizer not captured","Marker failure"],a:1,e:"The two ILS receivers do not agree."},
{q:"NAV DR on the PFD means the FMS is:",o:["Using dead reckoning","Using DME/DME","Using VOR/DME","Fully certified for RNP"],a:0,e:"DR = dead reckoning: position accuracy is degrading."},
{q:"RAD ALT MISMATCH means:",o:["RA and barometric altitude differ","Radar altimeters 1 and 2 disagree","Decision height not set","RA above 2500 ft"],a:1,e:"The two radar altimeter readings disagree."}]});

Q4.plus(8,{sections:[
{h:"Failures and the QRH (section 6)",b:[
"<b>ARCDU FAILED</b> on one unit: use the other ARCDU, which can tune all radios.",
"<b>ARCDU 1 and 2 failure</b>: switch both off, wait, back on. If still dead, use the <b>standby VHF control</b> (VHF 1) and the emergency audio; the hot-mic and some interphone functions are lost, so agree another way to talk in the flight deck.",
"<b>ALT FAIL</b> on the ARCDU TCAS/ATC page: transponder altitude reporting is lost."]}],
quiz:[
{q:"Both ARCDUs are dead after a reset. Which radio is still available?",o:["VHF 2 from the FMS","VHF 1 from the standby VHF controller","HF only","None"],a:1,e:"The standby VHF control unit drives VHF 1."},
{q:"After a double ARCDU failure, why must the crew agree another way to talk in the flight deck?",o:["The headsets stop working","Hot-mic and interphone transmit functions are lost","The PA becomes too loud","The CVR stops"],a:1,e:"Hot mic and SERV/INT transmit are not available."},
{q:"ALT FAIL in red on the ARCDU ATC display means:",o:["Altimeter setting wrong","Altitude reporting to the transponder has failed","TCAS in TA only","ATC frequency not set"],a:1,e:"The altitude source to the transponder is lost."}]});

Q4.plus(9,{sections:[
{h:"How alerts are organised",b:[
"Red <b>warning</b> lights with MASTER WARNING need immediate action; amber <b>caution</b> lights with MASTER CAUTION need action soon; advisory lights inform only.",
"The QRH is organised by system: section 4 air, 5 APU / engines / propellers, 6 avionics, 7 fire and smoke, 8 emergency landing, 9 electrical, 10 flight controls, 11 fuel, 12 hydraulics, 13 ice and stall protection, 14 landing gear.",
"Memory items are the first, boxed items of the most urgent drills (engine fire/failure, rapid depressurization, smoke...). Read the rest from the QRH.",
"<b>GPWS</b> caution: loss of EGPWS terrain display and audible warnings. <b>GPWS I/F FAIL</b> on the ED: no terrain display."]}],
quiz:[
{q:"In which QRH section are the electrical checklists?",o:["Section 7","Section 9","Section 11","Section 12"],a:1,e:"Section 9 Electrical."},
{q:"GPWS caution light means:",o:["Terrain ahead","Loss of EGPWS terrain display and aural warnings","Glideslope deviation","Flap not in landing position"],a:1,e:"The EGPWS function is lost; fly with extra terrain awareness."},
{q:"Which colour/priority needs immediate crew action?",o:["Amber caution","Red warning","White advisory","Green advisory"],a:1,e:"Red warnings, with MASTER WARNING."}]});

Q4.plus(10,{sections:[
{h:"Switches in detail",b:[
"<b>MAIN / AUX / STBY BATT</b>: connect each battery to its feeder bus for charging. The matching <b>BATTERY</b> caution comes on whenever that battery is not connected. The EPCU can block the connection (bus fault, emergency operation, some external-power options).",
"<b>BATTERY MASTER</b> (lever-locked): hard-wired, works without the EPCU. Must be ON before any battery can feed its buses.",
"<b>GEN 1 / 2</b> (DC): ON lets the GCU connect the generator; OFF resets the GCU. DC generators are blocked with DC external power on.",
"<b>MAIN BUS TIE</b> (lever-locked): ties the left and right main feeders by hand; blocked by the EPCU after a bus fault. <b>BUS FAULT RESET</b> re-arms bus-fault monitoring.",
"<b>AC EXT PWR</b>: an AC protection unit checks voltage, frequency and phase rotation before connecting it; AC generators are blocked while it is on.",
"MFD battery load: <b>+</b> = charging above the normal rate (overcharge), <b>−</b> = discharging, no sign = normal charge."]},
{h:"Cautions and the QRH (section 9)",b:[
"<b>DC BUS</b> (main DC bus fault), <b>L / R AC BUS</b>, <b>#1 / #2 DC GEN</b>, <b>DC GEN HOT</b>, <b>#1 / #2 AC GEN</b>, <b>AC GEN HOT</b>, <b>L / R TRU</b>, <b>TRU HOT</b>, <b>MAIN / AUX / STBY BATTERY</b>, <b>BAT HOT</b> (warning), <b>EMER LTS DISARMED</b>.",
"<b>Loss of generated power</b> (both DC generators and AC/TRU losses) is a quick-action drill: shed load and land as soon as possible.",
"QRH pages 9.2 and 9.3 show the DC and AC power schematics."]}],
keys:["A BATTERY caution = that battery is not connected to its feeder bus","BATTERY MASTER is hard-wired, independent of the EPCU"],
quiz:[
{q:"The AUX BATTERY caution light comes on when:",o:["The AUX battery is hot","The AUX battery is not connected to its feeder bus","AUX battery voltage is below 24 V","The battery master is OFF only"],a:1,e:"Each BATTERY caution means that battery is not connected to its feeder bus."},
{q:"Which switch is hard-wired and works independently of the EPCU?",o:["MAIN BUS TIE","BATTERY MASTER","BUS FAULT RESET","DC GEN 1"],a:1,e:"BATTERY MASTER does not depend on the EPCU."},
{q:"With DC external power ON, the DC generators:",o:["Share the load","Are inhibited","Charge the batteries","Feed only the secondary buses"],a:1,e:"DC and APU generators are blocked from the feeder buses."},
{q:"The AC external power protection checks:",o:["Voltage only","Voltage, frequency and phase rotation","Current and temperature","Polarity only"],a:1,e:"Under/over voltage, under/over frequency and A-B-C phase rotation."},
{q:"A “−” sign before the battery load on the MFD means the battery is:",o:["Charging normally","Overcharging","Discharging","Disconnected"],a:2,e:"− = discharge, + = above the normal charge rate, no sign = normal charge."}]});

Q4.plus(11,{sections:[
{h:"Engine fire indications",b:[
"Detection uses <b>advanced pneumatic detectors</b>: heat makes the gas inside the sensor expand and closes the alarm switch.",
"On a fire: MASTER WARNING flashes (with chimes), the <b>PULL FUEL/HYD OFF</b> handle light for that engine comes on, both <b>ENGINE FIRE</b> lights flash, and the fire tone sounds if fitted.",
"FIRE TEST checks the detection loops and lights (MASTER WARNING, CHECK FIRE DET, FIRE segments, BTL ARM...).",
"<b>FAULT A / FAULT B</b> advisory: a fire detector loop has failed (QRH 5.15)."]},
{h:"Baggage compartments",b:[
"Aft baggage <b>EXTG</b>: the high-rate bottle discharges first, then the low-rate bottle about <b>7 minutes</b> later to keep the concentration. AFT LOW / FWD LOW = bottle discharged.",
"QRH section 7: the <b>SMOKE</b> warning drill covers baggage, cargo and cabin smoke, fire or fumes, then <b>SMOKE or FUMES REMOVAL</b>."]}],
quiz:[
{q:"How does the engine fire detector sense heat?",o:["Thermocouple voltage","Gas inside the sensor expands and closes a switch","Optical smoke cell","Resistance of a wire loop only"],a:1,e:"Advanced pneumatic detectors use gas expansion."},
{q:"Aft baggage EXTG pushed: when does the second (low-rate) bottle discharge?",o:["At the same time","About 1 minute later","About 7 minutes later","Only when pushed again"],a:2,e:"The high-rate bottle first, then the low-rate bottle about 7 minutes later."},
{q:"FAULT A advisory light means:",o:["Engine fire","A fire detection loop has failed","Bottle A discharged","APU fire"],a:1,e:"Fire detector loop failure; the QRH has a short drill."},
{q:"With an engine fire, which handle light comes on red?",o:["The condition lever","PULL FUEL/HYD OFF of that engine","The emergency brake","The APU EXTG"],a:1,e:"The PULL FUEL/HYD OFF T-handle light of the affected engine."}]});

Q4.plus(12,{sections:[
{h:"Caution logic in detail",b:[
"<b>PITCH TRIM</b>: an FCECU channel cannot command its pitch-trim actuator, trim commands disagree, or airspeed 1 and 2 differ by more than about <b>17 kt</b>.",
"<b>ELEVATOR FEEL</b>: the pitch-feel actuator cannot be controlled, the airspeeds disagree by about 17 kt, or normal acceleration is invalid.",
"An airspeed disagreement brings <b>IAS MISMATCH</b> on the PFD with <b>PITCH TRIM, ELEVATOR FEEL, RUD CTRL and SPLR OUTBD</b> together.",
"<b>ELEVATOR ASYMMETRY</b>: left and right elevators disagree: slow below <b>200 kt</b>.",
"<b>Pitch trim switch failure</b>: if trim runs more than about 3 s, the ELEVATOR TRIM SHUTOFF light comes on with a clicking sound; push an ELEVATOR TRIM SHUTOFF switchlight.",
"QRH section 10: roll and pitch control jams, aileron trim runaway, spoiler cautions, rudder jam, RUD PUSH OFF, abnormal flap landing."]}],
quiz:[
{q:"Airspeed 1 and 2 disagree by about 17 kt. Which group of cautions appears with IAS MISMATCH?",o:["DC BUS, TRU","PITCH TRIM, ELEVATOR FEEL, RUD CTRL, SPLR OUTBD","FLAP POWER, FLAP DRIVE","STALL SYST FAIL"],a:1,e:"These flight controls use airspeed for their logic."},
{q:"ELEVATOR ASYMMETRY caution. Speed limit:",o:["Below 160 kt","Below 200 kt","Below 230 kt","No limit"],a:1,e:"Reduce speed below 200 kt."},
{q:"Pitch trim runs for more than about 3 seconds:",o:["Nothing happens","ELEVATOR TRIM SHUTOFF light and clicking sound","Autopilot disconnects","Stick pusher fires"],a:1,e:"Push the ELEVATOR TRIM SHUTOFF switchlight as per the QRH."},
{q:"ELEVATOR FEEL caution can be caused by:",o:["Invalid normal acceleration","Low No. 3 hydraulic quantity","Flap asymmetry","Gust lock engaged"],a:0,e:"Loss of feel actuator control, airspeed disagreement or invalid normal acceleration."}]});

Q4.plus(13,{sections:[
{h:"Numbers and cautions",b:[
"Total usable fuel about <b>5,318 kg</b>; maximum lateral imbalance <b>272 kg</b>: above it the FQC flashes a yellow <b>[BALANCE]</b> above the ED fuel legend until corrected.",
"Each collector bay has a primary ejector pump and an <b>AC auxiliary pump</b>: the AC pump backs up for take-off, landing, transfer, or when the ejector does not give enough pressure.",
"<b>#1 / #2 TANK FUEL LOW</b>: collector bay below about <b>150 kg</b> (with the park brake off).",
"<b>#1 / #2 ENG FUEL PRESS</b>: low pressure at the engine-driven pump inlet.",
"<b>FUELING ON</b>: refuel/defuel door open with power on. Fuel cannot be transferred while it is on.",
"QRH section 11: tank fuel low, engine fuel pressure, abnormal fuel temperature (below 0 °C or above 71 °C), fuel transfer failure, filter bypass, FUELING ON."]}],
keys:["Usable fuel ≈ 5,318 kg; imbalance limit 272 kg ([BALANCE] on the ED)","TANK FUEL LOW ≈ 150 kg in the collector bay"],
quiz:[
{q:"When does the [BALANCE] message flash on the ED?",o:["Imbalance above 136 kg","Imbalance above 272 kg","Imbalance above 500 kg","Whenever transfer is on"],a:1,e:"Above 272 kg it flashes in yellow until corrected."},
{q:"TANK FUEL LOW caution means the collector bay is below about:",o:["50 kg","150 kg","272 kg","500 kg"],a:1,e:"About 150 kg in the related collector bay (park brake off)."},
{q:"With FUELING ON illuminated, fuel transfer is:",o:["Available","Not available","Automatic","Faster"],a:1,e:"Fuel cannot be transferred while FUELING ON is on."},
{q:"The backup boost pump in each collector bay is powered by:",o:["DC essential bus","AC variable frequency","Engine gearbox","Bleed air"],a:1,e:"It is an AC (variable frequency) auxiliary pump."},
{q:"ENG FUEL PRESS caution indicates:",o:["Fuel filter blocked","Low pressure at the engine-driven pump inlet","Fuel temperature high","Tank empty"],a:1,e:"Low inlet pressure to the engine-driven pump."}]});

Q4.plus(14,{sections:[
{h:"AFCS messages and the QRH (section 6)",b:[
"<b>AP DISENGAGED</b> / <b>AP/YD DISENGAGED</b> and <b>YD DISENGAGED</b> (flashing): automatic disconnects.",
"<b>MISTRIM</b> messages: the autopilot is holding a roll force (TRIM L/R WING DN) or a pitch force (TRIM NOSE UP/DN). Hold the controls before disconnecting.",
"<b>AP PITCH TRIM FAIL</b>: autopilot pitch trim inoperative. <b>AUTO TRIM FAIL</b>: flap automatic pitch trim inoperative.",
"<b>AFCS CONTROLLER INOP</b>: failed FGCP or stuck button. <b>AFCS FAIL</b>: both flight guidance modules failed. <b>L / R FD FAIL</b>: one module failed.",
"<b>YD NOT CENTERED</b>: yaw damper disengaged off-centre. <b>AP INHIBIT</b> / <b>YD INHIBIT</b>: engagement prevented."]}],
quiz:[
{q:"MISTRIM [TRIM NOSE DOWN] means:",o:["Trim to nose down is inoperative","The autopilot is holding a pitch force: trim nose down","Elevator jam","Too much flap"],a:1,e:"The autopilot is holding a force; trimming removes it before any disconnect."},
{q:"AUTO TRIM FAIL refers to:",o:["Autopilot pitch trim","The automatic pitch trim with flap movement","Aileron trim","Rudder trim"],a:1,e:"The flap automatic pitch trim is inoperative."},
{q:"AFCS FAIL on the PFD means:",o:["One FGM failed","Both flight guidance modules failed","FGCP light failed","Yaw damper off"],a:1,e:"Both modules: no AP, YD or FD."},
{q:"AFCS CONTROLLER INOP means:",o:["A failed FGCP or a stuck button","AP servo failed","AHRS failed","Both FDs failed"],a:0,e:"The flight guidance control panel has failed or a button is stuck."}]});

Q4.plus(15,{sections:[
{h:"Numbers to know",b:[
"<b>ICE DETECTED</b> comes on with more than about <b>0.5 mm</b> of ice on a detector; it flashes for 5 s, and stays on if REF SPEEDS is not at INCR.",
"De-ice boot pressure regulated at <b>18 psi</b>. <b>DE-ICE PRESS</b> caution: supply below about 15 psi, a boot not reaching 15 psi after its valve opens, or staying pressurised after it closes.",
"Propeller heaters need <b>NP above 400 RPM</b> and AC power. They heat when TAT is <b>+5 °C or colder</b>; all six blades of one propeller, then the other. A prop heater test cannot be repeated for 30 s.",
"Engine intake heater: not powered with the engine shut down or above about +15 °C.",
"QRH section 13: DEICE PRESS, DEICE TIMER, PROP DEICE, WSHLD HOT, SIDE WDO HOT, pitot heat, ICE DETECT FAIL, engine intake boot failure, stall system failures."]}],
quiz:[
{q:"ICE DETECTED appears when ice on a probe exceeds about:",o:["0.1 mm","0.5 mm","2 mm","5 mm"],a:1,e:"About 0.5 mm."},
{q:"Propeller heaters cycle only when TAT is:",o:["+15 °C or colder","+5 °C or colder","0 °C or colder","−10 °C or colder"],a:1,e:"TAT at or below +5 °C, with NP above 400 RPM and AC power."},
{q:"DE-ICE PRESS caution comes on when main de-ice pressure is below about:",o:["5 psi","15 psi","18 psi","25 psi"],a:1,e:"Below about 15 psi on either side, or a boot does not pressurise or depressurise properly."},
{q:"ICE DETECTED keeps showing after 5 s if:",o:["Airframe de-ice is on","REF SPEEDS is not set to INCR","Props are off","The aircraft is on the ground"],a:1,e:"It reminds the crew to select the increased reference speeds."}]});

Q4.plus(16,{sections:[
{h:"Anti-skid and parking brake",b:[
"Anti-skid works with the switch ON and wheel speed above about <b>10 kt</b>. TEST on the ground: INBD and OUTBD ANTI-SKID lights for about 6 s; airborne with gear down: about 3 s.",
"The power-up self-test does not run above 17 kt wheel speed.",
"Parking/emergency brake accumulator: about <b>six</b> applications when fully charged; at least <b>500 psi</b> park-brake pressure before engine start. PARKING BRAKE caution when set.",
"QRH section 14: alternate gear extension / LDG GEAR INOP, main and nose gear door malfunctions, gear fail to retract, indicator malfunction, NOSE STEERING, TOUCHED RUNWAY (warning), anti-skid, tire failure, WT ON WHEELS, PARKING BRAKE."]}],
quiz:[
{q:"Minimum parking brake pressure before engine start:",o:["200 psi","500 psi","1000 psi","3000 psi"],a:1,e:"500 psi."},
{q:"Anti-skid is active above a wheel speed of about:",o:["5 kt","10 kt","35 kt","60 kt"],a:1,e:"About 10 kt with the switch ON."},
{q:"TOUCHED RUNWAY is a:",o:["Advisory light","Caution light","Warning light","PFD message"],a:2,e:"It is a warning (QRH 14.7): a tail or fuselage contact sensor was triggered."},
{q:"A fully charged park brake accumulator gives about:",o:["2 applications","6 applications","12 applications","Unlimited"],a:1,e:"About six applications."}]});

Q4.plus(17,{quiz:[
{q:"EMER LTS DISARMED caution comes on when:",o:["Emergency lights are on","The emergency lights switch is not at ARM","A light bulb failed","Battery is low"],a:1,e:"The emergency lighting is not armed: select ARM for flight."},
{q:"In the QRH emergency landing drill, emergency lights are selected:",o:["Off","On","Arm","Test"],a:1,e:"Emergency Lights ON is part of the emergency landing and forced landing preparation."}]});

Q4.plus(18,{sections:[{h:"Oxygen in the QRH",b:[
"Rapid depressurization: masks <b>ON / 100 %</b>, mic switch to <b>MASK</b>, passenger signs on, then the emergency descent items.",
"After the descent, when oxygen is no longer needed, masks back to NORM as the QRH says.",
"Smoke and fumes: masks and smoke goggles (if fitted) on, 100 %, crew communication established."]}],
quiz:[
{q:"After donning the mask in a rapid depressurization, the mic switch goes to:",o:["BOOM","MASK","PA","INT"],a:1,e:"MASK, so the crew can talk through the mask microphone."},
{q:"First item of the QRH rapid depressurization drill:",o:["Power levers flight idle","Oxygen masks on / 100 %","Passenger signs on","Transponder 7700"],a:1,e:"Oxygen masks on, 100 %."}]});

Q4.plus(19,{quiz:[
{q:"Which QRH checklist covers one bleed-air overheat light?",o:["#1 BLEED HOT or #2 BLEED HOT","CABIN PRESS","DEICE PRESS","ENG FUEL PRESS"],a:0,e:"Section 4 has separate drills for one and both BLEED HOT lights."},
{q:"APU bleed air supplies the packs when:",o:["Always in flight","Engine bleed air is off","Only for de-icing","Only with ground air"],a:1,e:"With BL AIR open and engine bleeds off, on the ground."}]});

Q4.plus(20,{sections:[
{h:"Power management in detail",b:[
"With the condition lever at 1020 RPM the FADEC normally sets <b>NTOP</b>; the pilot can select <b>MTOP</b> (the maximum certified take-off power).",
"<b>ATPCS / uptrim</b>: if one engine loses power during take-off, the other is automatically raised to MTOP (up to about <b>5071 SHP</b>) without pilot action.",
"<b>Derate</b> (NTOP only): each press of DEC removes 2 %, down to 10 %; RESET returns to 0. Not available in MTOP or MCP.",
"The power lever overtravel above the rating detent can request more than the rated power (emergency use).",
"The permanent magnet alternator powers the FADEC channels above about 20 % NH."]},
{h:"Engine drills in the QRH (section 5)",b:[
"Quick action: <b>ENGINE FAILURE / FIRE / SHUTDOWN (in flight)</b>, <b>ENGINE FIRE (on ground)</b>, <b>EVACUATION</b>, <b>ENGINE AIRSTART</b>.",
"Others: aborted start, clearing an engine, no starter cut-out, starter failure, oil pressure and temperature drills, #1/#2 ENG FADEC (caution) and ENG FADEC FAIL (warning), POWERPLANT ED advisory."]}],
quiz:[
{q:"Power derate is available in which rating?",o:["NTOP only","MTOP only","MCP","All ratings"],a:0,e:"Only in NTOP, in 2 % steps down to 10 %."},
{q:"Each press of the DEC (derate) switch reduces take-off power by:",o:["1 %","2 %","5 %","10 %"],a:1,e:"2 % steps, up to 10 %."},
{q:"ATPCS uptrim raises the remaining engine to:",o:["MCP","NTOP","MTOP","Overtravel power"],a:2,e:"MTOP, automatically, when the other engine fails during take-off."},
{q:"Above about what NH does the permanent magnet alternator power the FADEC?",o:["10 %","20 %","50 %","64 %"],a:1,e:"About 20 % NH."}]});

Q4.plus(21,{sections:[{h:"Propeller drills in the QRH (section 5)",b:[
"<b>PROPELLER OVERSPEED</b>: one propeller above 1020 RPM with the PEC caution.",
"<b>DUAL PROPELLER OVERSPEED</b>: both propellers above 1020 RPM (DOT/FAA and EASA versions differ).",
"<b>#1 / #2 PEC</b> caution, <b>UNSCHEDULED PROPELLER FEATHERING</b> (may show as high torque on that side), <b>PROPELLER GROUND RANGE advisory light cycling</b>."]}],
quiz:[
{q:"The QRH PROPELLER OVERSPEED drill applies when a propeller goes above:",o:["900 RPM","1020 RPM","1050 RPM","1100 RPM"],a:1,e:"Above 1020 RPM with the PEC caution."},
{q:"An unscheduled feathering of one propeller may first show as:",o:["Low torque","High torque on that engine","Low oil pressure","High ITT on the other engine"],a:1,e:"The QRH notes it may be indicated by high torque."}]});
