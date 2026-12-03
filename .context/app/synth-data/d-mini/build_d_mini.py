#!/usr/bin/env python3
"""Assemble the Behringer D MINI device file (schema 0.13.0).

Source: Behringer D MINI Quick Start Guide V 4.0 (61-page multilingual PDF). manual_ref values are PDF page numbers:
English features p5, controls pp9-12, MIDI CCs p47, getting started p48, specifications pp55-56.
The Chinese specification (p57) gives the pulse widths (75% and 90%), which the English text does not.
"""
import json

U10 = {"min": 0, "max": 10, "note": "printed scale not legible; 0-10 assumed"}
ORDER = ["schema_version", "device", "architecture", "modules", "parameters", "ports", "connections", "indicators", "behaviours", "example_patches", "midi",
         "specifications", "omitted_from_source", "not_in_source", "source_inconsistencies", "modelling_gaps"]
D = {"schema_version": "0.13.0"}
M, P, J, C = [], [], [], []
CC = {}


def mod(id, type, nm, section, desc, inputs, outputs, props=None):
    m = {"id": id, "type": type, "name": nm, "panel_section": section, "description": desc}
    if props:
        m["properties"] = props
    m.update({"inputs": inputs, "outputs": outputs})
    M.append(m)


def par(id, module, label, kind, fn, access, ref, memory="none", cc=None, ccnote=None, **kw):
    p = {"id": id, "module": module, "label": label, "kind": kind, "manual_ref": ref}
    for k in ("panel_scale", "physical", "range", "values", "default"):
        if k in kw:
            p[k] = kw.pop(k)
    p["memory"] = memory
    acc = list(access)
    if cc is not None:
        acc.append({"type": "midi", "message": f"CC {cc}" + (f"; {ccnote}" if ccnote else "")})
        CC[str(cc)] = id
    p["access"] = acc
    p["function"] = fn
    for k in ("confidence", "note"):
        if k in kw:
            p[k] = kw.pop(k)
    assert not kw, kw
    P.append(p)


PANEL = lambda c, **n: [{"type": "panel", "control": c, **n}]


def knob(id, module, label, fn, ref, **kw):
    kw.setdefault("panel_scale", U10)
    par(id, module, label, "continuous", fn, PANEL("knob"), ref, **kw)


def toggle(id, module, label, fn, ref, **kw):
    par(id, module, label, "boolean", fn, PANEL("toggle_switch"), ref, **kw)


def fkey(id, module, label, kind, fn, key, ref, memory="global", **kw):
    par(id, module, label, kind, fn, [{"type": "menu", "note": f"hold FUNC and press keyboard key {key}"}], ref, memory=memory, **kw)


def vals(xs):
    return [{"value": x} if isinstance(x, str) else {"value": x[0], "label": x[1], **({"meaning": x[2]} if len(x) > 2 else {})} for x in xs]


def jack(id, label, d, sig, node, fn, connector, loc="top", **kw):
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


def anyof(*cs):
    return {"any": list(cs)}


# ------------------------------------------------------------ device / architecture
D["device"] = {
    "id": "behringer-d-mini", "manufacturer": "Behringer", "model": "D MINI",
    "category": "Portable analogue paraphonic synthesiser, 27 touch keys, step sequencer",
    "based_on": "Minimoog Model D style voice (three VCOs, 24 dB/oct ladder-style low pass, contour with decay-as-release) in a pocket format, with paraphonic modes and a sequencer.",
    "aliases": ["Mini D"],
    "sources": [{"id": "manual", "title": "Behringer D MINI Quick Start Guide V 4.0", "kind": "quick_start_guide", "file": "Behringer_mini_d.pdf",
                 "note": "61 pages in 11 languages. English: features p5, controls pp9-12, MIDI CC chart p47, getting started p48, specifications pp55-56."}],
    "history": [{"version": "Quick Start Guide V 4.0", "date": "not stated", "confidence": "speculative"}],
}
D["architecture"] = {
    "synthesis": "subtractive", "signal_path": "analogue", "signal_path_note": "Analogue VCOs, VCF and VCA; digital control, sequencer and auto-calibration.",
    "voices": 3, "polyphony_mode": "paraphonic", "polyphony_note": "Three VCOs share one filter, one envelope and one VCA. Modes: Poly (one VCO per note), Unison, Octave, Fifth, Ring, Ring Poly.",
    "note_priority": "low, high, last or nearest (nearest only in Poly)",
    "patch_memory": False, "patch_memory_note": "Ten 16-step sequence memories; panel settings are not stored.",
    "semi_modular": False,
    "panel_counts": {"knobs": 15, "toggle_switches": 4, "buttons": 5, "keys": 27, "dual_function_keys": 16, "jacks": 5},
    "panel_counts_note": "Knobs: tempo, volume, mode, detune, waveform, noise level, cutoff, emphasis, contour amount, scale, mod depth, LFO rate, attack, decay/release, sustain (mode, waveform and scale are stepped selectors). "
                         "Switches: filter modulation, osc mod, noise white/pink, contour decay. Buttons: power, FUNC, MEMORY/WRITE, RECORD/ERASE, PLAY/ACTIVE. Keys 30-45 carry sequencer, memory and LFO functions. "
                         "Jacks: USB-C, phones, sync in, sync out, MIDI in.",
    "summary": "Keys / MIDI / sequencer > voice allocator (mode, scale, detune) > 3 VCOs (shared waveform) + ring mod + noise > 24 dB/oct VCF > VCA > phones. "
               "One ADS envelope (decay doubles as release) drives VCF and VCA; LFO (saw, tri, square, random) to VCOs and/or VCF.",
}

# ------------------------------------------------------------ modules
mod("kbd", "manual_controller", "Keyboard", "keyboard", "27 capacitive touch keys. Keys 30-45 also select sequencer, memory and LFO functions.", [], ["kbd.notes", "kbd.gate"],
    {"keys": 27, "type": "capacitive touch", "velocity": False})
mod("midi", "midi_to_cv", "MIDI interface", "rear", "DIN MIDI in and USB-C MIDI. Receives notes and the listed CCs.", [], ["midi.notes", "midi.gate", "midi.clock"])
mod("syncin", "external_input", "Sync in", "rear", "Analogue clock input for the sequencer.", ["syncin.in"], ["syncin.clock"])
mod("seq", "sequencer", "Sequencer", "sequencer", "Ten 16-step sequences with freestyle (unquantised) recording, step trigger and motion sequencing of most controls. Also clocks the arpeggiator (named only in the scale keys).",
    ["seq.clock_in"], ["seq.notes", "seq.gate", "seq.clock_out"], {"steps": 16, "memories": 10, "tempo_bpm": {"min": 10, "max": 600}})
mod("voice", "pitch_control", "Voice mode and pitch", "oscillators", "Allocates notes to the three VCOs by MODE, applies SCALE (footage) and DETUNE, and adds LFO pitch modulation.",
    ["voice.notes", "voice.mod"], ["voice.cv1", "voice.cv2", "voice.cv3"])
for i in (1, 2, 3):
    mod(f"vco{i}", "oscillator", f"VCO {i}", "oscillators", "Analogue VCO; waveform shared by all three.", [f"vco{i}.pitch"], [f"vco{i}.out"])
mod("ring", "ring_modulator", "Ring modulator", "oscillators", "Used in the Ring and Ring Poly modes; which VCOs feed it is not stated.", ["ring.a", "ring.b"], ["ring.out"])
mod("noise", "noise", "Noise generator", "noise", "White or pink.", [], ["noise.white", "noise.pink"])
mod("mixer", "mixer", "Mixer", "oscillators", "Sums the VCOs (or ring mod) and noise. Only noise has a level control.", ["mixer.vco1", "mixer.vco2", "mixer.vco3", "mixer.ring", "mixer.noise"], ["mixer.out"])
mod("lfo", "lfo", "LFO", "controllers", "Saw, triangle, square or random (S&H), 0.065-200 Hz; optional reset on each new key.", ["lfo.reset"], ["lfo.out"],
    {"rate_hz": {"min": 0.065, "max": 200}, "shapes": ["saw", "triangle", "square", "random"]})
mod("vcf", "filter", "VCF", "filter", "24 dB/oct low pass with emphasis; self-oscillates at high emphasis.", ["vcf.in", "vcf.env", "vcf.mod"], ["vcf.out"],
    {"mode": "lowpass", "slope_db_per_octave": 24, "self_oscillation": True})
mod("env", "envelope", "Contour", "envelope", "Single envelope for VCF (via contour amount) and VCA. Attack, decay, sustain; release equals decay when CONTOUR DECAY is on.", ["env.gate"], ["env.out"],
    {"stages": "ADS (+ release = decay)", "attack_s": {"min": 0.001, "max": 7.5}, "decay_s": {"min": 0.002, "max": 23}, "release_s": {"min": 0.002, "max": 20}})
mod("vca", "vca", "VCA", "envelope", "Shaped by the contour.", ["vca.in", "vca.cv"], ["vca.out"])
mod("out", "output", "Headphone output", "rear", "Volume and 3.5 mm stereo headphone socket (the only audio output).", ["out.in"], ["out.phones"])

# ------------------------------------------------------------ parameters
MODES = vals([("poly", "Poly", "one VCO per note, up to 3"), ("uni", "Uni", "all VCOs on one note"), ("oct", "Oct", "VCOs in octaves"), ("fifth", "5th", "VCOs in fifths"),
              ("ring", "Ring", "unison with ring modulation"), ("ring_poly", "Ring Poly", "polyphonic ring modulation")])
par("voice.mode", "voice", "MODE", "enum", "Voice mode.", PANEL("rotary_switch"), 9, values=MODES, default="poly", cc=40,
    ccnote="0-12 Poly, 13-37 Unison, 38-62 Octave, 63-87 Fifth, 88-112 Unison Ring Mod, 112-127 Poly Ring Mod")
knob("voice.detune", "voice", "DETUNE", "Detunes the VCOs from master tuning; none at centre.", 9, panel_scale={"min": -5, "max": 5, "note": "centre = no detune; scale not stated"}, cc=42)
par("voice.scale", "voice", "SCALE", "enum", "Footage of the VCOs (six octaves).", PANEL("rotary_switch"), 10, values=vals(["32'", "16'", "8'", "4'", "2'", "1'"]), cc=41,
    ccnote="0-21 32', 22-43 16', 44-65 8', 66-87 4', 88-109 2', 110-127 1'")
par("vco.wave", "vco1", "WAVEFORM", "enum", "Waveform for all three VCOs.", PANEL("rotary_switch"), 9,
    values=vals([("triangle", "Triangle"), ("ramp", "Ramp"), ("saw", "Sawtooth"), ("square", "Square"), ("pulse_medium", "Medium pulse", "75% (Chinese spec)"), ("pulse_narrow", "Narrow pulse", "90% (Chinese spec)")]),
    note="Called a switch; shared by VCO 1-3 (one control). Ramp versus sawtooth difference not explained.")
knob("noise.level", "mixer", "NOISE LEVEL", "Noise level in the mix.", 9)
par("noise.colour", "noise", "NOISE (white/pink)", "enum", "Noise type.", PANEL("toggle_switch"), 10, values=vals(["white", "pink"]))
toggle("mod.vcf", "vcf", "FILTER MODULATION", "Sends the LFO to cutoff.", 10, cc=48, ccnote="chart: 'LFO VCF Modulation' 0-127")
knob("vcf.cutoff", "vcf", "CUTOFF", "Cutoff frequency.", 10, cc=44)
knob("vcf.emphasis", "vcf", "EMPHASIS", "Resonance; self-oscillates at high settings. Cannot be motion-recorded.", 10)
knob("vcf.amount", "vcf", "CONTOUR AMOUNT", "Envelope depth to the VCF.", 10, cc=45, ccnote="chart: 'VCF EG Modulation'")
knob("mod.depth", "lfo", "MOD DEPTH", "LFO depth to VCOs (OSC MOD on) and/or VCF (FILTER MODULATION on).", 10, cc=1, ccnote="chart: 'Modulation'; target inferred", confidence="inferred")
knob("lfo.rate", "lfo", "LFO RATE", "LFO speed.", 10, physical={"min": 0.065, "max": 200, "unit": "Hz"}, cc=46)
toggle("mod.osc", "voice", "OSC MOD", "Sends the LFO to the VCOs.", 10, cc=47, ccnote="chart: 'LFO Pitch Modulation' 0-127")
toggle("env.release", "env", "CONTOUR DECAY", "On: DECAY also sets release. Off: notes stop when keys are released.", 10, cc=39, ccnote="chart: 'Release'; value mapping not given", confidence="inferred")
knob("env.attack", "env", "ATTACK", "Attack time.", 10, physical={"min": 0.001, "max": 7.5, "unit": "s"}, cc=49)
knob("env.decay", "env", "DECAY/RELEASE", "Decay time (2 ms-23 s); release time (2 ms-20 s) when CONTOUR DECAY is on.", 10, physical={"min": 0.002, "max": 23, "unit": "s"}, cc=50, ccnote="chart: 'EG Decay/Time'")
knob("env.sustain", "env", "SUSTAIN", "Level held after decay.", 10, cc=51)
knob("out.volume", "out", "VOLUME", "Headphone level.", 9)
knob("seq.tempo", "seq", "TEMPO", "Sequencer and arpeggiator tempo; LED flashes on the beat. Cannot be motion-recorded.", 9, physical={"min": 10, "max": 600, "unit": "bpm", "note": "56-240 in the narrow band"})
par("sys.power", "out", "POWER", "boolean", "Power on/off.", PANEL("push_button"), 9)
par("sys.func", "seq", "FUNC", "boolean", "Shift for alternative functions on buttons and keys.", PANEL("push_button"), 9, note="Momentary modifier, not a stored setting.")
par("seq.memory", "seq", "MEMORY/WRITE", "integer", "Hold and press keys 30-39 to select memory 1-10; with FUNC writes the sequence.", PANEL("push_button", note="hold, then keys 30-39"), 10,
    range={"min": 1, "max": 10}, memory="global")
par("seq.record", "seq", "RECORD/ERASE", "boolean", "Arms recording; with FUNC erases the current sequence (sequencer must be running).", PANEL("push_button"), 10)
par("seq.play", "seq", "PLAY/ACTIVE", "boolean", "Plays or stops; with FUNC clears active steps (shown by key LEDs). FUNC + PLAY + white keys sets the pattern length.", PANEL("push_button"), 10)
par("seq.length", "seq", "Pattern length", "integer", "Steps between the first and last white key held.", [{"type": "menu", "note": "hold FUNC + PLAY/ACTIVE, slide across white keys"}], 11,
    range={"min": 1, "max": 16}, memory="global", confidence="inferred", note="Range inferred from 16-step sequences.")
par("seq.scale", "seq", "SCALE 1/1, 1/2, 1/4", "enum", "Sequencer and arpeggiator rate relative to tempo.", [{"type": "panel", "control": "push_button", "note": "keys 32-34"}], 10,
    values=vals([("1/1", "1/1"), ("1/2", "1/2"), ("1/4", "1/4")]), default="1/1")
for key, pid, lab, fn in ((35, "seq.metronome", "METRONOME", "Metronome while recording."), (36, "seq.step_trigger", "STEP TRIGGER", "Retriggers the envelope on every step; disabled by freestyle or multi-trigger."),
                          (37, "seq.freestyle", "FREESTYLE", "Real-time unquantised recording."), (38, "seq.motion", "MOTION SEQUENCE ON/OFF", "Records control moves into the sequence."),
                          (39, "seq.smooth", "MOTION SEQUENCE SMOOTH", "Interpolates recorded control moves.")):
    par(pid, "seq", lab, "boolean", fn, [{"type": "panel", "control": "push_button", "note": f"keyboard key {key} (with FUNC per the procedures)"}], 10 if key < 38 else 11)
par("lfo.wave", "lfo", "LFO SAW / TRI / SQUARE / RAND", "enum", "LFO waveform, chosen on keys 41-44.", [{"type": "panel", "control": "push_button", "note": "keyboard keys 41-44"}], 11,
    values=vals([("saw", "SAW"), ("triangle", "TRI"), ("square", "SQUARE"), ("random", "RAND", "sample and hold")]))
par("lfo.key_sync", "lfo", "LFO TRIGGER SYNC", "boolean", "Resets the LFO with each new key.", [{"type": "panel", "control": "push_button", "note": "keyboard key 45"}], 11)
# FUNC + key menu (pp11-12)
fkey("sys.auto_off", "out", "Auto power off", "boolean", "Powers down after two hours idle (LED on = enabled).", 1, 11)
fkey("seq.sync_out_pol", "seq", "Sync out polarity", "enum", "Clock edge.", 2, 12, values=vals(["rising", "falling"]))
fkey("seq.sync_in_pol", "seq", "Sync in polarity", "enum", "Clock edge.", 3, 12, values=vals(["rising", "falling"]))
fkey("seq.tempo_band", "seq", "Tempo band", "enum", "TEMPO knob range.", 4, 12, values=vals([("wide", "10-600 bpm"), ("narrow", "56-240 bpm")]))
fkey("seq.clock_source", "seq", "Clock source", "enum", "Sequencer clock.", "5-8", 12, values=vals([("internal", "Internal"), ("din", "DIN MIDI"), ("usb", "USB MIDI"), ("ext", "External sync")]), default="internal")
fkey("seq.sync_rate", "seq", "Sync rate", "enum", "Clock resolution of the sync jacks.", "9-12", 12, values=vals([("1pps", "1 pulse per step"), ("2ppqn", "2 ppqn"), ("24ppqn", "24 ppqn"), ("48ppqn", "48 ppqn")]),
     note="'1 pps' read as pulse per step.", confidence="inferred")
fkey("midi.rx_notes", "midi", "MIDI Rx", "boolean", "Receive external note on/off, even while the sequencer runs.", 13, 12)
fkey("env.trigger", "env", "Envelope trigger", "enum", "Multi-trigger (LED on) or retrigger (LED off).", 14, 12, values=vals([("multi", "Multi-trigger"), ("retrigger", "Retrigger")]),
     note="Difference between the two not explained.")
fkey("voice.priority", "voice", "Note insert type", "enum", "Note priority / voice stealing.", "15-16", 12,
     values=vals([("low", "Low", "key 15 LED on"), ("high", "High", "key 16 LED on"), ("nearest", "Nearest", "both off; Poly only, steals the closest pitch"), ("last", "Last", "both on")]))
par("midi.rx_channel", "midi", "MIDI receive channel", "integer", "MIDI in channel.", [{"type": "gesture", "gesture": "hold MEMORY/WRITE at power-up, press key 30-45", "when": "power_on"}], 11,
    range={"min": 1, "max": 16}, memory="global")
par("midi.tx_channel", "midi", "MIDI transmit channel", "integer", "MIDI out channel (USB).", [{"type": "gesture", "gesture": "hold RECORD/ERASE at power-up, press key 30-45", "when": "power_on"}], 11,
    range={"min": 1, "max": 16}, memory="global", note="No DIN MIDI out; transmission over USB inferred.", confidence="inferred")
par("sys.factory_reset", "out", "Restore factory parameters", "boolean", "Hold MEMORY/WRITE + FUNC at power-up; confirm or cancel.", [{"type": "gesture", "gesture": "hold MEMORY/WRITE + FUNC at power-up", "when": "power_on"}], 11)
par("sys.fw_update", "out", "Firmware update mode", "boolean", "Hold MEMORY/WRITE + RECORD + PLAY + FUNC at power-up, then update from SynthTribe.",
    [{"type": "gesture", "gesture": "hold MEMORY/WRITE + RECORD + PLAY + FUNC at power-up", "when": "power_on"}, {"type": "app", "note": "SynthTribe"}], 11)

# ------------------------------------------------------------ ports
jack("jack.usb", "USB-C", "bidirectional", "midi", None, "Power, firmware updates and class-compliant USB MIDI.", "USB-C")
jack("jack.phones", "PHONES", "out", "audio", "out.phones", "Stereo headphones, 5 mW into 32 Ohm; only audio output.", "3.5 mm TRS")
jack("jack.sync_in", "SYNC IN", "in", "clock", "syncin.in", "External analogue clock for the sequencer.", "3.5 mm (assumed)", confidence="inferred")
jack("jack.sync_out", "SYNC OUT", "out", "clock", "seq.clock_out", "Clock out at the sequencer tempo.", "3.5 mm (assumed)", confidence="inferred")
jack("jack.midi_in", "MIDI IN", "in", "midi", None, "DIN MIDI, 16 channels.", "5-pin DIN")

# ------------------------------------------------------------ connections
con("kbd.notes", "voice.notes", "cv", note="keys also feed the sequencer when recording")
con("midi.notes", "voice.notes", "cv", eq("midi.rx_notes", True))
con("seq.notes", "voice.notes", "cv")
con("kbd.gate", "env.gate", "gate")
con("midi.gate", "env.gate", "gate", eq("midi.rx_notes", True))
con("seq.gate", "env.gate", "gate")
con("syncin.clock", "seq.clock_in", "clock", eq("seq.clock_source", "ext"))
con("midi.clock", "seq.clock_in", "clock", anyof(eq("seq.clock_source", "din"), eq("seq.clock_source", "usb")))
con("kbd.gate", "lfo.reset", "trigger", eq("lfo.key_sync", True))
con("lfo.out", "voice.mod", "cv", eq("mod.osc", True), amount="mod.depth")
for i in (1, 2, 3):
    con(f"voice.cv{i}", f"vco{i}.pitch", "cv")
    con(f"vco{i}.out", f"mixer.vco{i}", "audio", anyof(*[eq("voice.mode", m) for m in ("poly", "uni", "oct", "fifth")]))
con("vco1.out", "ring.a", "audio", anyof(eq("voice.mode", "ring"), eq("voice.mode", "ring_poly")), confidence="speculative")
con("vco2.out", "ring.b", "audio", anyof(eq("voice.mode", "ring"), eq("voice.mode", "ring_poly")), confidence="speculative")
con("ring.out", "mixer.ring", "audio", anyof(eq("voice.mode", "ring"), eq("voice.mode", "ring_poly")), note="which VCOs are ring modulated, and whether dry VCOs remain, is not stated", confidence="speculative")
con("noise.white", "mixer.noise", "audio", eq("noise.colour", "white"), amount="noise.level")
con("noise.pink", "mixer.noise", "audio", eq("noise.colour", "pink"), amount="noise.level")
con("mixer.out", "vcf.in", "audio")
con("env.out", "vcf.env", "cv", amount="vcf.amount")
con("lfo.out", "vcf.mod", "cv", eq("mod.vcf", True), amount="mod.depth")
con("vcf.out", "vca.in", "audio")
con("env.out", "vca.cv", "cv")
con("vca.out", "out.in", "audio", amount="out.volume")
D.update({"modules": M, "parameters": P, "ports": J, "connections": C})

D["indicators"] = [
    {"id": "seq.tempo_led", "module": "seq", "label": "TEMPO LED", "manual_ref": 9, "function": "Flashes at the tempo."},
    {"id": "kbd.step_leds", "module": "kbd", "label": "Key LEDs", "manual_ref": 10, "function": "Show active steps and FUNC-menu states (on/off per key)."},
]
D["behaviours"] = [
    {"id": "b01", "name": "Paraphony", "applies_to": ["voice", "env", "vcf", "vca"], "rule": "Poly mode gives each of up to three notes its own VCO; all share one filter, envelope and VCA."},
    {"id": "b02", "name": "Contour release", "applies_to": ["env"], "rule": "CONTOUR DECAY on: release follows DECAY (2 ms-20 s). Off: sound stops when keys are released."},
    {"id": "b03", "name": "Nearest-note stealing", "applies_to": ["voice"], "rule": "In Poly with nearest mode, a fourth note steals the voice closest in pitch; other modes offer low, high and last."},
    {"id": "b04", "name": "Sequencer recording", "applies_to": ["seq"], "rule": "RECORD then play the first note to start, or PLAY + RECORD to start at once. Notes quantise to steps unless FREESTYLE is on. Write with FUNC + MEMORY/WRITE + key 30-39."},
    {"id": "b05", "name": "Motion sequencing", "applies_to": ["seq"], "rule": "While recording, FUNC + key 38 records control moves (not scale, mode, waveform or emphasis). FUNC + 39 smooths, FUNC + 40 clears."},
    {"id": "b06", "name": "Not stored", "applies_to": ["seq"], "rule": "Sequences store notes (and motion); panel settings are not stored with them."},
    {"id": "b07", "name": "Auto calibration", "applies_to": ["vco1", "vco2", "vco3"], "rule": "Calibrates for about 30 s after power-up, and again after 10 s with no key or control touched. Allow 15 minutes warm-up."},
]
D["example_patches"] = []
D["midi"] = {
    "receives": [{"message": "note_on"}, {"message": "note_off"}, {"message": "control_change", "note": "CCs in the chart"}, {"message": "clock", "note": "when clock source is DIN or USB"}],
    "transmits": [{"message": "unknown", "note": "a transmit channel can be set, but what is sent is not stated"}],
    "thru": False, "usb": "USB-C class compliant MIDI (and power)", "cc_map": CC,
    "cc_map_note": "From the chart p47. CC 39 'Release', CC 47 'LFO Pitch Modulation' and CC 48 'LFO VCF Modulation' are continuous in the chart but map to panel switches; CC 1 'Modulation' mapped to MOD DEPTH by inference. No CCs for emphasis, noise, waveform, LFO wave or tempo.",
    "channel_note": "Separate receive and transmit channels set at power-up.",
}
D["specifications"] = {
    "voices": 3, "oscillators": "3 VCOs, footage 32'-1'", "waveforms": "triangle, ramp, sawtooth, square, medium pulse (75%), narrow pulse (90%)",
    "filter": "low pass 24 dB/oct", "envelope": "1 x ADS(R): attack 1 ms-7.5 s, decay 2 ms-23 s, release 2 ms-20 s", "lfo": "0.065-200 Hz; saw, triangle, square, random; trigger sync",
    "sequencer": "10 patterns x 16 steps, freestyle, motion sequence, tempo 10-600 bpm", "keyboard": "27 capacitive touch keys",
    "connectivity": "MIDI in (5-pin DIN), USB-C (MIDI and power), 3.5 mm TRS phones 5 mW/32 Ohm, sync in and out", "power": "USB-C",
    "dimensions_mm": {"height": 43, "width": 124, "depth": 193, "note": "as printed (H x W x D); the drawing suggests width and depth are swapped"}, "weight_kg": 0.37,
    "operating_temperature_c": {"min": 5, "max": 45}, "usb_os": "Windows 7+, macOS 10.10+",
}
D["omitted_from_source"] = ["safety instructions and legal text", "hook-up diagrams", "patch sheet template (p54)", "non-English translations"]
D["not_in_source"] = ["release date", "cutoff range", "filter topology (ladder or not)", "detune range", "glide (none mentioned)", "pitch bend reception", "which VCOs feed the ring modulator",
                      "VCO frequency range", "what MIDI is transmitted", "sync jack connector type and voltage", "arpeggiator operation", "SynthTribe-only settings", "LFO square/random levels and rate taper"]
D["source_inconsistencies"] = [
    "Product name: the user calls it 'Mini D'; the guide's cover and text say 'D MINI'.",
    "Spec lists 'Envelopes: 1 ADSR' but there is no release control; DECAY doubles as release (decay 2 ms-23 s, release 2 ms-20 s).",
    "Specification groups footage select and voice modes under 'CONTOUR Section'.",
    "Waveform list has both 'Ramp' and 'Sawtooth' with no explanation; pulse widths (75%, 90%) appear only in the Chinese specification.",
    "MIDI CC 40 ranges overlap at 112 (88-112 and 112-127) and call the Ring mode 'Unison Ring Modulation'.",
    "MIDI CC 39 'Release', CC 47 'LFO Pitch Modulation' and CC 48 'LFO VCF Modulation' are 0-127 controls, but the panel has a release switch, one MOD DEPTH knob and two on/off switches.",
    "Item numbering: 'Hold FUNC and press WRITE (26)' (WRITE is 27); 'Press Record (27) to restore, Play (28) to cancel' (Record is 28, Play is 29).",
    "Motion recording excludes 'VCF EMPHASIS, Tempo and VCO waveform' (key 38 text) but 'Scale, Mode, Waveform and EMPHASIS' (procedure text).",
    "Not-stored list (Emphasis, Noise, Tempo, Osc mod, Filter mod, Contour decay, Noise type, Scale, Waveform, Mode) versus 'control settings are not saved' elsewhere, which implies none are.",
    "STEP TRIGGER is disabled when 'multi-trigger is enabled in SynthTribe', yet the envelope trigger mode is also on FUNC + key 14.",
    "Headphone socket is 'not suitable for feeding balanced line level inputs', but the hook-up drawings show it feeding an audio interface and keyboard amplifier as the only output.",
    "Features say the LFO is for pitch and filter; the Spanish features add amplitude.",
    "Scale keys mention an arpeggiator that is not otherwise described.",
    "Dimensions 43 x 124 x 193 mm (H x W x D) look like width and depth swapped against the drawing.",
]
D["modelling_gaps"] = [
    {"topic": "Voice allocation", "detail": "One allocator module outputs three pitch CVs; unison, octave and fifth tunings and detune spread are inside it."},
    {"topic": "Ring modes", "detail": "VCO 1 x VCO 2 into the ring modulator is a guess (speculative); the guide gives no routing."},
    {"topic": "Mixer", "detail": "VCO levels are fixed (no controls); only noise has a level."},
    {"topic": "Keyboard function keys", "detail": "Keys 30-45 modelled as push-button parameters with notes; whether FUNC is needed for each is not always clear."},
    {"topic": "Clock", "detail": "MIDI clock from DIN and USB merged into one midi.clock output."},
]

with open("/mnt/user-data/outputs/behringer-d-mini_synth.json", "w", encoding="utf-8") as fh:
    json.dump({k: D[k] for k in ORDER}, fh, indent=2, ensure_ascii=False)
    fh.write("\n")
print("written", len(M), "modules", len(P), "parameters", len(J), "ports", len(C), "connections")
