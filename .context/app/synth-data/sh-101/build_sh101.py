#!/usr/bin/env python3
"""Assemble the Roland SH-101 device file (schema 0.13.0).

Monophonic analogue synthesizer, 1982. One VCO with simultaneous pulse (manual or
LFO/ENV PWM) and saw, a sub oscillator (one octave square, two octave square or two
octave pulse) and noise into a source mixer; a resonant low-pass VCF with ENV, MOD
and KYBD depths; a VCA switched between the envelope and the gate; one ADSR with
GATE+TRIG, GATE or LFO triggering; a modulator (LFO triangle or square, random
sample and hold, or noise) on VCO and VCF; bender lever with VCO and VCF depths and
push-for-LFO; portamento with AUTO (legato) mode; 3-mode arpeggiator; 100-step
sequencer; hold; key transpose; CV/GATE in and out; external clock; battery power
and the MG-1 modulation grip. Basis of the Behringer MS-1 (modelled separately).

Source: Roland SH-101 Owner's Manual (Japanese/English, printed December 1982), with
its block diagram (p.55) and specifications (p.56).
"""
import json

S10 = {"min": 0, "max": 10}
D = {"schema_version": "0.13.0"}
M, P, J, C = [], [], [], []


def mod(id, type, name, section, desc, inputs, outputs, props=None):
    m = {"id": id, "type": type, "name": name, "panel_section": section, "description": desc}
    if props:
        m["properties"] = props
    m.update({"inputs": inputs, "outputs": outputs})
    M.append(m)


def par(id, module, label, kind, fn, control="fader", memory=None, **kw):
    p = {"id": id, "module": module, "label": label, "kind": kind}
    if "manual_ref" in kw:
        p["manual_ref"] = kw.pop("manual_ref")
    for k in ("panel_scale", "physical", "range", "values", "default"):
        if k in kw:
            p[k] = kw.pop(k)
    if memory:
        p["memory"] = memory
    p["access"] = kw.pop("access", None) or [{"type": "panel", "control": control}]
    p["function"] = fn
    for k in ("confidence", "note"):
        if k in kw:
            p[k] = kw.pop(k)
    assert not kw, kw
    P.append(p)


def fader(id, module, label, fn, **kw):
    kw.setdefault("panel_scale", S10)
    par(id, module, label, "continuous", fn, control="fader", **kw)


def knob(id, module, label, fn, **kw):
    kw.setdefault("panel_scale", S10)
    par(id, module, label, "continuous", fn, control="knob", **kw)


def sel(id, module, label, fn, vals, control="slide_switch", **kw):
    par(id, module, label, "enum", fn, control=control, values=[v if isinstance(v, dict) else {"value": v} for v in vals], **kw)


def btn(id, module, label, fn, **kw):
    par(id, module, label, "boolean", fn, control="push_button", **kw)


def jack(id, label, location, direction, signal, node, fn, connector, **kw):
    j = {"id": id, "label": label, "location": location, "direction": direction, "signal": signal, "connector": connector, "node": node, "function": fn}
    j.update(kw)
    J.append(j)


def con(frm, to, signal="audio", when=None, **kw):
    if isinstance(signal, dict):
        signal, when = "audio", signal
    c = {"id": f"c{len(C) + 1:02d}", "from": frm, "to": to, "signal": signal, "kind": "switched" if when else "fixed"}
    if when:
        c["enabled_when"] = when
    c.update(kw)
    C.append(c)


def eq(p, v):
    return {"param": p, "equals": v}


def ne(p, v):
    return {"param": p, "not_equals": v}


# ======================================================================== device
D["device"] = {
    "id": "roland-sh-101", "manufacturer": "Roland", "model": "SH-101 Monophonic Synthesizer",
    "category": "monophonic analogue synthesizer, 32 keys, with arpeggiator, 100-step sequencer and CV/gate; portable (battery, optional modulation grip)",
    "based_on": "Original Roland design, 1982 (manual printed December 1982). Recreated as the Behringer MS-1 (modelled separately).",
    "sources": [
        {"id": "manual", "title": "Roland SH-101 Owner's Manual (Japanese and English)", "kind": "user_manual", "file": "Roland_SH-101_Owners_Manual.pdf", "pages": 60,
         "note": "Every panel control with numbered callouts, waveform and filter explanations, envelope trigger modes, arpeggio, sequencer loading and editing, hold, key "
                 "transpose, CV/GATE and EXT CLK connections, modulation grip, power, 40 sample sounds drawn as panel charts, block diagram and specifications. "
                 "No MIDI (the instrument has none)."},
    ],
}
D["architecture"] = {
    "synthesis": "subtractive", "signal_path": "analogue", "voices": 1,
    "polyphony_mode": "monophonic; low-note priority in GATE and LFO trigger modes, last-note priority in GATE+TRIG",
    "poly_chain_max_units": None, "patch_memory": False,
    "patch_memory_note": "No sound memory. The sequencer keeps up to 100 steps while batteries are fitted, even on AC power or switched off.",
    "semi_modular": False,
    "panel_counts": {"keys": 32, "sliders": 19, "knobs": 3, "rotary_selectors": 2, "slide_switches": 6, "buttons": 8, "bender_lever": 1},
    "summary": ("One VCO (16' to 2', ±50 cent tune) gives pulse and sawtooth at once; pulse width is set by hand or modulated by the LFO triangle or the envelope. A sub "
                "oscillator follows the VCO one or two octaves down. Pulse, saw, sub and noise each have a mixer level and feed a resonant low-pass VCF (10 Hz to 20 kHz, "
                "self-oscillating) with envelope, modulator and keyboard-follow depths. The VCA follows the ADSR or the plain gate. A single modulator (LFO triangle, LFO "
                "square, random step, or noise) acts on VCO pitch and VCF cutoff at separate depths; its rate also clocks the arpeggiator, sequencer and LFO-triggered "
                "envelope. The bender lever bends VCO and VCF by set amounts and, pushed, adds LFO modulation. Portamento (OFF, ON, AUTO for legato only), three "
                "transpose ranges, key transpose to any key, hold, a 3-mode arpeggiator and a 100-step sequencer complete the performance side."),
}

# ======================================================================== modules
mod("kbd", "manual_controller", "Keyboard and CPU (key assigner, arpeggiator and sequencer host)", "KEYBOARD / CPU",
    "32 keys, F to C, whose lowest C is middle C at 8' with TRANSPOSE on M. The CPU assigns one note (low or last priority by trigger mode), applies TRANSPOSE (L, M, H "
    "octave switch) and KEY TRANSPOSE, drives the D/A pitch CV and the gate, holds notes with HOLD, and runs the arpeggiator and sequencer from the clock.",
    ["kbd.notes_in", "kbd.clock_in", "kbd.hold_in"], ["kbd.keys", "kbd.cv", "kbd.gate", "kbd.clock"],
    {"keys": 32, "key_range": "F to C; the lowest C is the 8th key", "transpose_switch": ["L", "M", "H"], "playable_span_keys": 56,
     "cv_scale": "1 V/octave; 0 to 5 V across the keyboard and transpose span (diagram p.30)"})
mod("porta", "slew_limiter", "Portamento", "CONTROLLER [PORTAMENTO]", "Glide between key CVs over 0 to 5 s; OFF, ON, or AUTO (only when notes overlap). Also acts on CV IN.",
    ["porta.in"], ["porta.out"], {"time_s": [0, 5]})
mod("bend", "manual_controller", "Bender lever and modulation grip", "CONTROLLER [BENDER]",
    "Lever moves left/right to bend the VCO and VCF by the VCO and VCF BEND SENS amounts; pushed away it gates the LFO modulation. The optional MG-1 grip adds an up-only "
    "bender and an LFO MOD button.", ["bend.grip_in"], ["bend.out", "bend.mod_gate"], {"vco_max_cents": 1200})
mod("lfo", "lfo", "LFO / clock", "MODULATOR [LFO/CLK RATE]", "Low-frequency oscillator, 0.1 to 30 Hz, giving triangle and square, and the internal clock for the arpeggiator, sequencer, "
    "random source and LFO trigger mode. Its rate is shown by the rate indicator.", [], ["lfo.tri", "lfo.square", "lfo.clk"], {"rate_hz": [0.1, 30]})
mod("sh", "sample_hold", "Random (sample and hold)", "MODULATOR [RANDOM]", "A new random level at each LFO/clock period. The block diagram draws RANDOM coming from the CPU's D/A converter rather than a "
    "noise-sampling circuit.", ["sh.clock"], ["sh.out"])
mod("noise", "noise", "Noise generator", "SOURCE MIXER [NOISE]", "Noise for the mixer, and a fast random modulation source in the modulator's NOISE position.", [], ["noise.out"])
mod("modsel", "cv_source_selector", "Modulator waveform selector", "MODULATOR [WAVE FORM]", "Chooses triangle, square, random or noise as the modulation signal for the VCO MOD and VCF MOD depths.",
    ["modsel.tri", "modsel.square", "modsel.random", "modsel.noise"], ["modsel.out"])
mod("lfomod", "vca", "LFO MOD gate", "CONTROLLER [LFO MOD]", "Passes the LFO triangle, at LFO MOD depth, while the bender is pushed or the grip's LFO MOD button is held.",
    ["lfomod.in", "lfomod.gate"], ["lfomod.out"])
mod("vco", "oscillator", "VCO", "VCO", "Voltage-controlled oscillator, 16' to 2' in octaves, ±50 cent tune, pulse and sawtooth outputs at once. Pulse width 50 % down to minimum, by hand or by PWM from the LFO "
    "triangle or the envelope.", ["vco.pitch_cv", "vco.pw_cv"], ["vco.pulse", "vco.saw"], {"ranges_feet": [16, 8, 4, 2], "pulse_width": "50 % to minimum"})
mod("sub", "oscillator", "Sub oscillator", "SOURCE MIXER [SUB OSC]", "Divider following the VCO: square one octave down, square two octaves down, or a narrow pulse two octaves down.",
    ["sub.in"], ["sub.oct1_square", "sub.oct2_square", "sub.oct2_pulse"])
mod("mixer", "mixer", "Source mixer", "SOURCE MIXER", "Levels for pulse, saw, sub oscillator and noise into the VCF.", ["mixer.pulse", "mixer.saw", "mixer.sub", "mixer.noise"], ["mixer.out"])
mod("vcf", "filter", "VCF", "VCF", "Resonant low-pass filter, 10 Hz to 20 kHz, self-oscillating at maximum resonance; cutoff moved by envelope, modulator, keyboard (0-100 %) and bender.",
    ["vcf.in", "vcf.cutoff_cv"], ["vcf.out"], {"mode": "low-pass", "cutoff_hz": [10, 20000], "self_oscillates": True})
mod("trig", "gate_logic", "Trigger generator", "ENV [GATE/TRIG]", "Turns the gate into envelope triggers: GATE+TRIG retriggers on every new key, GATE only after all keys are released, LFO repeatedly at the LFO rate while a key is held.",
    ["trig.gate", "trig.lfo"], ["trig.out", "trig.gate_out"])
mod("env", "envelope", "Envelope generator", "ENV", "ADSR: attack 1.5 ms to 4 s, decay 2 ms to 10 s, sustain 0-100 %, release 2 ms to 10 s. Feeds the VCF, the VCA and PWM.",
    ["env.gate"], ["env.out"], {"stages": ["attack", "decay", "sustain", "release"]})
mod("vca", "vca", "VCA", "VCA", "Amplifier controlled by the envelope or by the plain gate.", ["vca.in", "vca.cv"], ["vca.out"])
mod("arp", "arpeggiator", "Arpeggio", "ARPEGGIO", "UP, U&D or DOWN through held keys at the clock rate; plays only while two or more keys are held (or with HOLD).", ["arp.keys", "arp.clock"], ["arp.notes"])
mod("seq", "sequencer", "Sequencer", "SEQUENCER", "Up to 100 steps of pitch, rest and legato/tie, loaded from the keyboard one step per note and played at the clock rate.",
    ["seq.keys", "seq.clock"], ["seq.notes"], {"max_steps": 100})
mod("out", "output", "Output", "OUTPUT / VOLUME", "VOLUME to the output (0 dBm maximum) and stereo phones.", ["out.in"], ["out.main", "out.phones"])
D["modules"] = M

# ======================================================================== parameters
par("vco.tune", "vco", "TUNE", "continuous", "Fine tuning of the VCO, ±50 cents.", control="knob", physical={"min": -50, "max": 50, "unit": "cent"})
fader("lfo.rate", "lfo", "LFO/CLK RATE", "Speed of the LFO and random source, and tempo of arpeggio and sequencer (unless EXT CLK IN is used).", manual_ref="MOD 2",
      physical={"min": 0.1, "max": 30, "unit": "Hz"})
sel("mod.waveform", "modsel", "WAVE FORM", "Modulation signal for VCO MOD and VCF MOD.", [{"value": "triangle", "meaning": "vibrato, growl"}, {"value": "square", "meaning": "trill"},
    {"value": "random", "meaning": "random notes or filter steps at LFO rate"}, {"value": "noise", "meaning": "fast noise modulation"}], control="rotary_switch", manual_ref="MOD 1")
fader("vco.mod", "vco", "MOD", "Depth of the modulator on VCO pitch.", manual_ref="VCO 4")
sel("vco.range", "vco", "RANGE", "VCO octave. At 8' with TRANSPOSE on M the lowest C is middle C.", ["16'", "8'", "4'", "2'"], control="rotary_switch", manual_ref="VCO 1", default="8'")
fader("vco.pw", "vco", "PULSE WIDTH", "MAN: the pulse width (50 % down to minimum). LFO or ENV: the depth of pulse width modulation.", manual_ref="VCO 3")
sel("vco.pwm_mode", "vco", "PWM mode", "Source for the pulse width.", ["lfo", {"value": "man", "label": "MAN"}, "env"], manual_ref="VCO 2")
fader("mix.pulse", "mixer", "Pulse level", "Pulse level into the VCF.", manual_ref="MIX 1")
fader("mix.saw", "mixer", "Saw level", "Sawtooth level into the VCF.", manual_ref="MIX 2")
fader("mix.sub", "mixer", "SUB OSC level", "Sub oscillator level.", manual_ref="MIX 3")
sel("sub.wave", "sub", "SUB OSC waveform", "Pitch and shape of the sub oscillator.", [{"value": "oct1_square", "label": "1 OCT DOWN (square)"}, {"value": "oct2_square", "label": "2 OCT DOWN (square)"},
    {"value": "oct2_pulse", "label": "2 OCT DOWN (pulse)"}], manual_ref="MIX 4")
fader("mix.noise", "mixer", "NOISE level", "Noise level.", manual_ref="MIX 5")
fader("vcf.freq", "vcf", "FREQ", "Cutoff frequency; fully up passes the sound unchanged, fully down silences it.", manual_ref="VCF 6", physical={"min": 10, "max": 20000, "unit": "Hz"})
fader("vcf.res", "vcf", "RES", "Resonance at the cutoff; self-oscillation at maximum.", manual_ref="VCF 7")
fader("vcf.env", "vcf", "ENV", "Depth of the envelope on cutoff.", manual_ref="VCF 8")
fader("vcf.mod", "vcf", "MOD", "Depth of the modulator on cutoff.", manual_ref="VCF 9")
fader("vcf.kybd", "vcf", "KYBD", "Keyboard follow on cutoff, 0 to 100 %; usually at maximum.", manual_ref="VCF 10", physical={"min": 0, "max": 100, "unit": "%"})
sel("vca.mode", "vca", "VCA ENV/GATE", "VCA follows the envelope or the gate.", ["env", "gate"], manual_ref="VCA 11")
sel("env.trigger", "trig", "GATE/TRIG", "Envelope trigger mode and note priority.", [{"value": "gate_trig", "label": "GATE+TRIG", "meaning": "retrigger on every key; last-note priority"},
    {"value": "gate", "label": "GATE", "meaning": "retrigger only after release (legato keeps the envelope); low-note priority"},
    {"value": "lfo", "label": "LFO", "meaning": "repeat at LFO rate while held; low-note priority"}], manual_ref="ENV 5")
fader("env.attack", "env", "A", "Attack time.", manual_ref="ENV 1", physical={"min": 0.0015, "max": 4, "unit": "s"})
fader("env.decay", "env", "D", "Decay time to the sustain level; no audible effect when sustain is high.", manual_ref="ENV 2", physical={"min": 0.002, "max": 10, "unit": "s"})
fader("env.sustain", "env", "S", "Sustain level; also the level HOLD sustains at.", manual_ref="ENV 3", physical={"min": 0, "max": 100, "unit": "%"})
fader("env.release", "env", "R", "Release time.", manual_ref="ENV 4", physical={"min": 0.002, "max": 10, "unit": "s"})
knob("out.volume", "out", "VOLUME", "Output and phones level.", manual_ref="CTRL 1")
knob("porta.time", "porta", "PORTAMENTO", "Glide time.", manual_ref="CTRL 2", physical={"min": 0, "max": 5, "unit": "s"})
sel("porta.mode", "porta", "PORTAMENTO mode", "OFF never; ON always; AUTO only when the next key is pressed before the last is released.", ["auto", "off", "on"], manual_ref="CTRL 3")
sel("kbd.transpose", "kbd", "TRANSPOSE", "Shifts the keyboard (and key follow) an octave down or up. Ignored while the sequencer plays.", ["L", "M", "H"], manual_ref="CTRL 4", default="M")
fader("bend.vco", "bend", "VCO (BENDER)", "Maximum bend of VCO pitch from the lever (up to 1200 cents).", manual_ref="CTRL 5", physical={"min": 0, "max": 1200, "unit": "cent"})
fader("bend.vcf", "bend", "VCF (BENDER)", "Maximum bend of VCF cutoff from the lever.", manual_ref="CTRL 6")
fader("bend.lfo_mod", "lfomod", "LFO MOD", "Depth of LFO triangle added while the lever is pushed or the grip button held.", manual_ref="CTRL 7")
par("bend.lever", "bend", "BENDER", "continuous", "Left/right bends pitch and cutoff both ways by the VCO and VCF amounts.", physical={"min": -1, "max": 1, "unit": "normalised"},
    access=[{"type": "gesture", "gesture": "move the bender lever left or right", "when": "any_time"}], manual_ref="CTRL 8")
par("bend.push", "bend", "BENDER (push)", "boolean", "Pushing the lever away adds LFO modulation at LFO MOD depth.",
    access=[{"type": "gesture", "gesture": "push the bender lever away from you", "when": "any_time"}])
par("bend.grip", "bend", "MG-1 grip bender", "continuous", "Optional grip bender; raises pitch and cutoff only, by the BEND SENS amounts; works with the main lever.",
    physical={"min": 0, "max": 1, "unit": "normalised"}, access=[{"type": "gesture", "gesture": "move the MG-1 grip bender upwards", "when": "any_time"}])
par("bend.grip_mod", "bend", "MG-1 LFO MOD button", "boolean", "Same as pushing the lever: adds LFO modulation while held.",
    access=[{"type": "gesture", "gesture": "hold the LFO MOD button on the MG-1 grip", "when": "any_time"}])
btn("kbd.power", "kbd", "POWER", "Power on/off. Its indicator blinks at the LFO rate when batteries need replacing.")
par("arp.mode", "arp", "ARPEGGIO UP / U&D / DOWN", "enum", "Press a button to arpeggiate in that order (indicator lit); press it again to return to normal playing.",
    values=[{"value": "off"}, {"value": "up"}, {"value": "up_down", "label": "U&D"}, {"value": "down"}],
    access=[{"type": "panel", "control": "push_button", "note": "UP, U&D and DOWN buttons, each with an indicator"}])
btn("kbd.hold", "kbd", "HOLD", "Keeps notes after release at the sustain level (nothing with S at 0); keeps an arpeggio running. HOLD pedal acts the same way.")
btn("kbd.key_transpose", "kbd", "KEY TRANSPOSE", "Hold and press a key to transpose the keyboard by that key's distance from the lowest C; hold and press a C to cancel. Indicator lit while transposed.")
par("kbd.key_transpose_interval", "kbd", "Key transpose interval", "integer", "Semitone offset set with KEY TRANSPOSE: keys below the lowest C transpose down, keys above it up; the upper Cs give an octave.",
    range={"min": -7, "max": 12}, access=[{"type": "gesture", "gesture": "hold KEY TRANSPOSE and press a key", "when": "any_time"}],
    note="Range follows from a F-to-C keyboard whose 8th key is the reference C; the manual gives examples rather than limits.", confidence="inferred")
btn("seq.load", "seq", "LOAD", "Starts loading (indicator lit): each key press stores one step of pitch; press again to finish.")
btn("seq.play", "seq", "PLAY", "Starts and stops sequence playback, looping from the last step.")
btn("seq.rest", "seq", "REST", "In LOAD mode stores a rest step.", access=[{"type": "panel", "control": "push_button", "note": "KEY TRANSPOSE button while loading"}])
btn("seq.legato", "seq", "LEGATO", "In LOAD mode, hold while pressing the next key to tie or slur it to the previous step.", access=[{"type": "panel", "control": "push_button", "note": "HOLD button while loading"}])
par("kbd.key", "kbd", "keys", "integer", "Play a note; with several held the trigger mode decides priority.", range={"min": 1, "max": 32},
    access=[{"type": "gesture", "gesture": "press one of the 32 keys", "when": "any_time"}])
D["parameters"] = P

# ======================================================================== ports
jack("jack.output", "OUTPUT", "rear", "out", "audio", "out.main", "Main output, 0 dBm maximum.", "1/4 inch phone")
jack("jack.phones", "PHONES", "rear", "out", "audio", "out.phones", "Stereo headphones, 8 ohm.", "stereo 1/4 inch phone")
jack("jack.cv_out", "CV OUT", "rear", "out", "cv", "kbd.cv", "Keyboard or sequencer pitch CV, 1 V/octave, 0.415 to 5 V; follows transpose and arpeggio.", "3.5 mm mini", confidence="inferred",
     note="Connector size not stated; mini jacks inferred from the panel drawing and the PCS-4 adaptor cord for 1/4 inch gear.")
jack("jack.gate_out", "GATE OUT", "rear", "out", "gate", "kbd.gate", "Keyboard or sequencer gate: 0 V off, 10 V on (100 kohm load).", "3.5 mm mini", confidence="inferred")
jack("jack.cv_in", "CV IN", "rear", "in", "cv", "porta.in", "External pitch CV, 1 V/octave, 0 to 7 V. A plug cuts the internal CV; portamento, bender and key transpose still act.", "3.5 mm mini", confidence="inferred")
jack("jack.gate_in", "GATE IN", "rear", "in", "gate", "trig.gate", "External gate, +2.5 V or more. A plug cuts the internal gate.", "3.5 mm mini", confidence="inferred")
jack("jack.ext_clk", "EXT CLK IN", "rear", "in", "clock", "kbd.clock_in", "External clock, +2.5 V or more, one step per pulse, for arpeggio and sequencer. A plug cuts the internal clock; LFO/CLK RATE then sets only the LFO.",
     "1/4 inch phone", confidence="inferred")
jack("jack.hold", "HOLD", "rear", "in", "gate", "kbd.hold_in", "Pedal switch (DP-2): hold while pressed, like a damper pedal.", "1/4 inch phone", confidence="inferred")
jack("jack.grip", "Modulation Grip jacks", "rear", "in", "cv", "bend.grip_in", "Plugs for the optional MG-1 grip's bender and LFO MOD button.", "grip connector")
jack("power.dc", "DC IN", "rear", "in", "power", None, "9 to 12 V DC from a BOSS PSA adaptor; six UM-2 (C) cells otherwise. Keep batteries fitted to retain the sequence.", "DC barrel")
D["ports"] = J

# ======================================================================== connections
con("kbd.cv", "porta.in", "cv", kind="normalled", broken_by="jack.cv_in", note="Internal key CV until a plug is in CV IN.")
con("porta.out", "vco.pitch_cv", "cv", note="Glide applies per PORTAMENTO mode (AUTO: overlapping notes only); not during arpeggio except with ON.")
con("bend.out", "vco.pitch_cv", "cv", amount="bend.vco")
con("modsel.out", "vco.pitch_cv", "cv", amount="vco.mod")
con("lfomod.out", "vco.pitch_cv", "cv", amount="bend.vco", confidence="inferred", note="Block diagram routes LFO MOD into the bender lines, so the VCO BEND SENS scales it.")
for src, dst, v in (("lfo.tri", "modsel.tri", "triangle"), ("lfo.square", "modsel.square", "square"), ("sh.out", "modsel.random", "random"), ("noise.out", "modsel.noise", "noise")):
    con(src, dst, "cv", eq("mod.waveform", v))
con("lfo.clk", "sh.clock", "clock")
con("lfo.tri", "lfomod.in", "cv", amount="bend.lfo_mod")
con("bend.mod_gate", "lfomod.gate", "gate", note="Lever pushed or grip button held.")
con("lfo.tri", "vco.pw_cv", "cv", eq("vco.pwm_mode", "lfo"), amount="vco.pw")
con("env.out", "vco.pw_cv", "cv", eq("vco.pwm_mode", "env"), amount="vco.pw")
con("vco.pulse", "mixer.pulse", amount="mix.pulse")
con("vco.saw", "mixer.saw", amount="mix.saw")
con("vco.pulse", "sub.in", "sync", note="Sub oscillator divides the VCO.", confidence="inferred")
for o, v in (("sub.oct1_square", "oct1_square"), ("sub.oct2_square", "oct2_square"), ("sub.oct2_pulse", "oct2_pulse")):
    con(o, "mixer.sub", eq("sub.wave", v), amount="mix.sub")
con("noise.out", "mixer.noise", amount="mix.noise")
con("mixer.out", "vcf.in")
con("env.out", "vcf.cutoff_cv", "cv", amount="vcf.env")
con("modsel.out", "vcf.cutoff_cv", "cv", amount="vcf.mod")
con("porta.out", "vcf.cutoff_cv", "cv", amount="vcf.kybd", confidence="inferred",
    note="Key follow taken after portamento; it follows TRANSPOSE but not KEY TRANSPOSE (p.36).")
con("bend.out", "vcf.cutoff_cv", "cv", amount="bend.vcf")
con("lfomod.out", "vcf.cutoff_cv", "cv", amount="bend.vcf", confidence="inferred")
con("vcf.out", "vca.in")
con("env.out", "vca.cv", "cv", eq("vca.mode", "env"))
con("trig.gate_out", "vca.cv", "gate", eq("vca.mode", "gate"))
con("vca.out", "out.in", amount="out.volume")
con("kbd.gate", "trig.gate", "gate", kind="normalled", broken_by="jack.gate_in")
con("lfo.clk", "trig.lfo", "clock", eq("env.trigger", "lfo"))
con("trig.out", "env.gate", "gate")
con("lfo.clk", "kbd.clock_in", "clock", kind="normalled", broken_by="jack.ext_clk")
con("kbd.clock", "arp.clock", "clock")
con("kbd.clock", "seq.clock", "clock")
con("kbd.keys", "arp.keys", "gate", ne("arp.mode", "off"))
con("arp.notes", "kbd.notes_in", "gate", note="Arpeggiated notes; also on CV/GATE OUT.")
con("kbd.keys", "seq.keys", "gate", eq("seq.load", True), note="Only the SH-101's own keyboard can load the sequencer.")
con("seq.notes", "kbd.notes_in", "gate", eq("seq.play", True))
D["connections"] = C

# ======================================================================== indicators, behaviours
D["indicators"] = [
    {"id": "power_led", "module": "kbd", "label": "power indicator", "kind": "led", "function": "On with power; blinks at the LFO/CLK rate when batteries are low (replace within an hour)."},
    {"id": "rate_led", "module": "lfo", "label": "LFO/CLK RATE indicator", "kind": "led", "function": "Blinks at the LFO/clock rate."},
    {"id": "button_leds", "module": "kbd", "label": "button indicators", "kind": "led", "function": "LOAD, PLAY, UP, U&D, DOWN, HOLD and KEY TRANSPOSE light when active."},
]
D["behaviours"] = [
    {"id": "b01", "name": "Signal path", "applies_to": ["vco", "sub", "noise", "mixer", "vcf", "vca", "out"],
     "rule": "VCO pulse and saw, sub oscillator and noise are mixed into the low-pass VCF, then the VCA (envelope or gate), then VOLUME to output and phones."},
    {"id": "b02", "name": "Pulse width", "applies_to": ["vco"],
     "rule": "MAN: PULSE WIDTH sets the width from 50 % (square) to minimum. LFO or ENV: the same slider sets how far the LFO triangle or envelope moves the width. Width 1/n removes every nth harmonic."},
    {"id": "b03", "name": "One modulator, two depths", "applies_to": ["modsel", "lfo", "sh", "noise", "vco", "vcf"],
     "rule": "WAVE FORM picks one signal for both VCO MOD and VCF MOD: triangle (vibrato, growl), square (trill), random (a new step each LFO period: random notes or filter) or noise (fast noise modulation)."},
    {"id": "b04", "name": "Trigger modes and note priority", "applies_to": ["trig", "env", "kbd"],
     "rule": "GATE+TRIG: every new key restarts the envelope even when played legato; last-note priority. GATE: a new envelope only after all keys are released; low-note priority. "
             "LFO: the envelope repeats at the LFO rate while a key is held, the LFO restarting from its start at key-down; low-note priority."},
    {"id": "b05", "name": "Envelope extremes", "applies_to": ["env"], "rule": "With A, D, S and R all at 0 the note is an extremely short click. With a high sustain, decay has little effect."},
    {"id": "b06", "name": "Key follow and transposition", "applies_to": ["vcf", "kbd"],
     "rule": "KYBD at maximum keeps tone constant across the keyboard. The TRANSPOSE switch moves key follow with the pitch; KEY TRANSPOSE does not, so a self-oscillating VCF used as a source stays put."},
    {"id": "b07", "name": "Bender and LFO MOD", "applies_to": ["bend", "lfomod", "vco", "vcf"],
     "rule": "Lever left/right bends pitch and cutoff both ways by the VCO and VCF BEND SENS sliders (VCO up to an octave). Pushing it, or holding the grip's LFO MOD button, adds the LFO triangle "
             "at LFO MOD depth for vibrato or growl. The grip's bender only raises pitch and cutoff; both benders work together."},
    {"id": "b08", "name": "Portamento", "applies_to": ["porta"],
     "rule": "OFF: none. ON: always. AUTO: only when a key is pressed before the previous one is released. Works with the sequencer; with the arpeggiator only in ON."},
    {"id": "b09", "name": "Arpeggio", "applies_to": ["arp", "kbd"],
     "rule": "With UP, U&D or DOWN lit, chords arpeggiate at the LFO/CLK RATE (or external clock); single non-legato notes play normally. Press chord keys together or the first cycle may be uneven. "
             "Runs only while keys are held unless HOLD is on; a new chord replaces the held one. The trigger mode shapes each note; in GATE with sustain at 0 notes vanish quickly."},
    {"id": "b10", "name": "Sequencer loading", "applies_to": ["seq", "kbd"],
     "rule": "In LOAD only pitches are stored, one step per key press regardless of timing; each step is the shortest note value. Longer notes and slurs use LEGATO (hold while pressing the next key; "
             "the same key gives a tie), rests use REST. Up to 100 steps; at 100 the SH-101 leaves LOAD by itself. Only its own keyboard can load; the TRANSPOSE switch extends loading to 56 keys."},
    {"id": "b11", "name": "Sequencer playback and editing", "applies_to": ["seq"],
     "rule": "PLAY loops the sequence at the clock rate, non-legato except loaded slurs (which need the GATE trigger mode). To edit, press LOAD while the note before the change plays and load on; a "
             "shorter edit leaves the old later steps playing. Loading from the start clears the old sequence. With only shortest values and no slurs, the LFO trigger mode gives a different feel. "
             "Bender and portamento work during playback; the TRANSPOSE switch does not, but KEY TRANSPOSE does."},
    {"id": "b12", "name": "Hold", "applies_to": ["kbd", "env"],
     "rule": "HOLD keeps the note at the sustain level, so decaying sounds (S = 0) cannot be held. A DP-2 pedal in HOLD holds while pressed. Held notes and held arpeggios can be key-transposed."},
    {"id": "b13", "name": "Key transpose", "applies_to": ["kbd"],
     "rule": "Hold KEY TRANSPOSE and press a key: keys below the lowest C transpose down by their distance from it, keys above it up; the upper Cs give an octave up. Hold it and press a C to cancel."},
    {"id": "b14", "name": "CV and gate", "applies_to": ["kbd", "porta", "trig"],
     "rule": "CV/GATE OUT carry the keyboard, arpeggio and sequencer at 1 V/octave. A plug in CV IN or GATE IN cuts the internal CV or gate, making the SH-101 a module for another keyboard or sequencer "
             "(CSQ-100/600, MC-4); portamento, bender and key transpose still work."},
    {"id": "b15", "name": "Clock", "applies_to": ["lfo", "kbd", "arp", "seq"],
     "rule": "LFO/CLK RATE is the tempo for arpeggio and sequencer. A plug in EXT CLK IN cuts it: one step per pulse (rhythm machine trigger or gate outputs), and the rate slider sets only the LFO. "
             "Patching GATE OUT to EXT CLK IN with the modulator on RANDOM steps the VCF to a new random cutoff on every note."},
    {"id": "b16", "name": "Power and memory", "applies_to": ["kbd", "seq"],
     "rule": "Runs on six UM-2 cells (about 10 hours) or a BOSS PSA adaptor. With batteries fitted the sequence survives switch-off and adaptor removal; three cells in the rear row keep memory only "
             "(replace yearly). Changing cells within a minute keeps the sequence."},
]
D["example_patches"] = [
    {"id": "tuba", "name": "Tuba (sample sound 6)", "source": "manual p.43", "settings": {"kbd.transpose": "L"},
     "description": "Play with TRANSPOSE down; attack time and VCF ENV matter most.", "confidence": "stated"},
    {"id": "violin", "name": "Violin (sample sound 7)", "source": "manual p.43", "settings": {"porta.mode": "auto", "porta.time": 3},
     "description": "Portamento AUTO around 3; vibrato from the LFO MOD slider; adding pulse changes the colour.", "confidence": "stated"},
    {"id": "e_bass", "name": "Electric bass guitar (sample sound 8)", "source": "manual p.43", "settings": {"kbd.transpose": "L"}, "description": "TRANSPOSE on L; shape with VCF FREQ and ENV.", "confidence": "stated"},
    {"id": "synth_drum", "name": "Synthe drum (sample sound 17)", "source": "manual p.46", "settings": {"mod.waveform": "triangle", "vcf.mod": 5},
     "description": "Modulator triangle or square, VCF MOD about 5, LFO rate high.", "confidence": "stated"},
    {"id": "jazz_organ_1", "name": "Jazz organ I (sample sound 20)", "source": "manual p.46", "settings": {"env.attack": 0, "env.decay": 0, "env.sustain": 0, "env.release": 0},
     "description": "ADSR all at 0 drives the VCF with a key click; VCF ENV sets its level.", "confidence": "stated"},
    {"id": "funny_cat", "name": "Funny cat (sample sound 24)", "source": "manual p.47", "settings": {"env.decay": 3, "env.sustain": 2}, "description": "Play non-legato.", "confidence": "stated"},
    {"id": "barking", "name": "Barking (sample sound 30)", "source": "manual p.49", "settings": {"env.sustain": 7}, "description": "Sustain around 7 gives a howl.", "confidence": "stated"},
    {"id": "wind", "name": "Wind (sample sound 32)", "source": "manual p.49", "settings": {"kbd.hold": True}, "description": "HOLD on; RES changes the character.", "confidence": "stated"},
    {"id": "surf", "name": "Surf (sample sound 33)", "source": "manual p.50", "settings": {"kbd.hold": True}, "description": "HOLD on; adjust VCF MOD and ENV.", "confidence": "stated"},
    {"id": "space_1", "name": "Space sound I (sample sound 36)", "source": "manual p.50", "settings": {"env.attack": 10}, "description": "Attack at 10.", "confidence": "stated"},
    {"id": "random_notes", "name": "Random filter per note (applied connection)", "source": "manual p.38", "cords": [["jack.gate_out", "jack.ext_clk"]], "settings": {"mod.waveform": "random"},
     "description": "GATE OUT to EXT CLK IN, modulator on RANDOM: a new random cutoff on every note; high resonance recommended.", "confidence": "stated"},
]
D["midi"] = {"receives": [], "transmits": [], "note": "None. External control is by CV/GATE (1 V/octave) and the external clock input."}
D["specifications"] = {
    "keyboard": "32 keys (F to C)", "vco": {"ranges": ["16'", "8'", "4'", "2'"], "tune_cents": [-50, 50], "pulse_width": "50 % to minimum"},
    "vcf_cutoff_hz": [10, 20000], "vcf_key_follow_pct": [0, 100],
    "envelope": {"attack_s": [0.0015, 4], "decay_s": [0.002, 10], "sustain_pct": [0, 100], "release_s": [0.002, 10]},
    "lfo_hz": [0.1, 30], "portamento_s": [0, 5], "bender_vco_max_cents": 1200, "sequencer_steps": 100,
    "outputs": {"output": "0 dBm max", "phones": "stereo, 8 ohm"},
    "cv_gate": {"cv_out": "1 V/octave, 0.415 to 5 V", "gate_out": "0 V off, 10 V on at 100 kohm", "cv_in": "1 V/octave, 0 to 7 V", "gate_in": "+2.5 V or more", "ext_clk_in": "+2.5 V or more"},
    "power": {"dc_in_v": [9, 12], "adaptor": "BOSS PSA-120/220/240", "batteries": "6 x UM-2", "consumption_w": 1, "battery_life_h": 10},
    "dimensions_mm": {"width": 570, "depth": 311, "height": 80}, "weight_kg": 4.1,
    "accessories": "2.5 m connection cord, 6 x BR-2 (UM-2) cells", "options": ["RH-10 headphones", "DP-2 pedal switch", "MGS-1 modulation grip set", "SC-101 case", "PSA adaptor"],
}
D["omitted_from_source"] = [
    "the Japanese half of the manual, used only to cross-check the English",
    "29 of the 40 sample sounds, which are given only as drawn panel charts without stated values (names: flute, clarinet, oboe, trumpet, horn, harpsichord, electric piano I and II, accordion, "
    "xylophone, vibraphone, glockenspiel, claves, fuzz guitar, funky, jazz organ II, effect sound I and II, pulsar, gong, funky bass, synthe voice, whistle, chirping, steam locomotive, "
    "machine gun, space sound II, boat, thunder)",
    "the blank sound synthesis memo charts, effects unit suggestions and safety notes",
]
D["not_in_source"] = [
    "MIDI (none on the instrument)", "the filter slope and circuit; the manual says only low-pass",
    "the LFO's square duty cycle and the random source's range", "the noise colour",
    "whether CV OUT includes portamento", "the bender's VCF range in physical units",
    "connector sizes for CV, gate, hold and clock jacks (mini jacks inferred)",
    "the trigger point of the envelope's LFO mode relative to the LFO cycle beyond 'starts from its head'",
]
D["source_inconsistencies"] = [
    "The VCO section opens by saying the VCO creates three types of waveform, then says there are two (pulse and saw) (p.24).",
    "The Controllers page says portamento does not work during an arpeggio (p.31); the Arpeggio page says it does with the mode switch at ON (p.32).",
    "Key transpose: keys below the lowest C transpose down, yet 'any G key' transposes up a fifth, including the G below the lowest C (p.36).",
    "Key transpose: 'the two upper C keys' transpose up an octave, but 'any C except the highest' cancels transposition (p.36).",
    "Hold pedal: hold lasts while the pedal is pressed (p.39), but the sequencer page says stepping on and releasing it stops the sequence (p.34).",
    "VCF BEND SENS is described as controlling 'the pitch of the VCF' (cutoff is meant) (p.31).",
    "Phones are 8 ohm in the English specifications and 8-150 ohm in the Japanese; the adaptor is PSA-120/220/240 in English and PSA-100 in Japanese.",
    "The keyboard is listed as '32 key, F-scale' but the text refers to the lowest C as the bottom note; the transpose diagram shows keys below it, so the range is taken as F to C.",
]
D["modelling_gaps"] = [
    {"topic": "Random source", "detail": "The block diagram draws RANDOM from the CPU's D/A converter; modelled as a sample-and-hold clocked by the LFO."},
    {"topic": "LFO MOD routing", "detail": "Taken from the block diagram as passing through the VCO and VCF BEND SENS sliders; the text says only that it reaches the VCO or VCF."},
    {"topic": "Sample sounds", "detail": "Only settings stated in text are recorded as example patches; the drawn slider positions are not reliable enough to transcribe."},
    {"topic": "Circuit values", "detail": "No chip or curve information; physical ranges are the specification figures."},
]

order = ["schema_version", "device", "architecture", "modules", "parameters", "ports", "connections", "indicators", "behaviours", "example_patches", "midi", "specifications",
         "omitted_from_source", "not_in_source", "source_inconsistencies", "modelling_gaps"]
with open("/mnt/user-data/outputs/roland-sh-101_synth.json", "w", encoding="utf-8") as f:
    json.dump({k: D[k] for k in order}, f, indent=2, ensure_ascii=False)
    f.write("\n")
print("written", len(M), "modules", len(P), "parameters", len(J), "ports", len(C), "connections")
