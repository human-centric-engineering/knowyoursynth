#!/usr/bin/env python3
"""Assemble the Moog Minimoog Model D (reissue) device file (schema 0.13.0).

Source: Minimoog Model D owner's manual (84 pages, (c)2022 Moog Music). manual_ref values are PDF page numbers
(the printed page numbers match). Signal flow diagram pp52-53 read from the page images.
Patch sheets pp55-76 are panel drawings: names and notes are recorded, settings are not transcribed.
"""
import json

U10 = {"min": 0, "max": 10}
ORDER = ["schema_version", "device", "architecture", "modules", "parameters", "ports", "connections", "indicators", "behaviours", "example_patches", "midi",
         "specifications", "omitted_from_source", "not_in_source", "source_inconsistencies", "modelling_gaps"]
D = {"schema_version": "0.13.0"}
M, P, J, C = [], [], [], []


def mod(id, type, nm, section, desc, inputs, outputs, props=None):
    m = {"id": id, "type": type, "name": nm, "panel_section": section, "description": desc}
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


PANEL = lambda c: [{"type": "panel", "control": c}]


def knob(id, module, label, fn, ref, **kw):
    kw.setdefault("panel_scale", U10)
    par(id, module, label, "continuous", fn, PANEL("knob"), ref, **kw)


def rocker(id, module, label, fn, ref, **kw):
    par(id, module, label, "boolean", fn, PANEL("toggle_switch"), ref, **kw)


def sel(id, module, label, fn, ref, values, control="toggle_switch", **kw):
    par(id, module, label, "enum", fn, PANEL(control), ref, values=values, **kw)


def pon(id, label, kind, fn, gesture, ref, **kw):
    par(id, "kbd", label, kind, fn, [{"type": "gesture", "gesture": gesture, "when": "power_on"}], ref, memory="global", **kw)


def vals(xs):
    return [{"value": x} if isinstance(x, str) else {"value": x[0], "label": x[1], **({"meaning": x[2]} if len(x) > 2 else {})} for x in xs]


def jack(id, label, d, sig, node, fn, connector="1/4 in TS", loc="rear", **kw):
    j = {"id": id, "label": label, "location": loc, "direction": d, "signal": sig, "connector": connector, "node": node, "function": fn}
    j.update(kw)
    J.append(j)


def con(frm, to, sig, when=None, broken_by=None, **kw):
    c = {"id": f"c{len(C) + 1:02d}", "from": frm, "to": to, "signal": sig}
    c["kind"] = "normalled" if broken_by else ("switched" if when else "fixed")
    if broken_by:
        c["broken_by"] = broken_by
    if when:
        c["enabled_when"] = when
    c.update(kw)
    C.append(c)


def eq(p, v):
    return {"param": p, "equals": v}


def ne(p, v):
    return {"param": p, "not_equals": v}


# ------------------------------------------------------------ device / architecture
D["device"] = {
    "id": "moog-minimoog-model-d", "manufacturer": "Moog Music", "model": "Minimoog Model D",
    "category": "Analogue monophonic synthesiser, 44 keys (reissue)",
    "based_on": "Reissue of the 1970 Minimoog Model D with the original sound engine plus a dedicated LFO, Filter EG as a mod source, velocity and aftertouch CV, extra patch points and MIDI.",
    "sources": [{"id": "manual", "title": "Minimoog Model D owner's manual", "kind": "user_manual", "file": "Minimoog_Model_D_Manual.pdf",
                 "note": "84 pages, (c)2022 Moog Music. Features and controls, patch panel, tuning procedure, power-on commands, signal flow (pp52-53), 44 patch sheets, specifications."}],
    "history": [{"version": "Minimoog Model D (original)", "date": "1970", "confidence": "stated"},
                {"version": "Minimoog Model D reissue", "date": "not stated in the manual", "note": "Manual is (c)2022.", "confidence": "speculative"}],
}
D["architecture"] = {
    "synthesis": "subtractive", "signal_path": "analogue", "signal_path_note": "Original analogue sound engine; MIDI and power-on settings handled digitally.",
    "voices": 1, "polyphony_mode": "monophonic", "note_priority": "low (default), high or last",
    "patch_memory": False, "semi_modular": False, "semi_modular_note": "Top patch panel with CV/gate outputs and inputs, mod source and external audio input, but no patching needed.",
    "panel_counts": {"knobs": 22, "rotary_switches": 6, "rocker_switches": 18, "wheels": 2, "trimpots": 2, "keys": 44, "lamps": 1, "jacks": 14},
    "panel_counts_note": "Knobs: tune, glide, mod mix, OSC 2/3 frequency, 5 mixer volumes, cutoff, emphasis, amount of contour, 3 filter contour, 3 loudness contour, main and phones volume, LFO rate (push/pull). "
                         "Rotary: range and waveform for each oscillator. Rockers: OSC 3/FILTER EG, NOISE/LFO, OSC 3 CONTROL, OSCILLATOR MODULATION, 5 mixer on/off, WHITE/PINK, FILTER MODULATION, KEYBOARD CONTROL 1 and 2, MAIN OUTPUT, A-440, GLIDE, DECAY, POWER. "
                         "Jacks: MIDI in/out/thru, after pressure, pitch, V-trig and velocity out, main low and high, ext signal in, loudness, filter, oscillator and mod source in, ext V-trig in, phones (15 with phones; power is a locking XLR-4).",
    "summary": "Keyboard/MIDI > glide > 3 VCOs (pitch wheel, tune, osc mod) + noise + ext/feedback > mixer > 24 dB/oct ladder low pass > VCA 1 (loudness contour) > VCA 2 (loudness CV) > main and phones. "
               "Mod bus: OSC 3 or Filter EG crossfaded with noise or LFO by MOD MIX, amount by mod wheel, to oscillators and/or filter.",
}

# ------------------------------------------------------------ modules
mod("kbd", "manual_controller", "Keyboard & MIDI", "keyboard", "44-key Fatar TP-9, F0-C4, with velocity and after pressure; merges MIDI notes. Produces pitch CV, gate, velocity and pressure CV.", [],
    ["kbd.cv", "kbd.gate", "kbd.velocity", "kbd.pressure"], {"keys": 44, "range": "F0-C4", "velocity": True, "aftertouch": True})
mod("extv", "external_input", "Ext V-Trig input", "patch_panel", "+5 V trigger from other gear; fires both contours and acts as a keyboard gate.", ["extv.in"], ["extv.gate"])
mod("lhc", "manual_controller", "Pitch and mod wheels", "left_hand", "Spring-loaded pitch wheel (+/- a fifth) and mod wheel (zero at the bottom).", [], ["lhc.bend", "lhc.mod"])
mod("glide", "slew_limiter", "Glide", "controllers", "Sample-and-hold glide on keyboard CV; GLIDE knob sets time, GLIDE switch turns it on.", ["glide.in"], ["glide.out"], {"time_range": "1 ms-10 s per octave"})
mod("pitch", "pitch_control", "Pitch bus", "controllers", "Sums glided keyboard CV, pitch wheel, master TUNE, external oscillator CV and oscillator modulation. Pitch CV out is tapped here.",
    ["pitch.in", "pitch.bend", "pitch.ext", "pitch.mod"], ["pitch.out", "pitch.cv_out"])
for i in (1, 2, 3):
    mod(f"osc{i}", "oscillator", f"Oscillator-{i}", "oscillator_bank",
        {1: "Reference VCO; pitch from TUNE and RANGE only.", 2: "VCO with FREQUENCY detune.", 3: "VCO with FREQUENCY detune; can leave keyboard control to act as a modulator (reverse saw instead of triangle/saw)."}[i],
        [f"osc{i}.pitch"], [f"osc{i}.out"], {"frequency_hz": {"min": 0.1, "max": 20000}, "ranges": 6})
mod("noise", "noise", "Noise generator", "mixer", "White or pink audio noise. The mod-bus noise is one step darker: pink when WHITE is set, red when PINK is set.", [],
    ["noise.white", "noise.pink", "noise.mod"])
mod("extin", "external_input", "External input preamp", "mixer", "EXT. SIGNAL INPUT. With no cable, the main output (post volume and MAIN OUTPUT switch, slightly attenuated) is normalled here for feedback overdrive.",
    ["extin.in"], ["extin.out"], {"input_impedance_ohm": 1000000})
mod("mixer", "mixer", "Mixer", "mixer", "Five sources each with volume and on/off rocker. OVERLOAD lamp shows mixer overload.", ["mixer.osc1", "mixer.osc2", "mixer.osc3", "mixer.ext", "mixer.noise"], ["mixer.out"])
mod("lfo", "lfo", "LFO", "left_hand", "Dedicated LFO added in the reissue; triangle (knob down) or square (knob pulled up).", [], ["lfo.out"], {"rate_hz": {"min": 0.05, "max": 200}, "shapes": ["triangle", "square"]})
mod("modbus", "modulation_bus", "Modulation mix", "controllers", "Source A (OSC 3 or Filter EG) crossfaded with source B (noise/MOD SRC or LFO) by MODULATION MIX, then a mod VCA set by the mod wheel.",
    ["modbus.a_osc3", "modbus.a_fenv", "modbus.b_noise", "modbus.b_lfo", "modbus.amt"], ["modbus.out"])
mod("vcf", "filter", "Ladder filter", "modifiers", "Moog transistor ladder low pass, 24 dB/oct, self-oscillates at high emphasis.", ["vcf.in", "vcf.env", "vcf.kbd", "vcf.mod", "vcf.ext"], ["vcf.out"],
    {"mode": "lowpass", "slope_db_per_octave": 24, "topology": "ladder", "cutoff_hz": {"min": 10, "max": 20000}, "self_oscillation": True})
mod("fenv", "envelope", "Filter contour", "modifiers", "Attack, decay, sustain; release equals decay time when DECAY is on, otherwise immediate.", ["fenv.gate"], ["fenv.out"],
    {"stages": "ADS (+ release = decay)", "attack_s": {"min": 0.001, "max": 10}, "decay_s": {"min": 0.004, "max": 35}, "width_octaves": 4})
mod("aenv", "envelope", "Loudness contour", "modifiers", "Attack, decay, sustain; release equals decay time when DECAY is on.", ["aenv.gate"], ["aenv.out"],
    {"stages": "ADS (+ release = decay)", "attack_s": {"min": 0.001, "max": 10}, "decay_s": {"min": 0.004, "max": 35}, "dynamic_range_db": 80})
mod("vca1", "vca", "VCA 1", "modifiers", "Controlled by the loudness contour.", ["vca1.in", "vca1.cv"], ["vca1.out"])
mod("a440", "oscillator", "A-440 reference", "output", "440 Hz tuning tone added after VCA 1, so it sounds without a key held.", [], ["a440.out"], {"frequency_hz": 440})
mod("vca2", "vca", "VCA 2", "output", "Controlled by the LOUDNESS input jack (+5 V = unity; full level with nothing plugged in).", ["vca2.in", "vca2.cv"], ["vca2.out"])
mod("out", "output", "Output", "output", "Main volume and MAIN OUTPUT switch to HIGH and LOW (fixed -30 dB) jacks; phones has its own volume, tapped before main volume.", ["out.in"], ["out.main", "out.phones"])

# ------------------------------------------------------------ parameters
knob("pitch.tune", "pitch", "TUNE", "Master tuning of all oscillators (OSC 3 only when OSC 3 CONTROL is on).", 17, panel_scale={"min": -2, "max": 2, "note": "printed scale not stated; centred"})
knob("glide.time", "glide", "GLIDE", "Glide time between notes.", 23, physical={"min": 0.001, "max": 10, "unit": "s per octave"})
rocker("glide.on", "glide", "GLIDE (switch)", "Turns glide on or off (left-hand panel).", 23)
knob("modbus.mix", "modbus", "MODULATION MIX", "Crossfade: fully anticlockwise = source A only, centre = both equally, fully clockwise = source B only.", 21)
sel("modbus.src_a", "modbus", "OSC. 3 / FILTER EG", "Source on the anticlockwise side of MODULATION MIX.", 21, vals([("osc3", "OSC. 3"), ("fenv", "FILTER EG")]), default="osc3")
sel("modbus.src_b", "modbus", "NOISE / LFO", "Source on the clockwise side. NOISE position carries the MOD. SRC. jack when patched.", 21, vals([("noise", "NOISE"), ("lfo", "LFO")]), default="noise")
par("lhc.mod", "lhc", "MOD WHEEL", "continuous", "Amount of the mod mix sent to oscillators and/or filter. Zero at the bottom. Sends and receives MIDI CC 1/33.",
    [{"type": "panel", "control": "wheel"}, {"type": "midi", "message": "CC 1 (MSB) + CC 33 (LSB)"}], 24, panel_scale={"min": 0, "max": 1})
par("lhc.bend", "lhc", "PITCH WHEEL", "continuous", "Bends all keyboard-controlled oscillators up to a fifth either way; spring-loaded to centre.",
    [{"type": "panel", "control": "wheel"}, {"type": "midi", "message": "pitch bend"}], 24, physical={"min": -7, "max": 7, "unit": "semitones"})
par("lfo.rate", "lfo", "LFO RATE", "continuous", "LFO speed.", PANEL("knob"), 23, panel_scale=U10, physical={"min": 0.05, "max": 200, "unit": "Hz"})
par("lfo.shape", "lfo", "LFO RATE (push/pull)", "enum", "Push down for triangle, pull up (click) for square.", [{"type": "panel", "control": "knob", "note": "push/pull on the LFO RATE knob"}], 23,
    values=vals([("triangle", "down"), ("square", "up")]), default="triangle")
rocker("lhc.decay", "aenv", "DECAY", "On: both contours fall over their DECAY TIME after key release. Off: release is immediate.", 23, note="One switch serves both contours.")
RANGES = vals(["LO", "32'", "16'", "8'", "4'", "2'"])
for i in (1, 2, 3):
    sel(f"osc{i}.range", f"osc{i}", f"OSCILLATOR-{i} RANGE", "Octave: five footage ranges plus LO for modulation use.", 17, RANGES, control="rotary_switch")
    if i > 1:
        knob(f"osc{i}.freq", f"osc{i}", f"OSCILLATOR-{i} FREQUENCY", f"Detunes OSC {i} from OSC 1; also the rate control when OSC 3 is a free-running modulator.", 17,
             panel_scale={"min": -7, "max": 7, "note": "semitone markings; range not stated in this manual"}, confidence="inferred")
    w2 = ("tri_saw", "TRIANGLE/SAWTOOTH") if i < 3 else ("rev_saw", "REVERSE SAWTOOTH")
    sel(f"osc{i}.wave", f"osc{i}", f"OSCILLATOR-{i} WAVEFORM", "Six fixed waveforms; no pulse-width modulation.", 18,
        vals([("triangle", "TRIANGLE"), w2, ("saw", "SAWTOOTH"), ("square", "PULSE 1 / SQUARE"), ("wide", "PULSE 2 / WIDE RECTANGLE"), ("narrow", "PULSE 3 / NARROW RECTANGLE")]), control="rotary_switch")
rocker("osc3.kbd", "osc3", "OSC. 3 CONTROL", "On: OSC 3 follows keyboard, pitch wheel, tune and osc mod. Off: free-running.", 19, default=True)
rocker("osc.mod", "pitch", "OSCILLATOR MODULATION", "Sends the mod bus to oscillator pitch.", 19)
for src, lab in (("osc1", "OSCILLATOR-1"), ("osc2", "OSCILLATOR-2"), ("osc3", "OSCILLATOR-3"), ("ext", "EXTERNAL INPUT"), ("noise", "NOISE")):
    knob(f"mixer.{src}_level", "mixer", f"{lab} VOLUME", f"{lab.title()} level into the mixer.", 26)
    rocker(f"mixer.{src}_on", "mixer", f"{lab} ON/OFF", "Switches the source in or out of the mix without moving its volume.", 26)
sel("noise.colour", "noise", "WHITE / PINK", "Audio noise colour; also sets the mod noise (pink or red).", 27, vals([("white", "WHITE"), ("pink", "PINK")]))
knob("vcf.cutoff", "vcf", "CUTOFF FREQUENCY", "Base cutoff, before contour, key tracking, modulation and CV.", 29, panel_scale={"min": -5, "max": 5, "note": "printed scale not stated"}, confidence="inferred")
knob("vcf.emphasis", "vcf", "EMPHASIS", "Resonance; high settings self-oscillate as a sine that can be played with keyboard tracking.", 29)
rocker("vcf.mod", "vcf", "FILTER MODULATION", "Sends the mod bus to cutoff.", 29)
rocker("vcf.kbd1", "vcf", "KEYBOARD CONTROL 1", "Adds 1/3 of full key tracking.", 30)
rocker("vcf.kbd2", "vcf", "KEYBOARD CONTROL 2", "Adds 2/3 of full key tracking; both on = 1 octave per octave.", 30)
knob("vcf.amount", "vcf", "AMOUNT OF CONTOUR", "Depth of filter contour on cutoff (up to 4 octaves).", 31)
for e, nm, ref in (("fenv", "FILTER CONTOUR", 30), ("aenv", "LOUDNESS CONTOUR", 31)):
    knob(f"{e}.attack", e, f"{nm} ATTACK TIME", "Rise time after a gate.", ref, physical={"min": 0.001, "max": 10, "unit": "s"})
    knob(f"{e}.decay", e, f"{nm} DECAY TIME", "Fall time to sustain; also release time when DECAY is on.", ref, physical={"min": 0.004, "max": 35, "unit": "s", "note": "spec says > 35 s"})
    knob(f"{e}.sustain", e, f"{nm} SUSTAIN LEVEL", "Level held while the key is down (0-100% of peak).", 31)
knob("out.volume", "out", "MAIN OUTPUT VOLUME", "Level to the HIGH and LOW outputs; also scales feedback overdrive (keep at or below 6 for musical overdrive).", 33)
rocker("out.main_on", "out", "MAIN OUTPUT", "Mutes the main outputs; phones stay live.", 33)
rocker("a440.on", "a440", "A-440", "Reference tone to main and phones outputs.", 33)
knob("out.phones", "out", "PHONES VOLUME", "Headphone level, independent of main volume.", 33)
rocker("sys.power", "out", "POWER", "Mains on/off.", 11)
par("kbd.velocity_trim", "kbd", "VELOCITY trimpot", "continuous", "Attenuates the velocity CV output.", [{"type": "panel", "control": "knob", "note": "small trimpot beside the jack"}], 36, panel_scale=U10)
par("kbd.pressure_trim", "kbd", "AFTER PRESSURE trimpot", "continuous", "Attenuates the after-pressure CV output.", [{"type": "panel", "control": "knob", "note": "small trimpot beside the jack"}], 35, panel_scale=U10)
# Power-on commands (pp46-51)
pon("kbd.priority", "Note priority", "enum", "Which note sounds when several are held.", "hold C3+E3+G3 (last), C3+Eb3+G3 (low), C3+E3+G#3 (high) at power-on", 47,
    values=vals([("low", "Low", "classic Model D"), ("high", "High"), ("last", "Last")]), default="low")
pon("kbd.multi_trigger", "Multi-trigger", "boolean", "On: every new note retriggers both contours. Off (legato): contours only trigger after all keys are released.", "hold D3+F#3+A3 (on) or D3+F3+A3 (off) at power-on", 47,
    note="Default not stated.")
pon("kbd.gate_source", "Gate source", "enum", "Which sources trigger the keyboard gate and contours.", "hold F2+A2 / F2+Bb2 / F2+B2 / F2+C3 at power-on", 48,
    values=vals([("ext", "External only"), ("ext_local", "External and local keys (no MIDI)"), ("ext_midi", "External and MIDI (no local keys)"), ("all", "External, MIDI and local keys")]), default="all")
pon("kbd.velocity_range", "Velocity CV range", "enum", "Velocity output range.", "hold G0+C#1 (5 V) or G0+D1 (10 V) at power-on", 48, values=vals([("5V", "0-5 V"), ("10V", "0-10 V")]), default="5V")
pon("kbd.tuning_error", "Keyboard tuning error", "boolean", "Adds a fixed random error (within 10 cents) per key to mimic the original Pratt-Read resistor network.", "hold F1+C2 (on) or F1+B1 (off) at power-on", 49)
pon("kbd.midi_channel", "MIDI in/out channel", "integer", "Sets both MIDI channels.", "hold Bb3 and one of the lowest 16 keys at power-on; Bb3 alone resets to 1", 49, range={"min": 1, "max": 16}, default=1)
pon("kbd.midi_in_channel", "MIDI in channel", "enum", "MIDI receive channel or omni.", "hold Bb3+B3 and one of the lowest 16 keys (A1 = omni) at power-on", 49, values=vals([str(n) for n in range(1, 17)] + ["omni"]), default="1")
pon("kbd.midi_out_channel", "MIDI out channel", "integer", "MIDI transmit channel.", "hold Bb3+C4 and one of the lowest 16 keys at power-on", 49, range={"min": 1, "max": 16}, default=1)
pon("kbd.midi_in_transpose", "MIDI in transpose", "integer", "Transposes received notes.", "hold C4 and a key within an octave of C2 at power-on", 49, range={"min": -12, "max": 12, "unit": "semitones"}, default=0)
pon("kbd.midi_out_transpose", "MIDI out transpose", "integer", "Transposes transmitted notes.", "hold B3 and a key within an octave of C2 at power-on", 49, range={"min": -12, "max": 12, "unit": "semitones"}, default=0)
pon("kbd.tx_bend", "MIDI pitch wheel output", "boolean", "Transmit pitch bend.", "hold F0+C1 (on) or F0+B0 (off) at power-on", 50)
pon("kbd.tx_mod", "MIDI mod wheel output", "boolean", "Transmit mod wheel.", "hold A1+C1 (on) or A1+B0 (off) at power-on", 50)
pon("kbd.tx_at", "MIDI aftertouch output", "boolean", "Transmit after pressure.", "hold G0+C1 (on) or G0+B0 (off) at power-on", 50)
pon("kbd.local", "MIDI local", "boolean", "Local off disconnects the keyboard from the sound engine (still transmits).", "hold A3+B3+C4 (on) or F#3+G#3+A#3 (off) at power-on", 50, default=True)
pon("kbd.velocity_curve", "MIDI velocity curve", "enum", "Velocity response.", "hold C2+Eb2+G2 / C2+E2+G2 / C2+E2+G#2 at power-on", 50, values=vals(["soft", "medium", "hard"]), default="medium")
pon("kbd.tuning_table", "Tuning table", "enum", "Alternate scale tables.", "hold G1+B1 / G1+C2 / G1+D2 / G1+E2 at power-on", 51,
    values=vals([("standard", "Standard"), ("pythagorean", "Pythagorean C"), ("carlos", "Wendy Carlos harmonic 12-tone"), ("partch", "Harry Partch 43-tone")]), default="standard")
pon("kbd.zero_volt_note", "Pitch CV zero volt note", "integer", "Note that gives 0 V pitch CV; moves the internal tuning too. Default: MIDI note 36 = 0 V (C1 = 1 V).", "hold A3 and a key within an octave of middle C at power-on", 51,
    range={"min": 0, "max": 127}, default=36)
pon("kbd.global_reset", "Global reset", "boolean", "Restores factory global settings; required before the tuning procedure.", "hold F0+G0+A0+B0 at power-on", 47)

# ------------------------------------------------------------ ports
jack("jack.midi_in", "MIDI IN", "in", "midi", None, "Note, velocity, pitch bend, mod wheel CC 1/33.", connector="5-pin DIN", loc="top")
jack("jack.midi_out", "MIDI OUT", "out", "midi", None, "Note, velocity, aftertouch, pitch bend, mod wheel.", connector="5-pin DIN", loc="top")
jack("jack.midi_thru", "MIDI THRU", "out", "midi", None, "Copy of MIDI IN.", connector="5-pin DIN", loc="top")
jack("jack.pressure_out", "AFTER PRESSURE", "out", "cv", "kbd.pressure", "0 to +5 V, trimmable.", loc="top")
jack("jack.pitch_out", "PITCH", "out", "cv", "pitch.cv_out", "1 V/oct keyboard pitch plus pitch wheel; -3 to +7 V, C1 = 1 V.", loc="top")
jack("jack.vtrig_out", "V-TRIG", "out", "gate", "kbd.gate", "+5 V trigger/gate per note (V-trig replaces the original S-trig Cinch-Jones).", loc="top")
jack("jack.velocity_out", "VELOCITY", "out", "cv", "kbd.velocity", "0 to +5 V (or 10 V), trimmable.", loc="top")
jack("jack.main_low", "MAIN OUTPUT LOW", "out", "audio", "out.main", "Instrument level, 30 dB below HIGH, 1 kOhm.", loc="top")
jack("jack.main_high", "MAIN OUTPUT HIGH", "out", "audio", "out.main", "Line level, 0.5 V typical, 3 kOhm.", loc="top")
jack("jack.ext", "EXT. SIGNAL INPUT", "in", "audio", "extin.in", "External audio to the mixer; a cable breaks the feedback normal.", loc="top", connector="1/4 in")
jack("jack.loudness_in", "LOUDNESS", "in", "cv", "vca2.cv", "0 to +5 V, +5 V = unity; EP-3 pedal via the ring's +5 V.", connector="1/4 in TRS", loc="top")
jack("jack.filter_in", "FILTER", "in", "cv", "vcf.ext", "Cutoff CV, 1 V/oct; EP-3 pedal capable.", connector="1/4 in TRS", loc="top")
jack("jack.osc_in", "OSCILLATOR", "in", "cv", "pitch.ext", "Additive 1 V/oct pitch CV; EP-3 pedal capable.", connector="1/4 in TRS", loc="top")
jack("jack.modsrc", "MOD. SRC.", "in", "cv", "modbus.b_noise", "Tip receives an external mod source (breaks the noise normal); ring sends the mod noise.", connector="1/4 in TRS", loc="top")
jack("jack.extv_in", "EXT. V-TRIG", "in", "gate", "extv.in", "+5 V V-trigger fires both contours.", loc="top")
jack("jack.phones", "PHONES", "out", "audio", "out.phones", "Stereo TRS, same signal both sides; 0.3 V max, 8 Ohm.", connector="1/4 in TRS", loc="front")
J.append({"id": "power", "label": "DC power", "location": "rear", "direction": "in", "signal": "power", "connector": "locking XLR-4", "node": None,
          "function": "External universal supply 100-240 V AC, 50/60 Hz, under 12 W."})

# ------------------------------------------------------------ connections
GATE_KEYS = ne("kbd.gate_source", "ext")
con("kbd.cv", "glide.in", "cv")
con("glide.out", "pitch.in", "cv", note="glide applied only when glide.on is on; time from glide.time")
con("lhc.bend", "pitch.bend", "cv")
con("pitch.out", "osc1.pitch", "cv")
con("pitch.out", "osc2.pitch", "cv")
con("pitch.out", "osc3.pitch", "cv", eq("osc3.kbd", True))
con("osc3.out", "modbus.a_osc3", "cv", eq("modbus.src_a", "osc3"))
con("fenv.out", "modbus.a_fenv", "cv", eq("modbus.src_a", "fenv"))
con("noise.mod", "modbus.b_noise", "cv", eq("modbus.src_b", "noise"), broken_by="jack.modsrc", note="pink when WHITE is set, red when PINK is set")
con("lfo.out", "modbus.b_lfo", "cv", eq("modbus.src_b", "lfo"))
con("lhc.mod", "modbus.amt", "cv", note="mod wheel sets the mod VCA level")
con("modbus.out", "pitch.mod", "cv", eq("osc.mod", True), note="reaches OSC 3 only when OSC 3 CONTROL is on")
con("modbus.out", "vcf.mod", "cv", eq("vcf.mod", True))
for i in (1, 2, 3):
    con(f"osc{i}.out", f"mixer.osc{i}", "audio", eq(f"mixer.osc{i}_on", True), amount=f"mixer.osc{i}_level")
con("noise.white", "mixer.noise", "audio", {"all": [eq("mixer.noise_on", True), eq("noise.colour", "white")]}, amount="mixer.noise_level")
con("noise.pink", "mixer.noise", "audio", {"all": [eq("mixer.noise_on", True), eq("noise.colour", "pink")]}, amount="mixer.noise_level")
con("extin.out", "mixer.ext", "audio", eq("mixer.ext_on", True), amount="mixer.ext_level")
con("out.main", "extin.in", "audio", broken_by="jack.ext", note="feedback: main output after volume and MAIN OUTPUT switch, slightly attenuated")
con("mixer.out", "vcf.in", "audio")
con("fenv.out", "vcf.env", "cv", amount="vcf.amount")
con("kbd.cv", "vcf.kbd", "cv", {"any": [eq("vcf.kbd1", True), eq("vcf.kbd2", True)]}, note="1/3, 2/3 or full tracking; whether the tap is before or after glide is not clear", confidence="inferred")
con("kbd.gate", "fenv.gate", "gate", GATE_KEYS)
con("kbd.gate", "aenv.gate", "gate", GATE_KEYS)
con("extv.gate", "fenv.gate", "gate", note="OR'd with the keyboard gate")
con("extv.gate", "aenv.gate", "gate")
con("vcf.out", "vca1.in", "audio")
con("aenv.out", "vca1.cv", "cv")
con("vca1.out", "vca2.in", "audio")
con("a440.out", "vca2.in", "audio", eq("a440.on", True))
con("vca2.out", "out.in", "audio")
D.update({"modules": M, "parameters": P, "ports": J, "connections": C})

D["indicators"] = [{"id": "mixer.overload", "module": "mixer", "label": "OVERLOAD", "manual_ref": 27, "function": "Lights when the mixer overloads, even if the EXTERNAL INPUT switch is off."}]
D["behaviours"] = [
    {"id": "b01", "name": "Contour shape", "applies_to": ["fenv", "aenv"], "rule": "Gate on: attack to peak, decay to sustain, hold. Gate off: fall over DECAY TIME if DECAY is on, else drop at once."},
    {"id": "b02", "name": "Cutoff sum", "applies_to": ["vcf"], "rule": "Cutoff = knob + contour x AMOUNT + key tracking (0, 1/3, 2/3, 1) + mod bus (if FILTER MODULATION) + FILTER CV (1 V/oct)."},
    {"id": "b03", "name": "Mod bus", "applies_to": ["modbus", "lhc"], "rule": "out = crossfade(A, B, MODULATION MIX) x mod wheel. There is no depth knob: with the wheel down there is no modulation."},
    {"id": "b04", "name": "OSC 3 as modulator", "applies_to": ["osc3"], "rule": "OSC 3 CONTROL off frees OSC 3 from keyboard, wheel, tune and osc mod; RANGE LO and FREQUENCY set its rate. Usually switch it out of the mixer."},
    {"id": "b05", "name": "Feedback overdrive", "applies_to": ["extin", "mixer", "out"], "rule": "With no EXT cable, raising EXTERNAL INPUT VOLUME feeds the output back for thickening and overdrive; MAIN OUTPUT VOLUME scales it. At full on both, the mixer can lock to one sound."},
    {"id": "b06", "name": "Triggering", "applies_to": ["kbd"], "rule": "Low-note priority by default. Multi-trigger off = legato: contours retrigger only after all keys are released."},
    {"id": "b07", "name": "Power-on commands", "applies_to": ["kbd"], "rule": "Hold the listed keys while switching on; one at a time, effects accumulate and are retained."},
    {"id": "b08", "name": "Warm-up", "applies_to": ["osc1", "osc2", "osc3"], "rule": "Allow 10-20 minutes before use."},
]
PATCHES = [
    ("Midnight Funk", "LFO triangle. Adjust cutoff to taste."), ("Air Bass", ""), ("Sawyer = Bass", "Adjust external input volume to taste."),
    ("Kraft Bass", "LFO triangle. Adjust external input volume. Mod wheel for vibrato."), ("Dark Toms", ""), ("Vocal-Bot", "LFO triangle."), ("Very Bad Place", ""),
    ("'70s Violin Lead", "LFO triangle. Mod wheel for vibrato."), ("Room Snare", "Play up and down the keyboard. Adjust filter decay and cutoff."),
    ("Hi-Hat", "Loudness decay changes hat tension."), ("Droning Brass Intro", "LFO triangle. OSC 2 to 32' for depth."), ("Bright & Rude", "LFO triangle. Less emphasis for less rudeness."),
    ("Steel Wound", ""), ("Fuzz Lead", "LFO triangle. Mod wheel adds filter modulation."), ("Tri Kick", "More amount of contour for punch."), ("Abandoned Planet", "Mod wheel for modulation."),
    ("Bubble Bass", "Hold notes. Pull down mod wheel for variation."), ("3-Square Lead", "Slightly detune OSC 2 and 3. Mod wheel vibrato."), ("Freqy", ""),
    ("Jurassic Love", "LFO square."), ("Tornadus", "LFO triangle."), ("Octave Ouroborus", "LFO square."), ("Light Cycle", "LFO square. Try the CONTROLLERS source switches."),
    ("More Bounce Bass", "Mod wheel controls vibrato."), ("'70s French Sci-Fi Movie", "Mod wheel up; OSC 3 frequency sets the wobble rate on the filter."),
    ("Classic Stanley", "LFO triangle. Mod wheel for seasick vibrato."), ("Sub Bass", "LFO triangle."), ("Sync-Strike", "OSC 3 tuning must be exact."), ("Nothin' Lead", "Mod wheel adds vibrato."),
    ("Smooth-E-P", "Mod wheel for modulation."), ("'60s Space", "OSC 3 frequency sets the modulation rate."), ("Soft Rez Bass", ""), ("Singing Wind", ""),
    ("Sonic 7", "LFO square. Mod wheel down = square bass, up = effects."), ("Destitution", "Mod wheel for modulation."), ("Looking Glass Rock", "LFO triangle. Try the modulation mix."),
    ("Rez Hit", "Play with the mod wheel."), ("Square Meow", "LFO square."), ("Level 3", ""), ("The Haunting", "Mod wheel for modulation."), ("The Jump", "Mod wheel for modulation."),
    ("Broken Radio", "Vary OSC 3, cutoff and mod wheel; long release frees both hands."), ("West Coast Ghost Lead", "Tune cutoff to A-440 with A2 held (about 9 o'clock). Mod wheel for modulation."),
    ("Outlaw", "Switch OSC 2 on/off for bass. Mod wheel for modulation."),
]
D["example_patches"] = [{"id": f"p{i:02d}", "name": n, "source": "manual pp55-76", "settings": {}, "description": d or "No notes printed.", "confidence": "stated",
                         "note": "Settings are panel drawings; not transcribed. Note text matched to names from the page text layer (order of note blocks may slip on some pages)."}
                        for i, (n, d) in enumerate(PATCHES, 1)]
D["midi"] = {
    "receives": [{"message": "note_on"}, {"message": "note_off"}, {"message": "velocity", "note": "to the VELOCITY CV out"}, {"message": "pitch_bend"}, {"message": "control_change", "note": "CC 1 / CC 33 mod wheel"}],
    "transmits": [{"message": "note_on"}, {"message": "note_off"}, {"message": "velocity"}, {"message": "channel_pressure", "note": "aftertouch, switchable"}, {"message": "pitch_bend", "note": "switchable"},
                  {"message": "control_change", "note": "mod wheel CC 1/33, switchable"}],
    "thru": True, "usb": None, "cc_map": {"1": "lhc.mod", "33": "lhc.mod (LSB)"},
    "cc_map_note": "No other CCs; panel controls are not on MIDI. SysEx documentation is on moogmusic.com (not in the manual).", "channel_note": "Separate in and out channels; in can be omni.",
}
D["specifications"] = {
    "keys": "44, F0-C4, Fatar TP-9 with velocity and after pressure", "voices": 1, "oscillators": "3 VCOs, 0.1 Hz-20 kHz in six overlapping ranges, stability > 0.25% (short term)",
    "waveforms": "triangle, triangle-saw (OSC 1/2), reverse saw (OSC 3), saw, rectangle, wide pulse, narrow pulse", "noise": "white and pink", "lfo": "0.05-200 Hz, triangle or square",
    "filter": "Moog ladder low pass, 24 dB/oct, 10 Hz-20 kHz", "contours": "attack 1 ms-10 s, decay 4 ms->35 s, sustain 0-100%, filter contour width 0-4 octaves", "vca": "80 dB dynamic range",
    "glide": "1 ms-10 s per octave", "pitch_bend": "+/-7 semitones",
    "ext_input": "+10 mV to +2 V, 1 MOhm (spec 'External input'); +10 mV to +10 V, 100 kOhm (spec 'Audio input levels')",
    "outputs": "HIGH 0.5 V typ / 4.2 V p-p max, 3 kOhm; LOW 30 dB lower, 15 mV typ, 1 kOhm; phones 0.3 V max, 8 Ohm",
    "cv_out": "after pressure 0-5 V; pitch -3 to +7 V, C1 = 1 V; gate 0-5 V; velocity 0-5 or 0-10 V",
    "cv_in": "loudness 0-5 V (+5 V unity); filter and oscillator 1 V/oct (TRS, EP-3 compatible); mod source TRS (ring send, tip receive); trigger +5 V",
    "power": "external 100-240 V AC, 50/60 Hz, < 12 W, locking XLR-4", "dimensions_mm": {"width": 727, "depth": 435, "height": 146, "note": "panel lowered"}, "weight_kg": 14.5,
    "operating_temperature_c": {"min": 10, "max": 50, "nominal": "10-35"},
}
D["omitted_from_source"] = ["safety instructions", "history introduction", "sound experiment walkthrough (p13)", "oscillator tuning procedure (technician trimpots, pp43-45)", "warranty and service text", "blank patch sheets"]
D["not_in_source"] = ["reissue release date", "printed scales of TUNE, CUTOFF and FREQUENCY knobs", "OSC 2/3 FREQUENCY range in semitones", "pulse widths of the three pulse positions",
                      "multi-trigger default", "LFO rate taper", "glide curve", "mod bus maximum depth", "SysEx format", "MIDI velocity effect on sound (only to the CV out)"]
D["source_inconsistencies"] = [
    "Cutoff range: 10 Hz-32 kHz in the filter text (p29), 10 Hz-20 kHz in the specification (p80).",
    "External input: spec gives +10 mV to +2 V at 1 MOhm under 'External input' and +10 mV to +10 V at 100 kOhm under 'Audio input levels'.",
    "Keyboard spec block repeats output figures (0.5 V typical, 4.0 V p-p max, 3 kOhm) that differ from the HIGH output's 4.2 V p-p.",
    "OSCILLATOR MODULATION (p19) lists external mod source among the pitch modulators; FILTER MODULATION (p29) omits it, though both take the same bus.",
    "Pulse naming: 'PULSE 1/SQUARE, PULSE 2/WIDE RECTANGLE, PULSE 3/NARROW RECTANGLE' in the text; 'Rectangle, Wide Pulse, Narrow Pulse' in the spec.",
    "Pitch CV zero point: p35 says C0 (not on the keyboard) gives 0 V; p51 says MIDI note 36 gives 0 V and the C above low F gives 1 V. These agree only if C0 is MIDI 36.",
    "DECAY switch (p23) says the last note fades and cutoff lowers; the contour pages call it the release function of DECAY TIME. One switch serves both contours.",
    "Patch sheet name 'Sync-Strike' suggests oscillator sync, but the Model D has no sync control (its note only says OSC 3 tuning must be exact).",
    "Patch sheet 'Jurassic Love' note reads 'Set the LFO Rate knob is set to square wave'.",
]
D["modelling_gaps"] = [
    {"topic": "Keyboard and MIDI", "detail": "Keyboard and MIDI input merged into one module as in the signal flow; gate source setting gates kbd.gate. Velocity and pressure only reach the sound via patching."},
    {"topic": "Glide", "detail": "Glide on/off modelled as a parameter of the glide module, not as a switched path."},
    {"topic": "Key tracking", "detail": "One switched connection with 1/3 and 2/3 weights in the parameter text; the amount is not expressed as an expression."},
    {"topic": "Feedback", "detail": "Feedback level depends on MAIN OUTPUT VOLUME, MAIN OUTPUT switch and EXTERNAL INPUT VOLUME; gain figures not given."},
    {"topic": "Patch sheets", "detail": "44 patch sheets recorded by name and note only."},
]

with open("/mnt/user-data/outputs/moog-minimoog-model-d_synth.json", "w", encoding="utf-8") as fh:
    json.dump({k: D[k] for k in ORDER}, fh, indent=2, ensure_ascii=False)
    fh.write("\n")
print("written", len(M), "modules", len(P), "parameters", len(J), "ports", len(C), "connections")
