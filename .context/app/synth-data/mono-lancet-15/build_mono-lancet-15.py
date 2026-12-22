#!/usr/bin/env python3
"""Assemble the Vermona Mono Lancet '15 device file (schema 0.13.0).

Compact analogue monosynth (VCO-VCF-VCA): two VCOs (VCO 2 with noise), 24 dB/oct resonant low pass,
VCA with EG/gate/on modes, ADSR, 6-wave LFO, MIDI-only playing with switchable functions by CC 84-90.
The optional Modular Dock (22 HP Eurorack module on a 25-pin cable) adds CV/gate and audio patch points;
its jacks are included as patch ports marked as dock-only.

Shares the channel design and ids of the PERfourMER MKII file (VCO, VCF, VCA MODE, TRACK, gate envelope,
TRIG/SEQ test notes) where the controls match.

Source: Mono Lancet '15 User Guide (English section, HDB electronic, PDF created May 2016).
manual_ref values are printed page numbers. Control panel, rear panel and Modular Dock figures read from page images.
"""
import json

D = {"schema_version": "0.13.0"}
M, P, J, C = [], [], [], []
CC = {}


def mod(id, type, name, section, desc, inputs, outputs, props=None):
    m = {"id": id, "type": type, "name": name, "panel_section": section, "description": desc}
    if props:
        m["properties"] = props
    m.update({"inputs": inputs, "outputs": outputs})
    M.append(m)


def par(id, module, label, kind, fn, access, ref, memory="none", **kw):
    p = {"id": id, "module": module, "label": label, "kind": kind, "manual_ref": ref}
    for k in ("panel_scale", "physical", "range", "values", "default"):
        if k in kw:
            p[k] = kw.pop(k)
    p["memory"] = memory
    p["access"] = access
    p["function"] = fn
    for k in ("confidence", "note"):
        if k in kw:
            p[k] = kw.pop(k)
    assert not kw, kw
    P.append(p)


U10 = {"min": 0, "max": 10, "note": "unnumbered tick scale; 0-10 used as a relative scale"}
BI = {"min": -5, "max": 5, "note": "unnumbered tick scale; centre = 0"}


def knob(id, module, label, fn, ref, dock=False, **kw):
    kw.setdefault("panel_scale", U10)
    a = {"type": "panel", "control": "knob"}
    if dock:
        a["note"] = "on the optional Modular Dock"
    par(id, module, label, "continuous", fn, [a], ref, **kw)


def switch(id, module, label, fn, ref, values, **kw):
    par(id, module, label, "enum", fn, [{"type": "panel", "control": "slide_switch"}], ref, values=values, **kw)


def ccpar(id, module, label, cc, fn, default, ref=16):
    CC[str(cc)] = id
    par(id, module, label, "boolean", fn + " CC value 0-63 = off, 64-127 = on.", [{"type": "midi", "message": f"CC {cc}"}], ref, memory="global", default=default)


def vals(xs):
    return [{"value": x} if isinstance(x, str) else {"value": x[0], "label": x[1], **({"meaning": x[2]} if len(x) > 2 else {})} for x in xs]


def jack(id, label, loc, d, sig, node, fn, connector="3.5 mm", **kw):
    j = {"id": id, "label": label, "location": loc, "direction": d, "signal": sig, "connector": connector, "node": node, "function": fn}
    j.update(kw)
    J.append(j)


def con(frm, to, sig, when=None, **kw):
    c = {"id": f"c{len(C) + 1:02d}", "from": frm, "to": to, "signal": sig, "kind": "switched" if when else "fixed"}
    if when:
        c["enabled_when"] = when
    c.update(kw)
    C.append(c)


def eq(p, v):
    return {"param": p, "equals": v}


# ---------------------------------------------------------------- device / architecture
D["device"] = {
    "id": "vermona-mono-lancet-15", "manufacturer": "Vermona (HDB electronic GmbH, Markneukirchen, Germany)", "model": "Mono Lancet '15",
    "category": "Compact analogue monophonic desktop synthesiser, MIDI controlled, with optional Eurorack Modular Dock",
    "based_on": "2015 version of the Mono Lancet. Classic VCO-VCF-VCA layout; the VCF, VCA MODE, TRACK, gate envelope and TRIG/SEQ test functions match one channel of the Vermona PERfourMER MKII.",
    "sources": [{"id": "manual", "title": "Mono Lancet '15 User Guide (German/English)", "kind": "user_manual", "file": "Vermona_Mono_Lancet_15.pdf", "pages": "1-22 (English)",
                 "note": "PDF created May 2016. Control panel (Figure 1), rear panel (Figure 2/9) and Modular Dock (Figure 10) read from page images."},
                {"id": "vermona_news", "title": "VERMONA: Succession - Mono Lancet '15", "kind": "other", "url": "https://www.vermona.com/en/news/detail/succession-mono-lancet-15/", "note": "Changes from the original: 6 LFO waves, DC adapter, USB firmware updates; sound and interface unchanged."},
                {"id": "vermona_product", "title": "VERMONA: Mono Lancet '15 product page", "kind": "other", "url": "https://www.vermona.com/en/products/synthesizer/product/mono-lancet-15/", "note": "LFO about 0.05-250 Hz; pitch bend about +/-4 notes; master tune +/-1 note."},
                {"id": "greatsynth", "title": "Great Synthesizers: Vermona Mono Lancet '15 / Kick Lancet", "kind": "other", "url": "https://greatsynthesizers.com/en/review/vermona-mono-kick-lancet-lead-and-groove-synthesizers/", "note": "Presented 2016-03-03; no sync; non-harmonic tones at high resonance; 459 EUR (2023)."},
                {"id": "sos_mk1", "title": "Sound On Sound: Vermona Mono Lancet review (October 2010, original model)", "kind": "other", "url": "https://www.soundonsound.com/node/4908018", "note": "Original: 3-wave LFO about 0.05-250 Hz, 12 V AC adaptor, 'Overkill' power button, notes over 5 octaves from C2."},
                {"id": "bonedo_mk1", "title": "Bonedo: Vermona Mono Lancet test (2011, original model)", "kind": "other", "url": "https://www.bonedo.de/artikel/vermona-mono-lancet/3", "note": "MIDI LED in the VCA section; audible stepping in mod wheel PWM; CC settings persist."},
                {"id": "thomann", "title": "Thomann: Vermona Mono Lancet '15 and Modular Dock", "kind": "other", "url": "https://www.thomann.co.uk/vermona_mono_lancet_15.htm", "note": "Available since April 2016; GBP 444; dock 22 HP, 25 mm deep, GBP 144."}],
    "history": [{"version": "Mono Lancet (original)", "date": "2010", "note": "Same voice and panel layout; LFO triangle, square and random (3-way switch); 12 V AC adaptor; rear 'Overkill' power button; 25-pin 'Extension' port for the Modular Dock. Launch price 449 EUR / $689.", "confidence": "stated"},
                {"version": "Mono Lancet '15", "date": "presented 2016-03-03, on sale 2016-04", "note": "Six LFO waveforms on a rotary selector; 12 V DC adapter (EU standby rules); USB port for factory firmware updates. Sound and interface otherwise unchanged.", "confidence": "stated"}],
    "launch": {"price_eur": 459, "price_eur_date": "2023-01", "price_gbp": 444, "dock_price_eur": 149, "dock_price_gbp": 144, "confidence": "stated"},
}
D["architecture"] = {
    "synthesis": "subtractive", "synthesis_note": "Two VCOs (VCO 1 square/saw/triangle, VCO 2 square/saw or white noise) mixed into a 24 dB/oct resonant low-pass VCF and VCA; one ADSR and one LFO modulate pitch and cutoff.",
    "signal_path": "analogue", "signal_path_note": "Analogue VCOs, VCF, VCA, EG and LFO; digital MIDI-to-CV, CC switches and test notes.",
    "voices": 1, "polyphony_mode": "monophonic", "poly_chain_max_units": None, "patch_memory": False,
    "patch_memory_note": "No patch memory; every sound parameter is a panel control. MIDI channel and the seven CC-switched functions are stored and restored by factory reset.",
    "semi_modular": False, "semi_modular_note": "Patchable only with the optional Modular Dock (CV, gate and audio jacks; internal VCO routing can be cut).",
    "panel_counts": {"knobs": 16, "switches": 6, "buttons": 2, "leds": 4},
    "panel_counts_note": "From Figure 1: knobs LFO INT, EG INT, GLIDE, MIX, DETUNE, CUTOFF, RESONANCE, EG INT, LFO INT, VOLUME, TUNE, LFO WAVE (rotary), SPEED, ATTACK, DECAY, SUSTAIN, RELEASE (17 counting the LFO WAVE selector); switches VCO1 OCT, VCO1 WAVE, VCO2 OCT, VCO2 WAVE, TRACK, VCA MODE; buttons SEQ, TRIG; LEDs power (green), LFO (green), EG (green), MIDI/TRIG (red). Rear: DC 12 V, POWER, MODULAR DOCK, MIDI IN, MIDI THRU, OUTPUT.",
    "summary": "MIDI note -> glide -> both VCOs (VCO 2 detuned, both with LFO and bipolar EG pitch modulation) -> MIX -> VCF (EG, LFO, tracking, aftertouch, velocity) -> VCA (EG, gate envelope or on) -> VOLUME -> OUTPUT.",
}

# ---------------------------------------------------------------- modules
mod("midi", "midi_to_cv", "MIDI input", "rear", "Receives note on/off, pitch bend (+/-5 semitones), mod wheel (pulse width), aftertouch, velocity and CC 84-90; passes MIDI to THRU. Red LED above TRIG shows incoming notes.",
    ["midi.in"], ["midi.pitch", "midi.gate", "midi.bend", "midi.modwheel", "midi.aftertouch", "midi.velocity", "midi.thru"])
mod("test", "sequencer", "TRIG / SEQ test notes", "trig / seq", "Plays a lower note, a higher note or one of four short sequences without MIDI.", [], ["test.pitch", "test.gate"], {"single_notes": 2, "sequences": 4})
mod("glide", "slew_limiter", "Glide", "vco1+2", "Portamento on the note pitch; always on, or legato-only with Auto-Glide (CC 89).", ["glide.in"], ["glide.out"])
mod("vco1", "oscillator", "VCO 1", "vco1 / vco1+2", "Analogue VCO: square, sawtooth or triangle; 32', 16' or 8'. Pulse width from the mod wheel.", ["vco1.pitch_cv", "vco1.ext_cv", "vco1.pw_cv"], ["vco1.out"],
    {"waveforms": ["square", "sawtooth", "triangle"], "footages": ["32'", "16'", "8'"]})
mod("vco2", "oscillator", "VCO 2", "vco2 / vco1+2", "Analogue VCO: square or sawtooth, or white noise in place of the oscillator; 16', 8' or 4'; DETUNE at least +/-7 semitones against VCO 1.", ["vco2.pitch_cv", "vco2.ext_cv", "vco2.pw_cv"], ["vco2.out"],
    {"waveforms": ["square", "sawtooth", "noise"], "footages": ["16'", "8'", "4'"]})
mod("mix", "mixer", "VCO mix", "vco1+2", "Crossfades VCO 1 and VCO 2 (equal at centre); Modular Dock VCF IN is summed here.", ["mix.vco1", "mix.vco2", "mix.ext"], ["mix.out"])
mod("vcf", "filter", "VCF", "vcf", "Resonant 24 dB/oct low pass; self-oscillates above about 3 o'clock, playable over about 2.5 octaves with TRACK at 100.", ["vcf.in", "vcf.cutoff_cv"], ["vcf.out"],
    {"mode": "lowpass", "slope_db_oct": 24, "self_oscillation": True})
mod("eg", "envelope", "EG", "eg", "ADSR; restarted by every MIDI note unless Legato (CC 90) is on; also triggered by TRIG and the Modular Dock gate input.", ["eg.gate"], ["eg.out"], {"stages": "ADSR"})
mod("genv", "envelope", "Gate envelope", "vca", "Fixed organ-like envelope with minimal attack and release to avoid clicks.", ["genv.gate"], ["genv.out"], {"stages": "gate"})
mod("vca", "vca", "VCA", "vca", "Driven by the EG, the gate envelope or held open; VOLUME sets the output level.", ["vca.in", "vca.cv"], ["vca.out"])
mod("lfo", "lfo", "LFO", "lfo", "Saw up, saw down, square, triangle, sine or sample and hold; 0.04 Hz (25 s) to 90 Hz.", [], ["lfo.out"], {"rate_hz": [0.04, 90]})
D["modules"] = M

# ---------------------------------------------------------------- parameters
switch("vco1.oct", "vco1", "OCT (VCO1)", "VCO 1 footage.", 6, vals([("32", "32'"), ("16", "16'"), ("8", "8'")]), note="Panel order top to bottom: 8', 16', 32'.")
switch("vco1.wave", "vco1", "WAVE (VCO1)", "VCO 1 waveform.", 6, vals([("square", "Square"), ("saw", "Sawtooth"), ("triangle", "Triangle")]))
switch("vco2.oct", "vco2", "OCT (VCO2)", "VCO 2 footage.", 6, vals([("16", "16'"), ("8", "8'"), ("4", "4'")]), note="Panel order top to bottom: 4', 8', 16'.")
switch("vco2.wave", "vco2", "WAVE (VCO2)", "VCO 2 waveform, or white noise instead of the oscillator.", 6, vals([("square", "Square"), ("saw", "Sawtooth"), ("noise", "Noise", "white noise replaces VCO 2")]))
knob("vco2.detune", "vco2", "DETUNE", "Detunes VCO 2 against VCO 1; centre = same pitch.", 7, panel_scale=BI, physical={"min": -7, "max": 7, "unit": "semitones", "note": "'at least' +/-7"})
knob("mix.mix", "mix", "MIX", "Level ratio: centre equal; left fades VCO 2 out (fully left = VCO 1 only); right fades VCO 1 out (fully right = VCO 2 only, e.g. pure noise).", 7, panel_scale=BI)
knob("vco.lfo_int", "vco1", "LFO INT (VCO1+2)", "LFO to the pitch of both oscillators.", 7)
knob("vco.eg_int", "vco1", "EG INT (VCO1+2)", "Bipolar EG to the pitch of both oscillators; centre off, centre catch.", 7, panel_scale=BI)
knob("glide.time", "glide", "GLIDE", "Glide time; fully left = off.", 7)
knob("vco.tune", "vco1", "TUNE", "Overall tuning.", 8, panel_scale=BI, physical={"min": -100, "max": 100, "unit": "cents"})
knob("vcf.cutoff", "vcf", "CUTOFF", "Cutoff frequency.", 9)
knob("vcf.resonance", "vcf", "RESONANCE", "Resonance; self-oscillates above about 3 o'clock.", 9)
knob("vcf.eg_int", "vcf", "EG INT (VCF)", "Bipolar EG to cutoff; centre = no modulation.", 10, panel_scale=BI)
knob("vcf.lfo_int", "vcf", "LFO INT (VCF)", "LFO to cutoff.", 10)
switch("vcf.track", "vcf", "TRACK", "Keyboard tracking of cutoff.", 10, vals([("0", "0", "off"), ("50", "50", "half"), ("100", "100", "full")]))
switch("vca.mode", "vca", "MODE", "VCA control source.", 10, vals([("eg", "EG", "ADSR"), ("gate", "Gate", "fixed organ-like envelope"), ("on", "ON", "permanently open")]))
knob("vca.volume", "vca", "VOLUME", "Output volume.", 10)
par("lfo.wave", "lfo", "WAVE (LFO)", "enum", "LFO waveform.", [{"type": "panel", "control": "rotary_switch"}], 11,
    values=vals([("saw_up", "Saw up"), ("saw_down", "Saw down"), ("square", "Square"), ("triangle", "Triangle"), ("sine", "Sine"), ("sh", "S/H", "sample and hold")]),
    note="Panel order clockwise from the figure: saw up, saw down, square, triangle, sine, S/H.")
knob("lfo.speed", "lfo", "SPEED", "LFO rate.", 11, physical={"min": 0.04, "max": 90, "unit": "Hz"}, note="Manual: 0.04-90 Hz. Vermona's product page and retailers: about 0.05-250 Hz (the original model's figure). No MIDI clock sync.")
for st, fn in (("attack", "Rise from zero to maximum; starts on note on or TRIG."), ("decay", "Fall from maximum to sustain while the note is held."),
               ("sustain", "Level while the note is held; at maximum DECAY has no effect."), ("release", "Fall to zero after note off.")):
    knob(f"eg.{st}", "eg", st.upper(), fn, 12)
par("test.trig", "test", "TRIG", "boolean", "Holds a test note while pressed, or starts/stops a test sequence.", [{"type": "panel", "control": "push_button"}], 13)
par("test.seq", "test", "SEQ", "enum", "Steps through the test material; pressing stops a running sequence.", [{"type": "panel", "control": "push_button"}], 13,
    values=vals([("low", "Lower note"), ("high", "Higher note"), ("seq1", "Sequence 1"), ("seq2", "Sequence 2"), ("seq3", "Sequence 3"), ("seq4", "Sequence 4")]))
par("global.power", "vca", "POWER", "boolean", "Power switch (rear); green LED on the panel.", [{"type": "rear_panel", "control": "toggle_switch"}], 13)
par("midi.channel", "midi", "MIDI channel", "integer", "Receive channel (default 1).", [{"type": "gesture", "gesture": "hold TRIG while switching on (red LED blinks), then send a note on the wanted channel", "when": "power_on"}], 15,
    memory="global", range={"min": 1, "max": 16}, default=1)
par("midi.factory_reset", "midi", "factory reset", "boolean", "Resets MIDI channel to 1 and all CC switches to factory settings.",
    [{"type": "gesture", "gesture": "hold TRIG while switching on (red LED blinks), then switch off without sending a note", "when": "power_on"}], 15)
ccpar("midi.bend_on", "vco1", "Pitch Bender", 84, "Pitch bend to both VCOs, +/-5 semitones.", True)
ccpar("midi.mw_pwm", "vco1", "Modulation Wheel", 85, "Mod wheel sets the pulse width of both square waves (7-bit, so slow sweeps can step audibly).", True)
ccpar("midi.at_vcf", "vcf", "Aftertouch", 86, "Aftertouch opens the filter.", True)
ccpar("midi.vel_vca", "vca", "Velocity", 87, "Velocity controls VCA level (VCA MODE = EG only).", False)
ccpar("midi.vel_vcf", "vcf", "Filter Velocity", 88, "Velocity modulates cutoff (needs CC 87 on and VCF EG INT off centre).", False)
ccpar("midi.auto_glide", "glide", "Auto-Glide", 89, "Glide only between legato notes.", False)
ccpar("midi.legato", "eg", "Legato", 90, "EG not retriggered by overlapping notes.", False)
# Modular Dock controls
par("dock.vcos_off", "mix", "VCOs OFF", "boolean", "Disconnects both VCOs from the VCF and VCA (red LED lit); VCO outputs stay live on the dock.",
    [{"type": "panel", "control": "toggle_switch", "note": "on the optional Modular Dock"}], 22, default=False)
knob("dock.vco1_cv_int", "vco1", "INTENSITY (VCO1 CV)", "Level of the VCO1 CV input; fully right = 1 V/oct tracking.", 22, dock=True)
knob("dock.vco2_cv_int", "vco2", "INTENSITY (VCO2 CV)", "Level of the VCO2 CV input; fully right = 1 V/oct tracking.", 22, dock=True)
knob("dock.pw1_int", "vco1", "INTENSITY (VCO1 PW)", "PWM amount from PW CV; with no plug, sets VCO 1 pulse width manually.", 22, dock=True)
knob("dock.pw2_int", "vco2", "INTENSITY (VCO2 PW)", "PWM amount from PW CV; with no plug, sets VCO 2 pulse width manually.", 22, dock=True)
knob("dock.vcf_cv_int", "vcf", "INTENSITY (VCF CV)", "Level of the VCF CV input.", 22, dock=True)
knob("dock.vca_cv_int", "vca", "INTENSITY (VCA CV)", "Level of the VCA CV input.", 22, dock=True)
D["parameters"] = P

# ---------------------------------------------------------------- ports
jack("jack.output", "OUTPUT", "rear", "out", "audio", "vca.out", "Mono audio output.", connector="6.35 mm", confidence="inferred", note="Jack size not stated.")
jack("jack.midi_in", "MIDI IN", "rear", "in", "midi", "midi.in", "MIDI input.", connector="5-pin DIN", confidence="inferred")
jack("jack.midi_thru", "MIDI THRU", "rear", "out", "midi", "midi.thru", "Copy of MIDI IN.", connector="5-pin DIN", confidence="inferred")
jack("jack.usb", "USB", "rear", "in", "midi", None, "Firmware updates only.", connector="USB")
J.append({"id": "jack.dock", "label": "MODULAR DOCK", "location": "rear", "direction": "in", "signal": "cv", "connector": "25-pin D-sub", "node": None, "function": "Multi-pin link to the optional Modular Dock (all dock signals)."})
J.append({"id": "power", "label": "DC 12 V", "location": "rear", "direction": "in", "signal": "power", "connector": "DC barrel", "node": None, "function": "12 V DC, 1000 mA adaptor (supplied); polarity does not matter."})
DK = {"note": "On the optional Modular Dock (22 HP Eurorack)."}
jack("dock.1voct_in", "1V/OCT IN", "patch_in", "in", "cv", "glide.in", "External 1 V/oct pitch for both VCOs (e.g. a step sequencer).", **DK)
jack("dock.1voct_out", "1V/OCT OUT", "patch_out", "out", "cv", "midi.pitch", "MIDI note pitch as 1 V/oct.", **DK)
jack("dock.gate_in", "GATE IN", "patch_in", "in", "gate", "eg.gate", "External gate, 5-10 V rising edge, triggers the envelope.", **DK)
jack("dock.gate_out", "GATE OUT", "patch_out", "out", "gate", "midi.gate", "MIDI note on/off as a gate.", **DK)
jack("dock.vco1_out", "VCO1 OUT", "patch_out", "out", "audio", "vco1.out", "Raw VCO 1.", **DK)
jack("dock.vco2_out", "VCO2 OUT", "patch_out", "out", "audio", "vco2.out", "Raw VCO 2 (or noise).", **DK)
jack("dock.vco1_cv", "VCO1 CV", "patch_in", "in", "cv", "vco1.ext_cv", "Extra pitch CV for VCO 1 (adds to 1V/OCT), via INTENSITY.", **DK)
jack("dock.vco2_cv", "VCO2 CV", "patch_in", "in", "cv", "vco2.ext_cv", "Extra pitch CV for VCO 2 (adds to 1V/OCT), via INTENSITY.", **DK)
jack("dock.pw1_cv", "VCO1 PW CV", "patch_in", "in", "cv", "vco1.pw_cv", "VCO 1 pulse width CV (square only), via INTENSITY.", **DK)
jack("dock.pw2_cv", "VCO2 PW CV", "patch_in", "in", "cv", "vco2.pw_cv", "VCO 2 pulse width CV (square only), via INTENSITY.", **DK)
jack("dock.vcf_in", "VCF IN", "patch_in", "in", "audio", "mix.ext", "External audio into the filter, summed with the VCOs unless VCOs OFF.", **DK)
jack("dock.vcf_cv", "VCF CV", "patch_in", "in", "cv", "vcf.cutoff_cv", "Cutoff CV via INTENSITY.", **DK)
jack("dock.vca_cv", "VCA CV", "patch_in", "in", "cv", "vca.cv", "VCA CV via INTENSITY.", **DK)
D["ports"] = J

# ---------------------------------------------------------------- connections
con("midi.pitch", "glide.in", "cv")
con("test.pitch", "glide.in", "cv")
con("midi.gate", "eg.gate", "gate", note="retriggers per note unless Legato (CC 90)")
con("midi.gate", "genv.gate", "gate")
con("test.gate", "eg.gate", "gate")
con("test.gate", "genv.gate", "gate")
for v in ("vco1", "vco2"):
    con("glide.out", f"{v}.pitch_cv", "cv", note="always on, or legato-only with Auto-Glide (CC 89)")
    con("midi.bend", f"{v}.pitch_cv", "cv", eq("midi.bend_on", True), note="+/-5 semitones")
    con("lfo.out", f"{v}.pitch_cv", "cv", amount="vco.lfo_int")
    con("eg.out", f"{v}.pitch_cv", "cv", amount="vco.eg_int")
    con("midi.modwheel", f"{v}.pw_cv", "cv", eq("midi.mw_pwm", True), note="square wave only")
con("vco1.out", "mix.vco1", "audio", eq("dock.vcos_off", False), amount="mix.mix")
con("vco2.out", "mix.vco2", "audio", eq("dock.vcos_off", False), amount="mix.mix")
con("mix.out", "vcf.in", "audio")
con("eg.out", "vcf.cutoff_cv", "cv", amount="vcf.eg_int")
con("lfo.out", "vcf.cutoff_cv", "cv", amount="vcf.lfo_int")
con("glide.out", "vcf.cutoff_cv", "cv", {"param": "vcf.track", "not_equals": "0"}, amount="vcf.track")
con("midi.aftertouch", "vcf.cutoff_cv", "cv", eq("midi.at_vcf", True))
con("midi.velocity", "vcf.cutoff_cv", "cv", {"all": [eq("midi.vel_vcf", True), eq("midi.vel_vca", True)]}, amount="vcf.eg_int", note="scales the EG amount; needs EG INT off centre")
con("vcf.out", "vca.in", "audio")
con("eg.out", "vca.cv", "cv", eq("vca.mode", "eg"))
con("midi.velocity", "vca.cv", "cv", {"all": [eq("vca.mode", "eg"), eq("midi.vel_vca", True)]}, note="scales the EG level")
con("genv.out", "vca.cv", "cv", eq("vca.mode", "gate"), note="ON mode holds the VCA open (no connection)")
D["connections"] = C

D["indicators"] = [
    {"id": "power_led", "module": "vca", "label": "power LED (green)", "kind": "led", "function": "Unit powered."},
    {"id": "midi_led", "module": "midi", "label": "red LED above TRIG", "kind": "led", "function": "Incoming MIDI notes; blinks during MIDI channel set-up or reset."},
    {"id": "lfo_led", "module": "lfo", "label": "LFO LED (green)", "kind": "led", "function": "From the panel figure; not described (presumably LFO rate)."},
    {"id": "eg_led", "module": "eg", "label": "EG LED (green)", "kind": "led", "function": "From the panel figure; not described (presumably envelope level)."},
    {"id": "dock_vcos_off_led", "module": "mix", "label": "VCOs OFF LED (red, Modular Dock)", "kind": "led", "function": "Lit when the VCOs are disconnected; used to check dock power."},
    {"id": "dock_contact_led", "module": "midi", "label": "CONTACT LED (green, Modular Dock)", "kind": "led", "function": "Lit when the Mono Lancet is connected."},
]
D["behaviours"] = [
    {"id": "b01", "name": "Warm-up", "applies_to": ["vco1", "vco2"], "rule": "Analogue parts need 5-10 minutes to reach stable tuning."},
    {"id": "b02", "name": "MIX extremes", "applies_to": ["mix"], "rule": "Fully left plays VCO 1 only; fully right plays VCO 2 only (e.g. noise alone)."},
    {"id": "b03", "name": "Self-oscillating filter", "applies_to": ["vcf"], "rule": "Above about 3 o'clock resonance the filter produces a sine at cutoff; with TRACK 100 it plays chromatically over about 2.5 octaves. Turn EG INT to centre when playing it."},
    {"id": "b04", "name": "Velocity chain", "applies_to": ["vca", "vcf"], "rule": "VCA velocity (CC 87) works only with VCA MODE = EG; filter velocity (CC 88) needs CC 87 on and VCF EG INT away from centre."},
    {"id": "b05", "name": "Glide modes", "applies_to": ["glide"], "rule": "Glide is always active unless GLIDE is fully left; Auto-Glide (CC 89) limits it to legato notes."},
    {"id": "b06", "name": "Modular Dock pitch", "applies_to": ["vco1", "vco2"], "rule": "Dock VCO CV inputs add to the 1V/OCT input; INTENSITY fully right gives 1 V/oct tracking."},
    {"id": "b08", "name": "No oscillator sync", "applies_to": ["vco1", "vco2"], "rule": "There is no oscillator sync, even with the Modular Dock (reviews)."},
    {"id": "b09", "name": "Persistent CC settings", "applies_to": ["midi"], "rule": "Functions switched by CC 84-90 are stored and survive power-off until changed or factory reset."},
    {"id": "b07", "name": "Manual pulse width", "applies_to": ["vco1", "vco2"], "rule": "With nothing in a dock PW CV jack, its INTENSITY knob sets that oscillator's pulse width manually; without the dock, pulse width comes only from the mod wheel."},
]
D["example_patches"] = [
    {"id": "acid_bass", "name": "Resonant bass", "source": "manual", "settings": {"vco1.wave": "saw", "vco1.oct": "16", "mix.mix": -5, "vcf.cutoff": 3, "vcf.resonance": 7, "vcf.eg_int": 3, "eg.decay": 3, "eg.sustain": 0, "vca.mode": "eg", "midi.auto_glide": True, "glide.time": 2},
     "description": "Manual mentions resonant bass sounds as typical for House and Techno. Values illustrative.", "confidence": "inferred"},
    {"id": "filter_sine", "name": "Playable filter sine", "source": "manual", "settings": {"vcf.resonance": 8, "vcf.track": "100", "vcf.eg_int": 0, "mix.mix": 0},
     "description": "Resonance past 3 o'clock, TRACK 100, envelope to cutoff off: the filter's sine plays over about 2.5 octaves. Turn MIX or VOLUME so the VCOs do not mask it.", "confidence": "stated"},
    {"id": "noise_hat", "name": "Noise hit", "source": "manual", "settings": {"vco2.wave": "noise", "mix.mix": 5, "vcf.cutoff": 8, "eg.attack": 0, "eg.decay": 1, "eg.sustain": 0, "vca.mode": "eg"},
     "description": "MIX fully right for noise alone (the manual's suggested use), short envelope.", "confidence": "inferred"},
    {"id": "dock_fm", "name": "Dock FM", "source": "manual", "settings": {"dock.vco2_cv_int": 6},
     "description": "With the Modular Dock: patch VCO1 OUT into VCO2 CV for FM; the manual suggests the VCO CV inputs for FM effects.", "confidence": "inferred"},
]
D["midi"] = {
    "receives": [{"message": "note_on"}, {"message": "note_off"}, {"message": "velocity", "note": "VCA (CC 87) and cutoff (CC 88)"}, {"message": "pitch_bend", "note": "+/-5 semitones, both VCOs (CC 84)"},
                 {"message": "control_change", "note": "CC1 mod wheel to pulse width (CC 85); CC 84-90 switch functions"}, {"message": "channel_pressure", "note": "to cutoff (CC 86)"}],
    "transmits": [], "thru": True, "cc_map": CC, "cc_map_note": "CC1 mod wheel controls pulse width when CC 85 is on.",
    "channel_note": "One channel, default 1; set by holding TRIG at power-on and sending a note.",
    "note": "No MIDI clock, program change or MIDI out mentioned; USB is for firmware updates only.",
}
D["specifications"] = {
    "vco1": "square, saw, triangle; 32', 16', 8'", "vco2": "square, saw, white noise; 16', 8', 4'; detune +/-7 semitones", "vcf": "24 dB/oct resonant low pass, self-oscillating; TRACK 0/50/100",
    "vca_modes": "EG, gate, on", "lfo": "6 waves, 0.04-90 Hz", "eg": "ADSR", "tune": "+/-1 semitone", "pitch_bend": "+/-5 semitones",
    "power": "12 V DC, 1000 mA (polarity independent)", "dimensions_mm": {"width": 210, "depth": 145, "height": 55}, "weight_kg": 0.75,
    "options": "Modular Dock (22 HP Eurorack, 3U, Doepfer A-100 compatible bus, 10-pin shrouded connector), wooden side panels",
    "dock_gate_in": "5-10 V, positive edge", "dock_depth_mm": 25, "manual_date": "2016-05 (PDF)", "lfo_sync": "none",
}
D["omitted_from_source"] = ["German section", "safety information", "general introduction text"]
D["not_in_source"] = ["envelope and glide time ranges (not found online)", "VCO frequency range (original model played MIDI notes over five octaves from C2, per Sound On Sound)", "output level and jack size (not found online)",
                      "whether dock 1V/OCT IN adds to or replaces MIDI pitch (not found online)", "whether dock VCA CV adds to the EG or replaces it (not found online)",
                      "contents of the four test sequences and the two test note pitches (not found online)", "functions of the green LFO and EG LEDs (not found online)",
                      "firmware versions and change logs (USB updates exist; no versions published)", "Modular Dock current draw (not found online)"]
D["source_inconsistencies"] = [
    "POWER is described under 'Further Control Elements' (front panel), but Figures 2 and 9 place it on the rear.",
    "Detune is 'at least +/-7 semitones' in the text and '+/-7 seminotes' in the specifications (typo).",
    "TUNE is 'within a range of +/-1 semitones' (plural for one); it is labelled under a 'VCO' heading on the panel, not VCO1.",
    "TRACK is 0/50/100 on the panel and in the text, 'OFF, 50, 100' in the specifications.",
    "VCO waveforms: 'square' in the text and on the panel, 'Rectangle' in the specifications.",
    "Mod wheel note says '(MICI CC#1)' (typo for MIDI).",
    "Factory reset uses the same first two steps as MIDI channel set-up (hold TRIG at power-on); the only difference is switching off instead of sending a note.",
    "Filter velocity (CC 88) requires VCA velocity (CC 87) on, although the CUTOFF note says velocity and aftertouch can be switched 'individually'.",
    "EG text says the envelope restarts with each note 'when Legato Mode is switched off'; the CC table says that with Legato on the envelope 'will only be triggered when playing legato', which reads as the opposite.",
    "SEQ is said to step through the test material and also that 'hitting the SEQ button will stop the playback'; TRIG also stops a sequence.",
    "Modular Dock set-up step 5 omits the switch name ('move the switch 3# to the upper position'); it is VCOs OFF, and the red LED lights because the VCOs are then disconnected.",
    "Modular Dock: heading '1V/OCT n- and output' (garbled); '25-pin Sub-D-jack'; module height '3 RU (rack units)' where Eurorack uses 3U.",
    "LFO range: the manual gives 0.04-90 Hz; Vermona's product page and Schneidersladen give about 0.05-250 Hz (the original model's range per Sound On Sound).",
    "Pitch bend: the manual gives +/-5 semitones; Vermona's product page says about +/-4 notes and Schneidersladen +/-4 whole tones.",
    "Master tune: the manual gives +/-1 semitone; Vermona's product page says +/-1 note and Schneidersladen +/-1 whole tone (Sound On Sound also says a whole tone for the original).",
    "Velocity CC 87 description: 'controlled by velocity... This works only with the VCA's MODE switch set to EG'; specifications list velocity to 'VCA (EG), VCF Cutoff' without the CC 87 dependency.",
]
D["modelling_gaps"] = [
    {"topic": "Modular Dock", "detail": "Dock jacks are modelled as patch ports with a note; dock knobs and the VCOs OFF switch are parameters with access notes. Without the dock these do not exist."},
    {"topic": "Dock 1V/OCT IN", "detail": "Modelled feeding the glide input alongside MIDI pitch (summing assumed); not stated."},
    {"topic": "Velocity", "detail": "Velocity scales the EG amount on the VCA and filter; modelled as switched CV connections."},
    {"topic": "MIX", "detail": "One crossfade parameter used as the amount on both VCO connections."},
    {"topic": "Id alignment", "detail": "vcf.*, vca.mode, vcf.track, eg.*, genv and test follow the PERfourMER MKII naming without the ch prefix."},
]
order = ["schema_version", "device", "architecture", "modules", "parameters", "ports", "connections", "indicators", "behaviours", "example_patches", "midi", "specifications",
         "omitted_from_source", "not_in_source", "source_inconsistencies", "modelling_gaps"]
path = "/mnt/user-data/outputs/vermona-mono-lancet-15_synth.json"
with open(path, "w", encoding="utf-8") as fh:
    json.dump({k: D[k] for k in order}, fh, indent=2, ensure_ascii=False)
    fh.write("\n")
print("written", path, len(M), "modules", len(P), "parameters", len(J), "ports", len(C), "connections")
