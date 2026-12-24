#!/usr/bin/env python3
"""Assemble the Powertran / ETI Transcendent 2000 device file (schema 0.13.0).

Monophonic, pre-patched analogue kit synthesiser designed by Tim Orr for Electronics Today
International (ETI), July and August 1978, sold as a kit by Powertran Electronics. One VCO
with shape modulation, digital noise, random sample and hold, slow oscillator, state-variable
filter (LP/BP), AD filter envelope, ADSR, VCA, 37-note keyboard with sample and hold,
portamento and New Pitch Detector (NPD), REPEAT envelope control.

Sources: the two ETI articles (20-page PDF), plus online research (Science Museum Group record,
owner notes on cykong.com, Vintage Synth Explorer, sequencer.de, SMEM, MATRIXSYNTH, the
Jiggery-Pokery Rack Extension). manual_ref values are ETI printed page numbers with the month
(Jul 38-46, Aug 45-53).

Pot and switch circuit references (RVn, SWn) are from the schematics and parts list; the
panel legends are from the 'What does what and where' page (Jul 44).
"""
import json

D = {"schema_version": "0.13.0"}
M, P, J, C = [], [], [], []
DIAL = {"min": 0, "max": 10, "note": "panel dial 0-10"}


def mod(id, type, name, section, desc, inputs, outputs, props=None):
    m = {"id": id, "type": type, "name": name, "panel_section": section, "description": desc}
    if props:
        m["properties"] = props
    m.update({"inputs": inputs, "outputs": outputs})
    M.append(m)


def par(id, module, label, kind, fn, control, ref, note=None, scale=None, values=None, default=None, confidence=None, pnote=None, access=None):
    p = {"id": id, "module": module, "label": label, "kind": kind, "manual_ref": ref}
    if scale:
        p["panel_scale"] = scale
    if values:
        p["values"] = values
    if default is not None:
        p["default"] = default
    p["memory"] = "none"
    a = {"type": "panel", "control": control}
    if pnote:
        a["note"] = pnote
    p["access"] = access if access is not None else [a]
    p["function"] = fn
    if confidence:
        p["confidence"] = confidence
    if note:
        p["note"] = note
    P.append(p)


def vals(items):
    out = []
    for it in items:
        v = {"value": it[0], "label": it[1]}
        if len(it) > 2:
            v["meaning"] = it[2]
        out.append(v)
    return out


def jack(id, label, d, sig, node, fn, connector="1/4 inch mono jack", **kw):
    j = {"id": id, "label": label, "location": "rear", "direction": d, "signal": sig, "connector": connector, "node": node, "function": fn}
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


# ======================================================================== device
D["device"] = {
    "id": "powertran-transcendent-2000", "manufacturer": "Powertran Electronics (kit) / ETI (design publication)", "model": "Transcendent 2000",
    "category": "monophonic pre-patched analogue synthesiser, 37-note keyboard, home-build kit",
    "based_on": ("Designed for Electronics Today International by Tim Orr (formerly of EMS) and published as a construction project in ETI, July and August 1978. "
                 "Powertran Electronics (Andover, Hants) sold the only kit and PCB: GBP 186.50 + VAT, or GBP 172 + VAT before 30 July 1978. Single main PCB carrying all pots and switches; "
                 "wooden case. Because it was home-built, finished units vary in appearance and parts. Powertran adverts ran until at least June 1981; later Powertran designs "
                 "include the Transcendent Polysynth and Transcendent DPX. Reportedly Joy Division's first synthesiser, used with producer Martin Hannett."),
    "sources": [
        {"id": "eti", "title": "ETI 'Transcendent 2000' Music Synthesizer, parts 1 and 2 (Electronics Today International, July and August 1978)", "kind": "other",
         "file": "Transcendent_2000_Synthesizer.pdf", "pages": 20,
         "note": "Design article, not a user manual: block diagram, panel guide ('What does what and where'), full schematics with How It Works, PSU, parts list, PCB overlays, "
                 "rear panel wiring, alignment, program sheet and corrections. The panel guide page is printed sideways but legible."},
        {"id": "science_museum", "title": "Science Museum Group, 'Synthesizer. Powertran 2000 (Synthesizer PT2000) from a design by Tim Orr', object 2009-63/1", "kind": "other",
         "url": "https://collection.sciencemuseumgroup.org.uk/objects/co8185590/synthesizer-powertran-2000-synthesizer-pt2000-from-a-design-by-tim-orr",
         "note": "Kit built in 1978 by David Waters for an engineering diploma. Overall 190 x 650 mm, 0.31 kg; wood, metal, plastic, rubber."},
        {"id": "cykong", "title": "cykong.com Transcendent 2000 pages (owner notes and mods)", "kind": "other", "url": "https://cykong.com/Synths/Transcendent2000/Transcendent2000.htm",
         "note": "Stock unit: external CV slightly out of tune with standard converters and not through portamento; external gate is an S-trigger that fires only with a key held; "
                 "pedal jack on +/-12 V, not switching; flying mains lead; main PCB longer than 19 inches; VCA thump at fast settings (trimmer RV22); poor signal-to-noise; stiff switches; slow oscillator has no sync input."},
        {"id": "vse", "title": "Vintage Synth Explorer, Powertran Transcendent 2000", "kind": "other", "url": "https://vintagesynth.com/powertran/transcendent-2000",
         "note": "Pitch bend pot has no centre detent; CV is not 1 V/octave; external gate only triggers with a key held; Joy Division and Martin Hannett."},
        {"id": "matrixsynth", "title": "MATRIXSYNTH, 'Rare birds: Powertran Transcendent 2000' (Feb 2024)", "kind": "other",
         "url": "https://www.matrixsynth.com/2024/02/rare-birds-powertran-transcendent-2000.html",
         "note": "Owner hears a slight constant LFO wobble on pitch; stock CV/gate not standard 1 V/oct V-trigger."},
        {"id": "sequencer_de", "title": "sequencer.de Synth DB, Powertran Transcendent 2000", "kind": "other", "url": "https://www.sequencer.de/syns/powertran/Transcendent2000.html",
         "note": "Lists a 1982 build; 2-pole LP/BP filter; gate needs 12 V."},
        {"id": "rack_extension", "title": "Jiggery-Pokery Sound 'Transcendent 2000' Reason Rack Extension (2022)", "kind": "other", "url": "https://reasonstudios.com/shop/rack-extension/transcendent-2000",
         "note": "Software emulation; confirms triangle/saw and square/PWM shaping, key-gated and free-running repeat."},
    ],
}
D["architecture"] = {
    "synthesis": "subtractive",
    "synthesis_note": "Single VCO (ramp or square, with a shape modulator turning the ramp into a triangle or the square into a thin pulse), mixed with digital noise and an external input into a 12 dB state-variable filter, then a VCA.",
    "signal_path": "analogue",
    "signal_path_note": "All analogue except the noise source, a pseudo-random shift register clocked at about 30 kHz.",
    "voices": 1,
    "polyphony_mode": "monophonic, highest-note priority",
    "poly_chain_max_units": None,
    "patch_memory": False,
    "patch_memory_note": "No memory. ETI sold printed program sheets (six for 50p) for recording settings by hand.",
    "semi_modular": False,
    "panel_counts": {"pots": 22, "switches": 9, "keys": 37, "rear_jacks": 6, "rear_power_switch": 1},
    "panel_counts_note": ("Pre-patched. Panel sections, left to right: KB (Portamento; Pitch Bend; PITCH switch NORM/NPD), OSCILLATOR VCO (waveform switch; SHAPE CONTROL: Shape and "
                          "slow-osc shape mod; Level; PITCH CONTROL: Noise S&H, ADSR, slow-osc sine, slow-osc square; CONTROL switch KB/OSC; TUNE; TRANSPOSE -2/0/+2 oct), NOISE (Level), "
                          "OSC (Speed), FILTER VCF (Resonance, Frequency, Sweep, AD Sweep; CONTROL KB/OFF/RANDOM; SHAPE BP/LP), VCFAD (A, D; AD SINGLE SHOT/HOLD ON), "
                          "ENVELOPE (A, D, S, R; REPEAT ON/NORM/KB GATE; BYPASS ON/ADSR). Jacks and power switch are on the back panel."),
    "summary": ("The keyboard sample and hold (with portamento) sets the VCO pitch, which can also be moved by pitch bend, transpose, the ADSR, random noise S&H and the slow "
                "oscillator. VCO and noise levels mix with an external input into the filter, swept manually, by the keyboard or random S&H, by the slow oscillator, by a "
                "foot pedal and by its own bipolar AD envelope. The ADSR shapes the VCA, or the VCA can be left on. The REPEAT switch lets the slow oscillator retrigger both "
                "envelopes, freely or only while a key is held, and the NPD retriggers them on every new note in legato playing."),
}

# ======================================================================== modules
mod("kbd", "manual_controller", "Keyboard", "KB", "37-note (3 octave, C to C) keyboard with constant-current resistor chain (27R4 per note, 2.526 mA): highest note wins. Gate via a Schmitt trigger. Pitch bend pot with a central dead zone.",
    ["kbd.ext_gate"], ["kbd.pitch", "kbd.gate", "kbd.bend"], {"keys": 37, "range": "C to C", "priority": "highest note", "pitch_scale_mv_per_semitone": 69.2, "pitch_scale_mv_per_octave": 830})
mod("ksh", "sample_hold", "Keyboard sample and hold with portamento", "KB [PORTAMENTO] / OSCILLATOR [CONTROL]",
    "FET-switched sample and hold (330n polystyrene, guard ring) storing the keyboard voltage; portamento is a variable charging resistor. Triggered by the keyboard gate or by slow-oscillator pulses (stepped glide).",
    ["ksh.in", "ksh.trig"], ["ksh.out"], {"droop": "about 0.1 mV/s measured (about 692 s per semitone)", "portamento_time_constant_s": [0.0002, 0.33]})
mod("npd", "gate_logic", "New Pitch Detector", "KB [PITCH NORM/NPD]",
    "Amplifies changes on the keyboard pitch line and on new gates, and outputs a short pulse per new note (up or down). With NPD selected the pulse retriggers the AD and ADSR, so legato runs still articulate.",
    ["npd.pitch", "npd.gate"], ["npd.out"])
mod("lfo", "lfo", "Slow oscillator", "OSC [SPEED]",
    "Integrator/Schmitt triangle-square oscillator, 0.06 Hz to 20 Hz (300:1). The triangle is diode-bent into a sine. Sine: VCO vibrato, VCO shape modulation, filter sweep. Square: VCO two-tone, sampling pulses for both S&Hs, envelope REPEAT.",
    [], ["lfo.sine", "lfo.square"], {"range_hz": [0.06, 20], "outputs": ["sine (bent triangle)", "square"], "sync_input": False})
mod("noise", "noise", "Noise generator", "NOISE",
    "Digital pseudo-random noise: 18-stage shift register (4006) with XOR feedback (4030), clocked at about 30 kHz; the sequence repeats about once a second, which is inaudible. Flat-spectrum (white-like).",
    [], ["noise.out"], {"type": "pseudo-random shift register", "clock_hz": 30000, "repeat_s": 1})
mod("nsh", "sample_hold", "Random sample and hold", "OSCILLATOR [PITCH CONTROL: NOISE S&H] / FILTER [CONTROL: RANDOM]",
    "Samples the noise at the slow-oscillator rate to give random stepped voltages for VCO pitch and filter frequency.", ["nsh.in", "nsh.clock"], ["nsh.out"])
mod("vco", "oscillator", "VCO", "OSCILLATOR VCO",
    "Exponential relaxation oscillator (CA3046 pair, copper-wire tempco resistor), 1 Hz to 10 kHz. Ramp or square output; the shape modulator turns the ramp towards a triangle (full-wave rectification) or narrows the square to a thin pulse. Pitch is the sum of keyboard S&H, external VC, pitch bend, tune, transpose and four modulation pots.",
    ["vco.pitch", "vco.ext_vc", "vco.shape_mod"], ["vco.out"], {"range_hz": [1, 10000], "waveforms": ["ramp", "square"], "transpose_octaves": [-2, 0, 2], "expo_mv_per_octave": 18})
mod("mix", "mixer", "Source mixer", "OSCILLATOR [LEVEL] / NOISE [LEVEL]", "Sums the VCO and noise (each with a level pot) into the filter input, where the external audio input also joins (no level control).",
    ["mix.vco", "mix.noise", "mix.ext"], ["mix.out"])
mod("vcf", "filter", "VCF", "FILTER VCF",
    "Voltage-controlled state-variable filter (CA3080 integrators, 2-pole) with lowpass and bandpass outputs selected by SHAPE. Resonance from Q 1 to self-oscillation, which gives a low-distortion sine about 10 dB louder than the filtered signal. Same exponential response as the VCO.",
    ["vcf.in", "vcf.cv", "vcf.ad", "vcf.pedal"], ["vcf.lp", "vcf.bp"], {"poles": 2, "slope_db_per_oct": 12, "outputs": ["lowpass", "bandpass"], "self_oscillation": True})
mod("vcfad", "envelope", "VCF AD envelope", "VCFAD", "Attack-decay envelope (exponential, 4 ms to 2 s) used only to sweep the filter, through the bipolar AD SWEEP pot. SINGLE SHOT runs attack then decay; HOLD ON holds at the peak until the key is released.",
    ["vcfad.gate", "vcfad.retrig"], ["vcfad.out"], {"stages": "AD", "times_s": [0.004, 2], "peak_v": 8.7})
mod("rpt", "gate_logic", "Repeat control", "ENVELOPE [REPEAT]", "Chooses what starts the AD and ADSR: the keyboard gate (NORM), the slow-oscillator square continuously (ON), or the slow-oscillator square only while a key is held (KB GATE).",
    ["rpt.gate", "rpt.clock"], ["rpt.out"])
mod("adsr", "envelope", "ADSR", "ENVELOPE", "Exponential ADSR, time constants 5 ms to 2 s, sustain from full on to off. Drives the VCA and is also available as a VCO pitch source. Always goes to release when the gate ends.",
    ["adsr.gate", "adsr.retrig"], ["adsr.out"], {"stages": "ADSR", "times_s": [0.005, 2]})
mod("vca", "vca", "VCA", "ENVELOPE [BYPASS]", "CA3080 VCA. BYPASS ON feeds a fixed current so the output stays on regardless of the ADSR. Off level is set by preset RV28 (at least 40 dB attenuation at sustain 0).",
    ["vca.in", "vca.cv"], ["vca.out"])
mod("out", "output", "Output buffer", "rear panel", "Buffer with two outputs: HIGH (typically 0 dBm) and LOW (typically -20 dBm, via a 1k/100R divider).",
    ["out.in"], ["out.high", "out.low"], {"high_dbm": 0, "low_dbm": -20})
D["modules"] = M

# ======================================================================== parameters
par("kbd.portamento", "ksh", "PORTAMENTO", "continuous", "Glide between notes, set by the sample and hold charging resistance.", "knob", "Jul 44, Jul 46",
    scale={"min": 0, "max": 10, "note": "FAST 0 - 10 SLOW"}, pnote="RV2, 1M log",
    note="How It Works gives a charging time of about 0.2 ms (anticlockwise) to 330 ms (clockwise); the panel guide says glide rates up to several seconds (logged).")
par("kbd.pitch_bend", "kbd", "PITCH BEND", "continuous", "Bends the VCO about +/-1/2 octave; two diodes give a dead zone in the centre so the tuning can be found again.", "knob", "Jul 38, Jul 44",
    scale={"min": -1, "max": 1, "note": "drawn as DOWN / UP with arrows; centre is a dead zone"}, pnote="RV4, 10k lin; no physical centre detent (VSE)")
par("kbd.npd", "npd", "PITCH (NORM / NPD)", "enum", "NPD retriggers the AD and ADSR on every new pitch so fast legato runs articulate; NORM needs a new key press for a new envelope.", "slide_switch", "Jul 40, Jul 44",
    values=vals([("norm", "NORM", "envelopes start only from a new keyboard gate"), ("npd", "NPD", "new pitch (or repressed key) also retriggers AD and ADSR")]),
    note="Corrections (Aug 53): C17 changed to 4n7 to increase NPD sensitivity; C9 removed to stop clicking on keyboard operation.")
par("ksh.control", "ksh", "CONTROL (KB / OSC)", "enum", "What triggers the keyboard sample and hold driving the VCO.", "slide_switch", "Jul 38, Jul 44",
    values=vals([("kb", "KB", "keyboard gate: normal playing"), ("osc", "OSC", "slow-oscillator pulses: pitch moves towards each new note in exponentially decreasing steps")]))
par("vco.waveform", "vco", "Waveform", "enum", "VCO output waveform.", "rotary_switch", "Jul 41, Jul 44", values=vals([("ramp", "Ramp", "odd and even harmonics; shaping turns it towards a triangle"),
    ("square", "Square", "odd harmonics; shaping narrows it to a thin pulse")]), pnote="SW4, 1-pole 2-way rotary")
par("vco.shape", "vco", "SHAPE", "continuous", "Manual waveform shape: ramp towards triangle, or square towards thin pulse.", "knob", "Jul 44, Aug 48", scale={"min": 0, "max": 10, "note": "MIN 0 - 10 MAX"}, pnote="RV14, 10k lin")
par("vco.shape_mod", "vco", "SHAPE CONTROL (slow osc sine)", "continuous", "Depth of shape modulation by the slow-oscillator sine (pulse-width modulation on the square; at about 1 Hz it can sound like two VCOs).", "knob", "Jul 38, Jul 44",
    scale={"min": 0, "max": 10, "note": "OFF 0 - 10 MAX"}, pnote="RV10, 10k lin; legend is a sine symbol")
par("vco.level", "mix", "LEVEL (VCO)", "continuous", "VCO level into the filter.", "knob", "Jul 44", scale={"min": 0, "max": 10, "note": "OFF 0 - 10 MAX"}, pnote="RV16, 100k log")
for pid, lbl, fn, rv in (("vco.mod_noise_sh", "NOISE S&H", "Random pitch from the noise sample and hold, changing at the slow-oscillator rate.", "RV6"),
                         ("vco.mod_adsr", "ADSR", "ADSR bends the VCO pitch (autobend).", "RV7"),
                         ("vco.mod_sine", "PITCH CONTROL (slow osc sine)", "Vibrato from the slow-oscillator sine.", "RV8"),
                         ("vco.mod_square", "PITCH CONTROL (slow osc square)", "Two-tone (trill) modulation from the slow-oscillator square.", "RV9")):
    par(pid, "vco", lbl, "continuous", fn, "knob", "Jul 38, Jul 44", scale={"min": 0, "max": 10, "note": "OFF 0 - 10 MAX"}, pnote=f"{rv}, 10k lin",
        note="Schematic labels RV8 'RAMP' although the panel and text describe the slow-oscillator sine (vibrato)." if rv == "RV8" else None)
par("vco.tune", "vco", "TUNE", "continuous", "Manual tuning to match other instruments.", "knob", "Jul 38, Jul 44", scale={"min": -1, "max": 1, "note": "unmarked; centre nominal"},
    pnote="RV5, 100k lin; screwdriver adjustment through the panel", note="The article calls it a screwdriver-adjusted pot; the panel shows TUNE above a small access hole.")
par("vco.transpose", "vco", "TRANSPOSE", "enum", "Shifts the VCO by two octaves either way, giving a 7-octave keyboard range.", "slide_switch", "Jul 38, Jul 44",
    values=vals([("-2", "-2 OCT"), ("0", "0"), ("+2", "+2 OCT")]), default="0", pnote="SW5 (corrected from SW3), 3-position double-pole slide")
par("noise.level", "mix", "LEVEL (NOISE)", "continuous", "Noise level into the filter.", "knob", "Jul 44, Jul 45", scale={"min": 0, "max": 10, "note": "OFF 0 - 10 MAX"}, pnote="RV33, 10k log")
par("lfo.speed", "lfo", "SPEED", "continuous", "Slow oscillator rate, 0.06 Hz to 20 Hz. Also sets the random S&H rate, the S&H stepped glide rate and the envelope repeat rate.", "knob", "Jul 44, Jul 45",
    scale={"min": 0, "max": 10, "note": "SLOW 0 - 10 FAST"}, pnote="RV32, 100k log")
par("vcf.resonance", "vcf", "RESONANCE", "continuous", "Filter Q from 1 to self-oscillation (a low-distortion sine).", "knob", "Jul 43, Jul 44", scale={"min": 0, "max": 10, "note": "MIN 0 - 10 OSC"}, pnote="RV19, 10k log")
par("vcf.frequency", "vcf", "FREQUENCY", "continuous", "Manual filter frequency over the audio range.", "knob", "Jul 44", scale={"min": 0, "max": 10, "note": "MIN 0 - 10 MAX"}, pnote="RV17, 10k lin, -12 V to +12 V")
par("vcf.sweep", "vcf", "SWEEP (slow osc sine)", "continuous", "Filter sweep depth from the slow-oscillator sine.", "knob", "Jul 44", scale={"min": 0, "max": 10, "note": "OFF 0 - 10 MAX"}, pnote="RV18, 10k lin")
par("vcf.ad_sweep", "vcf", "AD SWEEP", "continuous", "Depth and direction of the AD envelope sweep: one way sweeps up, the other down, with a dead zone at 0. The second gang shifts DC so FREQUENCY needn't be retuned.", "knob", "Aug 50, Jul 44",
    scale={"min": -5, "max": 5, "note": "0 at top centre, 1-5 each side"}, pnote="RV30/31, 10k lin dual gang",
    note="Which side sweeps up is not marked; the panel shows envelope symbols at each end.")
par("vcf.control", "vcf", "CONTROL (KB / OFF / RANDOM)", "enum", "Extra filter frequency source.", "slide_switch", "Jul 44, Aug 50",
    values=vals([("kb", "KB", "filter tracks the keyboard (aligned to 1 octave per octave by preset RV20)"), ("off", "OFF", "no extra source"),
                 ("random", "RANDOM", "random S&H voltage: the 'random filtering' sound")]), pnote="SW10 (named in the corrections), 3-position double-pole slide")
par("vcf.shape", "vcf", "SHAPE (BP / LP)", "enum", "Which filter output goes to the VCA.", "slide_switch", "Jul 43, Jul 44",
    values=vals([("bp", "BP", "bandpass: quieter, only harmonics near resonance pass"), ("lp", "LP", "lowpass")]), pnote="SW6")
par("vcf.pedal", "vcf", "Foot pedal", "continuous", "Optional pedal (100k pot RV21 across +/-12 V via 2k2 resistors) sweeps the filter frequency.", "knob", "Jul 43",
    scale={"min": -1, "max": 1, "note": "pedal travel; -12 V to +12 V"}, access=[{"type": "gesture", "gesture": "move the foot pedal", "when": "any_time"}],
    note="Kit option ('one foot pedal unit with cable (optional)').")
par("vcfad.attack", "vcfad", "VCFAD A", "continuous", "AD attack time.", "knob", "Jul 42, Jul 44", scale={"min": 0, "max": 10, "note": "FAST 0 - 10 SLOW"}, pnote="RV26, 1M log")
par("vcfad.decay", "vcfad", "VCFAD D", "continuous", "AD decay time.", "knob", "Jul 42, Jul 44", scale={"min": 0, "max": 10, "note": "FAST 0 - 10 SLOW"}, pnote="RV23, 1M log")
par("vcfad.mode", "vcfad", "AD (SINGLE SHOT / HOLD ON)", "enum", "AD behaviour while the key is held.", "slide_switch", "Jul 40, Jul 42, Jul 44",
    values=vals([("single_shot", "SINGLE SHOT", "attacks to the peak and decays even if the key is still down"), ("hold_on", "HOLD ON", "holds at the peak until the key is released")]), pnote="SW8")
par("adsr.attack", "adsr", "ENVELOPE A", "continuous", "ADSR attack time.", "knob", "Jul 42, Jul 44", scale={"min": 0, "max": 10, "note": "FAST 0 - 10 SLOW"}, pnote="RV24, 1M log")
par("adsr.decay", "adsr", "ENVELOPE D", "continuous", "ADSR decay time.", "knob", "Jul 44", scale={"min": 0, "max": 10, "note": "FAST 0 - 10 SLOW"}, pnote="RV25 or RV27, 1M log",
    confidence="inferred", note="The text does not say which of RV25 and RV27 is decay and which is release.")
par("adsr.sustain", "adsr", "ENVELOPE S", "continuous", "Sustain level: 10 removes the decay (attack-hold-release); 0 gives an AD envelope.", "knob", "Jul 40, Jul 44",
    scale={"min": 0, "max": 10, "note": "QUIET 0 - 10 LOUD"}, pnote="RV29, 10k lin")
par("adsr.release", "adsr", "ENVELOPE R", "continuous", "ADSR release time.", "knob", "Jul 44", scale={"min": 0, "max": 10, "note": "FAST 0 - 10 SLOW"}, pnote="RV25 or RV27, 1M log", confidence="inferred",
    note="See adsr.decay.")
par("rpt.mode", "rpt", "REPEAT", "enum", "What starts the AD and ADSR.", "slide_switch", "Jul 40, Jul 44",
    values=vals([("on", "ON", "slow-oscillator square retriggers both envelopes continuously"), ("norm", "NORM", "keyboard gate only (one cycle per key press)"),
                 ("kb_gate", "KB GATE", "slow-oscillator retriggers only while a key is held, e.g. a fast plucked 'banjo'")]), default="norm", pnote="SW7, 3-position double-pole slide")
par("vca.bypass", "vca", "BYPASS (ON / ADSR)", "enum", "VCA control.", "slide_switch", "Jul 43, Jul 44",
    values=vals([("on", "ON", "VCA held on: constant output, unaffected by the ADSR"), ("adsr", "ADSR", "VCA follows the ADSR")]), default="adsr", pnote="SW9")
par("power", "out", "POWER", "boolean", "Mains on/off (switch with neon).", "toggle_switch", "Aug 53", pnote="SW1, DPDT 250 V AC; back panel")
D["parameters"] = P

# ======================================================================== ports
jack("jack.pedal", "VCF FOOT PEDAL", "in", "cv", "vcf.pedal", "Foot pedal for filter sweep: stereo jack carrying +12 V and -12 V through 2k2 resistors to the pedal pot; the wiper returns the control voltage.",
     connector="1/4 inch stereo jack", manual_ref="Jul 43, Aug 53", note="Not a switching jack (cykong).")
jack("jack.ext_vc", "EXT VC IN", "in", "cv", "vco.ext_vc", "External pitch CV, summed with the keyboard at the VCO.", manual_ref="Jul 38, Jul 41, Aug 53",
     note="Enters through 56k against about 46k for the 830 mV/oct keyboard, so about 1 V/oct by resistor ratio but with no trimmer; bypasses portamento.")
jack("jack.ext_gate", "EXT GATE IN", "in", "gate", "kbd.ext_gate", "External trigger/gate joining the keyboard gate line ('allows a sequencer to be wired').", manual_ref="Jul 46, Aug 53",
     note="Owners report a negative-going S-trigger that only works while a key is held on a stock unit (cykong, VSE).")
jack("jack.vcf_audio_in", "VCF AUDIO IN", "in", "audio", "mix.ext", "External audio into the filter input; about 1 V for best results; no level control.", manual_ref="Jul 45, Aug 53")
jack("jack.low_out", "LOW OUT", "out", "audio", "out.low", "Output, typically -20 dBm.", manual_ref="Jul 43, Aug 53")
jack("jack.high_out", "HIGH OUT", "out", "audio", "out.high", "Output, typically 0 dBm.", manual_ref="Jul 43, Aug 53")
jack("power.mains", "Mains", "in", "power", None, "Fixed three-core mains lead through a hole in the back panel; 0.5 A fuse; 240 V to 15-0-15 V transformer; regulated +/-12 V (80 mA per rail).",
     connector="fixed mains lead", manual_ref="Jul 40, Aug 47")
D["ports"] = J

# ======================================================================== connections
con("kbd.pitch", "ksh.in", "cv")
con("kbd.gate", "ksh.trig", "gate", eq("ksh.control", "kb"))
con("lfo.square", "ksh.trig", "clock", eq("ksh.control", "osc"), note="stepped glide between notes")
con("ksh.out", "vco.pitch", "cv", note="830 mV/octave from the S&H, attenuated to 18 mV/octave at the expo converter (pitch spread preset RV3)")
con("kbd.bend", "vco.pitch", "cv", amount="kbd.pitch_bend")
con("nsh.out", "vco.pitch", "cv", amount="vco.mod_noise_sh")
con("adsr.out", "vco.pitch", "cv", amount="vco.mod_adsr")
con("lfo.sine", "vco.pitch", "cv", amount="vco.mod_sine")
con("lfo.square", "vco.pitch", "cv", amount="vco.mod_square")
con("lfo.sine", "vco.shape_mod", "cv", amount="vco.shape_mod")
con("noise.out", "nsh.in", "cv")
con("lfo.square", "nsh.clock", "clock")
con("kbd.pitch", "npd.pitch", "cv")
con("kbd.gate", "npd.gate", "gate")
con("vco.out", "mix.vco", "audio", amount="vco.level")
con("noise.out", "mix.noise", "audio", amount="noise.level")
con("mix.out", "vcf.in", "audio")
con("ksh.out", "vcf.cv", "cv", eq("vcf.control", "kb"), note="keyboard tracking")
con("nsh.out", "vcf.cv", "cv", eq("vcf.control", "random"))
con("lfo.sine", "vcf.cv", "cv", amount="vcf.sweep")
con("vcfad.out", "vcf.ad", "cv", amount="vcf.ad_sweep")
con("vcf.lp", "vca.in", "audio", eq("vcf.shape", "lp"))
con("vcf.bp", "vca.in", "audio", eq("vcf.shape", "bp"))
con("kbd.gate", "rpt.gate", "gate")
con("lfo.square", "rpt.clock", "clock", {"any": [eq("rpt.mode", "on"), eq("rpt.mode", "kb_gate")]})
con("rpt.out", "vcfad.gate", "gate")
con("rpt.out", "adsr.gate", "gate")
con("npd.out", "vcfad.retrig", "gate", eq("kbd.npd", "npd"))
con("npd.out", "adsr.retrig", "gate", eq("kbd.npd", "npd"))
con("adsr.out", "vca.cv", "cv", eq("vca.bypass", "adsr"))
con("vca.out", "out.in", "audio")
D["connections"] = C

# ======================================================================== indicators
D["indicators"] = [{"id": "neon", "module": "out", "label": "power switch neon", "kind": "led", "function": "Neon lamp in the mains switch, lit when power is on (no LEDs on the panel).", "confidence": "inferred",
                    "note": "The rear panel wiring caption says the supplied mains switch contains a neon; its visibility from the front is not stated."}]

# ======================================================================== behaviours
B = [
    ("Highest-note priority", ["kbd"], "With several keys down the resistor chain gives the voltage of the highest note."),
    ("Analogue memory", ["ksh"], "The keyboard voltage is held in a sample and hold after release; droop is about 0.1 mV/s (roughly 11.5 minutes per semitone)."),
    ("Portamento in the S&H", ["ksh"], "Portamento slows the S&H charging, so it acts on keyboard pitch only; external VC enters later and does not glide."),
    ("Stepped glide", ["ksh", "lfo"], "With CONTROL on OSC, the S&H samples at the slow-oscillator rate, so the VCO steps towards each new note in exponentially decreasing steps."),
    ("New Pitch Detector", ["npd", "vcfad", "adsr"], "NPD outputs a pulse whenever the pitch line changes (up or down) or a key is re-pressed, and retriggers both envelopes; releasing the last note gives no pulse."),
    ("Contact order hiccup", ["kbd"], "If a key's gate contact closes before its pitch contact, the envelope starts at the previous pitch for 10-20 ms; the fix is to bend the gate contact."),
    ("Repeat", ["rpt", "vcfad", "adsr"], "REPEAT ON retriggers both envelopes from the slow-oscillator square continuously; KB GATE only while a key is held; NORM from the keyboard only."),
    ("Release always wins", ["vcfad", "adsr"], "Whatever the mode, releasing the key sends the AD into decay and the ADSR into release, even mid-attack."),
    ("ADSR extremes", ["adsr"], "Sustain 10 gives attack-hold-release with no decay; sustain 0 gives a plain AD; sustain about 4 with fast attack, moderate decay and faster release suggests a piano."),
    ("Bipolar AD sweep", ["vcf", "vcfad"], "AD SWEEP sweeps up on one side of centre and down on the other, with a dead zone at 0; the second gang compensates DC so the filter frequency stays put."),
    ("Self-oscillation", ["vcf"], "At full resonance the filter becomes a stable sine oscillator about 10 dB louder than in filter mode; with CONTROL on KB it can be played from the keyboard."),
    ("Bandpass level", ["vcf"], "The bandpass output is generally quieter than the lowpass."),
    ("Random filtering", ["vcf", "nsh"], "CONTROL on RANDOM moves the filter to a new random frequency at the slow-oscillator rate."),
    ("Two VCOs from one", ["vco", "lfo"], "Square wave with shape modulation from the slow oscillator at about 1 Hz can sound like two oscillators."),
    ("Bypass drone", ["vca"], "BYPASS ON holds the VCA open, so sound continues with no key held (the ADSR can still bend pitch)."),
    ("VCA thump", ["vca"], "Fast attack and decay can cause audible thumps through the VCA; preset RV22 sets the minimum (owners report it is never fully removed)."),
    ("External CV", ["vco"], "EXT VC is summed directly into the VCO at about 1 V/octave with no calibration trimmer; owners find it slightly out of tune with standard converters."),
    ("External gate", ["kbd"], "The article presents EXT GATE IN as a sequencer input; owners report it is a negative-going S-trigger that works only while a key is held, fixed by a jumper."),
    ("Drift", ["vco"], "Pitch is temperature- and supply-sensitive; the design uses a tempco resistor and a tightly regulated supply, and the PSU stays in regulation down to about 190 V AC mains."),
]
D["behaviours"] = [{"id": f"b{i + 1:02d}", "name": n, "applies_to": a, "rule": r} for i, (n, a, r) in enumerate(B)]

# ======================================================================== examples
EX = [
    ("piano", "Piano-like envelope", "ETI Jul 40", {"adsr.attack": 0, "adsr.decay": 5, "adsr.sustain": 4, "adsr.release": 3, "vca.bypass": "adsr", "rpt.mode": "norm"},
     "Fast attack, moderately slow decay, sustain at 4 and a faster release to imitate string damping. Decay and release values are illustrative.", "inferred"),
    ("banjo", "Fast plucked banjo", "ETI Jul 40", {"rpt.mode": "kb_gate", "lfo.speed": 7, "adsr.attack": 0, "adsr.decay": 2, "adsr.sustain": 0, "adsr.release": 1},
     "REPEAT on KB GATE retriggers the envelope while a key is held. Rate and times are illustrative.", "inferred"),
    ("ahr", "Attack, hold, release", "ETI Jul 40", {"adsr.sustain": 10}, "Sustain at 10 removes the decay phase.", "stated"),
    ("legato_pluck", "Short plucks in fast runs", "ETI Jul 40, Jul 44", {"adsr.sustain": 0, "adsr.attack": 0, "adsr.decay": 2, "kbd.npd": "npd"},
     "Sustain 0 gives an AD envelope; NPD retriggers it on every new note so legato runs don't drop notes. Decay value illustrative.", "inferred"),
    ("two_vco", "Two-VCO effect", "ETI Jul 38", {"vco.waveform": "square", "vco.shape_mod": 5, "lfo.speed": 3},
     "Modulating the square's mark-space ratio at about 1 Hz sounds like two oscillators. Speed setting for about 1 Hz is illustrative.", "inferred"),
    ("random_filter", "Random filtering", "ETI Jul 44, Aug 50", {"vcf.control": "random", "vcf.resonance": 6, "vco.waveform": "ramp"},
     "The filter jumps to random frequencies at the slow-oscillator rate. Resonance value illustrative.", "inferred"),
    ("stepped_glide", "Stepped glide", "ETI Jul 38, Jul 44", {"ksh.control": "osc", "lfo.speed": 6}, "The VCO moves between notes in exponentially decreasing steps.", "inferred"),
]
D["example_patches"] = [{"id": i, "name": n, "source": s, "settings": st, "description": d, "confidence": c} for i, n, s, st, d, c in EX]

D["midi"] = {"receives": [], "transmits": [], "note": "None (1978). Control by EXT VC IN and EXT GATE IN; owners have added MIDI-to-CV converters."}

D["specifications"] = {
    "voices": 1, "keys": 37, "keyboard_range": "C to C, 3 octaves", "vco_range_hz": [1, 10000], "transpose_octaves": 2, "keyboard_span_octaves": 7,
    "pitch_bend": "about +/-1/2 octave with centre dead zone", "slow_osc_hz": [0.06, 20], "noise_clock_hz": 30000, "vcf": "2-pole state variable, LP/BP, Q 1 to self-oscillation",
    "vcf_ad_times_s": [0.004, 2], "adsr_times_s": [0.005, 2], "adsr_sustain_off_attenuation_db": 40, "keyboard_cv_mv_per_octave": 830, "ext_vc": "about 1 V/octave (by design)",
    "ext_audio_level_v": 1, "outputs": {"high_dbm": 0, "low_dbm": -20}, "supply": "+/-12 V regulated (uA723 + tracking negative rail), 80 mA per rail, 240 V AC mains, 0.5 A fuse",
    "dimensions_mm": [650, 190], "dimensions_note": "Width x front-to-back from the Science Museum record of one kit build; height not recorded. Builds vary.",
    "weight_note": "The Science Museum record gives 0.31 kg, which cannot be right for a wooden case with a mains transformer.",
    "kit_price": "GBP 186.50 + VAT (introductory GBP 172 + VAT before 30 July 1978)", "construction": "single main PCB with all pots and switches mounted on it, PSU board, three keyboard contact boards, wooden case",
}
D["omitted_from_source"] = [
    "component-level How It Works detail beyond what affects behaviour", "parts list values", "PCB overlays", "keyboard mechanical fitting and contact block assembly",
    "alignment procedures; internal presets RV1 (+12 V), RV3 (keyboard pitch spread), RV11 and RV15 (shape), RV12/RV13 (transpose), RV20 (VCF spread), RV22 (VCA balance), RV28 (VCA off level)",
    "PSU circuit detail",
]
D["not_in_source"] = [
    "case height and a usable weight", "output impedance", "which of RV25 and RV27 is ADSR decay or release", "which side of AD SWEEP sweeps up",
    "slow oscillator speed against dial position", "pot values for times other than the end points",
    "Research filled: Science Museum dimensions; owner reports on external CV, external gate, pedal jack wiring, mains lead, PCB length, VCA thump, noise, stiff switches and no LFO sync; "
    "Joy Division and Martin Hannett; later Powertran models; the Rack Extension emulation. See device.sources.",
]
D["source_inconsistencies"] = [
    "'9 switch functions, 22 pots and 6 input jacks' (Jul 38): the six jacks are four inputs and two outputs.",
    "Keyboard S&H droop: 'about 15 minutes per semitone' (Jul 38) versus 0.1 mV/s giving 692 s (about 11.5 minutes) per semitone (Jul 46); the same paragraph is also printed with '6922 seconds'.",
    "Portamento: the panel guide says glide rates up to several seconds; How It Works gives a charging time of 0.2 ms to 330 ms.",
    "VCF AD fast time: '5 to 10 mS' on the panel guide versus 'of the order of 4 mS' in How It Works.",
    "Pitch bend: the VCO alignment text says the bend voltage is fed in via 180k; the schematic and parts list give R32 as 680k.",
    "The Transpose switch is labelled SW3 on the schematic; the August corrections say SW5. The undesignated KB/Noise (filter CONTROL) switch is SW10.",
    "VCO shape alignment (Aug 48) says to rotate preset RV15 to hear modulation at the slow-oscillator rate; on the schematic the slow-oscillator shape modulation pot is RV10 and RV15 is a preset.",
    "The schematic labels pitch pot RV8 'RAMP' while the panel and text describe it as the slow-oscillator sine (vibrato).",
    "Between sources: the article says EXT VC IN has 1 V/octave sensitivity and EXT GATE IN lets a sequencer drive the synth; owners report the external CV is out of tune with standard converters and the gate only fires with a key held (cykong, VSE, MATRIXSYNTH).",
    "Between sources: Science Museum weight 0.31 kg is implausible; sequencer.de lists a 1982 build although the design dates from 1978 (kits sold for several years).",
]
D["modelling_gaps"] = [
    {"topic": "Kit variation", "detail": "Every unit was home-built, and many were modified (MIDI, sub-oscillator, CV fixes). The model follows the published ETI design and notes owner-reported stock behaviour separately."},
    {"topic": "Rear jacks as patch points", "detail": "The six jacks are fixed inputs and outputs, not patch points; the internal routing is pre-patched and modelled as fixed and switched connections."},
    {"topic": "Dial scales", "detail": "Pots are recorded with their printed 0-10 dial (panel_scale); the article gives physical units only at the ends of some ranges."},
    {"topic": "Envelope retrigger paths", "detail": "The repeat control, NPD reset and release-on-key-up are behaviours; the schema has no field for envelope reset priority."},
    {"topic": "Tune pot", "detail": "TUNE is a screwdriver adjustment through the panel; recorded as a knob with a note, as the schema has no trimmer control type."},
    {"topic": "Memory", "detail": "No memory; ETI's paper program sheets are noted in architecture only."},
]

order = ["schema_version", "device", "architecture", "modules", "parameters", "ports", "connections", "indicators", "behaviours", "example_patches", "midi",
         "specifications", "omitted_from_source", "not_in_source", "source_inconsistencies", "modelling_gaps"]
for p in P:
    if p.get("note") is None:
        p.pop("note", None)
with open("/mnt/user-data/outputs/powertran-transcendent-2000_synth.json", "w", encoding="utf-8") as f:
    json.dump({k: D[k] for k in order}, f, indent=2, ensure_ascii=False)
    f.write("\n")
print("written", len(M), "modules", len(P), "parameters", len(J), "ports", len(C), "connections")
