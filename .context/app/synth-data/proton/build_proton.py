#!/usr/bin/env python3
"""Assemble the Behringer PROTON device file (schema 0.13.0).

Analogue paraphonic semi-modular synth: 2 VCOs (blendable 5-shape, sub-osc each, sync, para), wavefolder,
2 x 12 dB multimode VCFs, 2 VCAs, 2 ADSR, 2 ASR (loop/bounce/invert/reverse), 2 LFOs, utilities,
64-point patchbay (40 in, 24 out). Many settings live on a 'second panel' (hold a button 2 s) or in the
SynthTribe app; these carry their SysEx SSPKT number.

Source: Behringer PROTON user manual as published by Manuals+ (May 2025), including image tables for the
extra panel functions, SysEx parameter list, DIP switch chart and panel graphic. manual_ref values are
section names because the source has no page numbering of its own.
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


def par(id, module, label, kind, fn, access, ref, memory="none", sysex=None, **kw):
    p = {"id": id, "module": module, "label": label, "kind": kind, "manual_ref": ref}
    for k in ("panel_scale", "physical", "range", "values", "default"):
        if k in kw:
            p[k] = kw.pop(k)
    p["memory"] = memory
    access = list(access)
    if sysex is not None:
        access.append({"type": "app", "note": "SynthTribe"})
        access.append({"type": "midi", "message": f"SysEx SSPKT 0x{sysex:02X}"})
    p["access"] = access
    p["function"] = fn
    for k in ("confidence", "note"):
        if k in kw:
            p[k] = kw.pop(k)
    assert not kw, kw
    P.append(p)


U10 = {"min": 0, "max": 10, "note": "unnumbered; 0-10 used as a relative scale"}
BI = {"min": -5, "max": 5, "note": "unnumbered; centre detent position"}
KNOB = [{"type": "panel", "control": "knob"}]


def knob(id, module, label, fn, ref, **kw):
    kw.setdefault("panel_scale", U10)
    par(id, module, label, "continuous", fn, KNOB, ref, **kw)


def btn(note=None):
    a = {"type": "panel", "control": "push_button"}
    if note:
        a["note"] = note
    return [a]


def second(how):
    return [{"type": "panel", "control": "push_button", "note": f"second panel: {how}"}]


def app_only():
    return []


def vals(xs):
    return [{"value": x} if isinstance(x, str) else {"value": x[0], "label": x[1], **({"meaning": x[2]} if len(x) > 2 else {})} for x in xs]


def jin(label, id, sig, node, fn, **kw):
    J.append({"id": id, "label": label, "location": "patch_in", "direction": "in", "signal": sig, "connector": "3.5 mm", "node": node, "function": fn, **kw})


def jout(label, id, sig, node, fn, **kw):
    J.append({"id": id, "label": label, "location": "patch_out", "direction": "out", "signal": sig, "connector": "3.5 mm", "node": node, "function": fn, **kw})


def con(frm, to, sig, when=None, broken_by=None, **kw):
    c = {"id": f"c{len(C) + 1:03d}", "from": frm, "to": to, "signal": sig}
    if broken_by:
        c["kind"] = "normalled"
        c["broken_by"] = broken_by
    else:
        c["kind"] = "switched" if when else "fixed"
    if when:
        c["enabled_when"] = when
    c.update(kw)
    C.append(c)


def eq(p, v):
    return {"param": p, "equals": v}


def anyof(p, vs):
    return {"any": [eq(p, v) for v in vs]}


# ---------------------------------------------------------------- device / architecture
D["device"] = {
    "id": "behringer-proton", "manufacturer": "Behringer (Music Tribe)", "model": "PROTON",
    "category": "Analogue paraphonic semi-modular desktop/Eurorack synthesiser with 64-point patchbay",
    "related_devices_note": "Sister of the Behringer Neutron (model behringer-neutron). Differences: two filters, two VCAs, two LFOs, wavefolder in place of the Neutron's overdrive and delay, two extra looping ASRs; ADSR roles swapped (Proton ADSR 1 = filters, ADSR 2 = VCAs; Neutron ENV 1 = VCA, ENV 2 = filter); oscillator range SysEx order reversed (Proton 0 = 8', Neutron 0 = 32'); default MIDI note floor C0 (Proton) vs 24 (Neutron); blend default switched (Proton) vs blended (Neutron).",
    "based_on": "Behringer original; extends the Neutron concept (two VCOs, wavefolder-style shaping, dual filters, paraphony) with a wavefolder, two ADSRs plus two looping ASRs, two LFOs and utilities. Has a 'Neutron' ASR retrigger mode.",
    "sources": [{"id": "manual", "title": "behringer PROTON Analog Paraphonic Semi Modular Synthesizer User Manual (Manuals+ transcription)", "kind": "user_manual",
                 "file": "Behringer_Proton_Synthesizer_Manual.pdf", "pages": 29,
                 "note": "Web transcription published 9 May 2025 of Behringer's manual. Panel graphic, waveform figures, extra panel function tables, SysEx parameter list and DIP switch chart read from images."},
                {"id": "behringer", "title": "Behringer PROTON product page (0718-AAO)", "kind": "other", "url": "https://www.behringer.com/products/0718-AAO",
                 "note": "80 HP, 800 mA +12 V Eurorack draw, I/O connectors, SynthTribe v3.2.4, 5-45 C."},
                {"id": "release_notes", "title": "Release Notes BE 0718-AAO PROTON v1.0.3 (2025-06-02)", "kind": "other",
                 "url": "https://cdn.mediavalet.com/aunsw/musictribe/QXO_7Qo1jUmNXXhGOM9tWw/k4tZHW72Rk-yqIXMEL91BQ/Original/Release-Notes_BE_0718-AAO_PROTON_v1.0.3_2025-06-02_Rev.0.pdf", "note": "Firmware 1.0.3 changes."},
                {"id": "thomann", "title": "Thomann: Behringer Proton", "kind": "other", "url": "https://www.thomann.co.uk/behringer_proton.htm", "note": "Dimensions, weight, availability date."},
                {"id": "synthanatomy", "title": "Synth Anatomy: Behringer Proton firmware 1.0.3", "kind": "other", "url": "https://synthanatomy.com/?p=63530", "note": "Announcement and release timeline, launch price."}],
    "firmware_history": [{"version": "1.0.3", "date": "2025-06-02", "note": "Improved noise generation (more consistent spectrum, fewer artefacts); minor stability optimisations. Earlier versions not published.", "confidence": "stated"}],
    "launch": {"announced": "2022-03-01 (as Neutron successor)", "preorder": "2024-07-18", "available": "2024-08", "price_usd": 399.99, "price_eur": 399, "confidence": "stated"},
}
D["architecture"] = {
    "synthesis": "subtractive", "synthesis_note": "Two VCOs with continuously blendable shapes and sub-oscillators, wavefolder, two multimode VCFs in a blendable parallel arrangement, two VCAs.",
    "signal_path": "analogue", "signal_path_note": "Analogue audio path; digital MIDI, LFO control logic, second-panel settings and auto-calibration.",
    "voices": 1, "polyphony_mode": "monophonic or paraphonic (2 notes, one per VCO, shared filters and VCAs)", "poly_chain_max_units": None,
    "poly_chain_note": "Poly chain via MIDI THRU: each unit passes unhandled notes on; units in para mode take two notes each. No maximum stated.",
    "patch_memory": False, "patch_memory_note": "No patch memory: panel controls are the sound. Second-panel and SynthTribe settings are retained (factory restore resets them).",
    "semi_modular": True,
    "panel_counts": {"knobs": 45, "buttons": 21, "encoder": 1, "patch_points": 64, "patch_in": 40, "patch_out": 24},
    "panel_counts_note": "Counted from the panel graphic: 45 knobs + 21 buttons + 1 encoder = 67 front controls; the manual claims 68 (the rear phones level would make 68). Rear also has a power switch and 4 MIDI DIP switches.",
    "summary": "Default flow: VCO 1 and 2 (each with sub-osc) -> OSC MIX -> wavefolder -> both VCFs (with noise and external input) -> FLT MIX -> VCA 1 -> main and phones; VCF 2 also -> VCA 2 (patch out only). ADSR 1 sweeps both filters, ADSR 2 opens both VCAs, LFO 1 and 2 modulate VCF 1 and 2. Every link listed as overridden by an In jack breaks when patched.",
}

# ---------------------------------------------------------------- modules
mod("midi", "midi_to_cv", "MIDI / note handling", "levels / rear", "5-pin DIN (front) and USB MIDI in; assigns notes to one or both VCOs (mono or paraphonic) with selectable note priorities, key split and poly chaining; MIDI THRU on the rear.",
    ["midi.din", "midi.usb"], ["midi.pitch1", "midi.pitch2", "midi.gate", "midi.velocity", "midi.modwheel", "midi.aftertouch", "midi.clock", "midi.thru"])
mod("porta", "slew_limiter", "Portamento", "utils", "Glide between legato MIDI notes (hold the first note while playing the second); MIDI only.", ["porta.in1", "porta.in2"], ["porta.out1", "porta.out2"])
mod("osccv", "mult", "OSC 1+2 CV input", "in patchbay", "Shared pitch CV feeding both VCOs.", ["osccv.in"], ["osccv.out"])
for n in (1, 2):
    mod(f"osc{n}", "oscillator", f"VCO {n}", "osc 1/2", "Analogue VCO, 0.7 Hz-50 kHz, 8'/16'/32' or free (10-octave) range, tune +/-13 semitones; SHAPE sweeps tone mod, square/pulse, saw, triangle, sine (switched or blended); WIDTH 10-90% on square and tone mod; sub-oscillator one octave down (square, saw, triangle or sine) mixed by SUB MIX."
        + (" Hard sync to VCO 1." if n == 2 else ""), [f"osc{n}.pitch_cv", f"osc{n}.cv_in", f"osc{n}.pw_cv", f"osc{n}.shape_cv"] + (["osc2.sync_in"] if n == 2 else []),
        [f"osc{n}.out", f"osc{n}.sub"], {"waveforms": ["tone mod", "square/pulse", "sawtooth", "triangle", "sine"], "sub_waveforms": ["square", "sawtooth", "triangle", "sine"], "range_hz": [0.7, 50000]})
mod("oscmix", "mixer", "OSC MIX", "osc 1/2", "Crossfade between VCO 1 and VCO 2.", ["oscmix.in1", "oscmix.in2"], ["oscmix.out"])
mod("wf", "effects", "Wavefolder", "wave", "Wavefolder with FOLDS and SYM and four modes: AM (FOLDS = level, SYM inactive), 1/2 (both at half intensity), 1 (full intensity), BP (bypass). FOLDS fully anticlockwise silences the input in every mode except BP.",
    ["wf.in", "wf.folds_cv", "wf.sym_cv"], ["wf.out"], {"subtype": "wavefolder", "modes": ["AM", "1/2", "1", "BP"]})
mod("noise", "noise", "Noise", "filter 1/2", "White noise into both filters, up to the level of the oscillator mix.", [], ["noise.out"], {"colour": "white"})
mod("extin", "external_input", "External input", "levels / rear", "External audio (rear 6.35 mm or patchbay EXT IN) with EXT LEVEL and soft clipping, into both VCFs.", ["extin.in"], ["extin.out"])
for n in (1, 2):
    mod(f"vcf{n}", "filter", f"VCF {n}", "filter 1/2", "12 dB/oct state-variable filter: low, band or high pass; 10 Hz-15 kHz; self-oscillating; optional resonance softening; key tracking; LFO (or patched CV) and ADSR 1 modulation plus a MIDI second modulation source.",
        [f"vcf{n}.in", f"vcf{n}.mod_in", f"vcf{n}.res_cv", f"vcf{n}.cutoff_cv"], [f"vcf{n}.out"], {"modes": ["lowpass", "bandpass", "highpass"], "slope_db_oct": 12, "range_hz": [10, 15000], "self_oscillation": True})
mod("fltmix", "mixer", "FLT MIX", "filter 1/2", "Crossfade between VCF 1 and VCF 2 into VCA 1.", ["fltmix.in1", "fltmix.in2"], ["fltmix.out"])
for n in (1, 2):
    mod(f"vca{n}", "vca", f"VCA {n}", "vca 1/2", f"VCA with BIAS (opens the VCA regardless of the CV). Normally fed by {'FLT MIX' if n == 1 else 'VCF 2'} and controlled by ADSR 2."
        + (" Feeds the main and phones outputs." if n == 1 else " Patchbay output only."), [f"vca{n}.in", f"vca{n}.cv"], [f"vca{n}.out"])
mod("out", "output", "Main and headphone outputs", "levels / rear", "VCA 1 (or the OUT (IN) jack) to the rear line output via MAIN VOL and to the headphones via the rear phones level.", ["out.in"], ["out.main", "out.phones"])
for n in (1, 2):
    mod(f"adsr{n}", "envelope", f"ADSR {n}", "env 1/2", f"ADSR; attack 0.3 ms-7 s (42 s slow), decay 2.4 ms-20 s (1 min 56 s slow), release 1.5 ms-24 s (2 min slow). Normally {'modulates both VCFs' if n == 1 else 'controls both VCAs'}.",
        [f"adsr{n}.gate"], [f"adsr{n}.out"], {"stages": "ADSR"})
for n in (1, 2):
    mod(f"asr{n}", "envelope", f"ASR {n}", "asr env 1/2", "Attack 0-8 s, release 0-31 s; options loop, bounce, sustain, invert (0 to -10 V), reverse and retrigger in any combination; output 0-10 V.",
        [f"asr{n}.gate"], [f"asr{n}.out"], {"stages": "AR / ASR", "output_v": [0, 10]})
for n in (1, 2):
    mod(f"lfo{n}", "lfo", f"LFO {n}", "lfo 1/2", "0.01-200 Hz; sine, triangle, sawtooth, square, ramp (switched or blended); depth; 1-shot, key retrigger, MIDI clock sync, key tracking; unipolar (0-5 V) and bipolar (+/-5 V) outputs.",
        [f"lfo{n}.trig", f"lfo{n}.rate_cv", f"lfo{n}.shape_cv", f"lfo{n}.clock"], [f"lfo{n}.uni", f"lfo{n}.bi"], {"range_hz": [0.01, 200], "waveforms": ["sine", "triangle", "sawtooth", "square", "ramp"]})
for n in (1, 2):
    mod(f"att{n}", "attenuator", f"Attenuverter {n}", "utils", f"Centre = no output, clockwise = unaltered, anticlockwise = inverted. Normalled input: {'ADSR 1' if n == 1 else 'LFO 1 bipolar'}.", [f"att{n}.in"], [f"att{n}.out"])
mod("cvmix", "mixer", "CV MIX", "utils", "Crossfade between two CVs; normalled to LFO 1 and LFO 2 (bipolar).", ["cvmix.in1", "cvmix.in2"], ["cvmix.out"])
mod("sum", "mixer", "Sum", "utils (patch only)", "Sums SUM A and SUM B; with nothing patched outputs a mix of the two sub-oscillators.", ["sum.a", "sum.b"], ["sum.out"])
mod("mult", "mult", "Multiple", "patchbay", "MULT IN split to MULT 1 and MULT 2; with nothing patched the multiples can be assigned in SynthTribe.", ["mult.in"], ["mult.out1", "mult.out2"])
mod("asgin", "modulation_bus", "Assign In", "patchbay", "Assignable CV input to none (default), VCO 1, VCO 2, both, VCF 1, VCF 2 or both, with depth 0-100%.", ["asgin.in"], ["asgin.out"])
mod("asgout", "modulation_bus", "Assign Out", "patchbay", "Assignable CV output: VCO 1 CV, VCO 2 CV, velocity, mod wheel or aftertouch.", ["asgout.in1", "asgout.in2", "asgout.vel", "asgout.mw", "asgout.at"], ["asgout.out"])
D["modules"] = M

# ---------------------------------------------------------------- parameters
for n in (1, 2):
    o = f"osc{n}"
    knob(f"{o}.tune", o, f"TUNE {n}", "Pitch offset.", "Oscillators: Tuning", panel_scale=BI, physical={"min": -13, "max": 13, "unit": "semitones"})
    par(f"{o}.range", o, "RANGE", "enum", "Footage; steps 8' -> 16' -> 32'; all LEDs off = free (10-octave, full note range).", btn("steps through ranges"), "Oscillators: Range",
        sysex=0x4A if n == 1 else 0x56, values=vals([("8", "8'"), ("16", "16'"), ("32", "32'"), ("free", "Free", "10-octave mode, all LEDs off")]), default="32")
    knob(f"{o}.shape", o, f"SHAPE {n}", "Selects (switched) or morphs between (blended) tone mod, square/pulse, sawtooth, triangle and sine.", "Oscillators: Shape",
         note="Order from the panel LEDs (top to bottom): tone mod, pulse, saw, triangle, sine.")
    knob(f"{o}.width", o, f"WIDTH {n}", "Pulse width of square and tone mod.", "Oscillators: Width", physical={"min": 10, "max": 90, "unit": "% duty"})
    knob(f"{o}.submix", o, f"SUB MIX {n}", "Balance main oscillator (clockwise) and sub (anticlockwise); equal at centre.", "Sub-Oscillators", panel_scale=BI)
    par(f"{o}.sub_wave", o, "sub-oscillator waveform", "enum", "Sub-oscillator shape, one octave below.", second(f"hold RANGE {n} 2 s, turn LFO encoder"), "Sub-Oscillators", memory="global", sysex=0x49,
        values=vals([("square", "Square/pulse"), ("saw", "Sawtooth"), ("triangle", "Triangle"), ("sine", "Sine")]), default="square",
        note="The SysEx list has a single 'Sub Osc shape' entry (0x49) although the panel sets each oscillator separately.")
    par(f"{o}.blend", o, "waveform blend", "enum", "SHAPE switches between waves or blends adjacent waves.", second(f"hold RANGE {n} 2 s, press PARA"), "Oscillators: Shape", memory="global",
        sysex=0x51 if n == 1 else 0x5D, values=vals([("switched", "Switched"), ("blended", "Blended")]), default="switched",
        note="Default switched (SysEx default 1 = switched). The Neutron defaults to blended.")
    par(f"{o}.tune_enable", o, "tuning control enable", "boolean", "Disables the TUNE knob.", second(f"hold RANGE {n} 2 s, press OSC SYNC"), "Extra Panel Functions", memory="global", sysex=0x52 if n == 1 else 0x5E, default=True)
    par(f"{o}.fm_linear", o, "linear FM input", "boolean", "Pitch CV input becomes linear (WAVE MODE) or exponential (F/S).", second(f"hold RANGE {n} 2 s, press WAVE MODE (linear) or F/S (exponential)"), "Extra Panel Functions",
        memory="global", sysex=0x50 if n == 1 else 0x5C, default=False)
    par(f"{o}.midi_enable", o, "MIDI control", "boolean", "Disables MIDI pitch control of this oscillator.", second(f"hold RANGE {n} 2 s, press ENV RETRIG"), "Extra Panel Functions", memory="global",
        sysex=0x54 if n == 1 else 0x60, default=True)
    par(f"{o}.cv_mod_enable", o, "CV modulation", "boolean", "Enables or disables CV modulation of the oscillator.", app_only(), "SysEx", memory="global", sysex=0x53 if n == 1 else 0x5F, default=True,
        confidence="inferred", note="SysEx table only; effect not described.")
    par(f"{o}.mute", o, "oscillator mute", "boolean", "Mutes the main oscillator.", app_only(), "SysEx", memory="global", sysex=0x4B if n == 1 else 0x57, default=False)
    par(f"{o}.sub_mute", o, "sub-oscillator mute", "boolean", "Mutes the sub-oscillator.", app_only(), "SysEx", memory="global", sysex=0x4C if n == 1 else 0x58, default=False)
    par(f"{o}.glide_range", "porta", f"Osc {n} portamento range", "integer", "Glide range setting (0-18).", app_only(), "SysEx", memory="global", sysex=0x55 if n == 1 else 0x61, range={"min": 0, "max": 18},
        note="Description garbled: '0 = 12 semitone glide; 18 = greater than 12 semitone glide; 0C = no glide', default 0C.", confidence="speculative")
knob("oscmix.mix", "oscmix", "OSC MIX", "VCO 1 (anticlockwise) to VCO 2 (clockwise).", "Oscillators", panel_scale=BI, confidence="inferred", note="Direction not stated; taken from the Neutron's OSC MIX (linear crossfade, OSC 1 left).")
par("osc.sync", "osc2", "SYNC", "boolean", "VCO 2 hard-synced to VCO 1.", btn(), "Oscillators: Sync", sysex=0x46, default=False)
par("osc.para", "midi", "PARA", "boolean", "Paraphonic: two notes, one per VCO.", btn(), "Paraphonic Mode", sysex=0x47, default=False)
par("midi.mono_priority", "midi", "mono note priority", "enum", "Note priority with both VCOs on one note.", second("hold OSC SYNC 2 s, press VCF 1 MODE (LED: LP/HP/BP)"), "Paraphonic Mode", memory="global", sysex=0x13,
    values=vals([("low", "Lowest", "LPF LED"), ("high", "Highest", "HPF LED"), ("last", "Last", "BPF LED")]), default="last")
par("midi.para_priority", "midi", "paraphonic note priority", "enum", "How two notes map to the VCOs.", second("hold OSC SYNC 2 s, press VCF 2 MODE"), "Paraphonic Mode", memory="global", sysex=0x14,
    values=vals([("low", "Low", "LPF: Osc 1 lowest, Osc 2 highest"), ("high", "High", "HPF: Osc 1 highest, Osc 2 lowest"), ("last", "Last/first", "BPF: Osc 1 first note, Osc 2 second")]), default="last")
par("midi.key_split", "midi", "key split", "integer", "Para split point in last-note priority: Osc 1 below, Osc 2 above; 0 = no split.", second("hold RANGE 2 s, play MIDI note, press VCF MODE"), "Extra Panel Functions", memory="global",
    sysex=0x48, range={"min": 0, "max": 96, "note": "0 or MIDI note 12-96"}, default=0)
par("midi.polychain", "midi", "poly chain", "boolean", "Unplayed notes go to MIDI THRU for the next unit.", second("hold OSC SYNC 2 s, press PARA (text: hold OSC SYNC 2 s)"), "Polychaining", memory="global", sysex=0x0F, default=False)
par("midi.clock_forward", "midi", "MIDI clock forwarding", "boolean", "Forward MIDI clock to THRU.", second("hold OSC SYNC 2 s, press LFO SYNC"), "Extra Panel Functions", memory="global", sysex=0x1D, default=True)
par("midi.channel_dip", "midi", "MIDI channel DIP switches", "integer", "MIDI receive channel set by four rear DIP switches.", [{"type": "rear_panel", "control": "toggle_switch", "note": "4 DIP switches, binary chart"}],
    "MIDI Channel Select", memory="global", range={"min": 1, "max": 16})
par("midi.dip_enable", "midi", "DIP switch / software channel", "enum", "Whether the DIP switches or the software channel apply (Eurorack use).", app_only(), "SysEx", memory="global", sysex=0x10,
    values=vals([("dip", "DIP switches"), ("software", "Software")]), default="dip")
par("midi.channel_sw", "midi", "software MIDI channel", "integer", "MIDI channel when DIP switches are disabled.", app_only(), "SysEx", memory="global", sysex=0x11, range={"min": 1, "max": 16}, default=1)
par("midi.note_min", "midi", "minimum MIDI note", "integer", "Lowest note played.", app_only(), "SysEx", memory="global", sysex=0x19, range={"min": 12, "max": 96, "note": "C0-C7"}, default=12)
par("midi.note_max", "midi", "maximum MIDI note", "integer", "Highest note played.", app_only(), "SysEx", memory="global", sysex=0x1A, range={"min": 12, "max": 96}, default=96)
par("midi.mute_out_of_range", "midi", "mute out-of-range notes", "boolean", "Mute notes outside the min/max range (otherwise presumably folded).", app_only(), "SysEx", memory="global", sysex=0x1B, default=False)
par("midi.local", "midi", "local control (second panel)", "boolean", "Enables the second-panel functions; disabled = SynthTribe only.", app_only(), "Extra Panel Functions", memory="global", sysex=0x21, default=True)
knob("porta.time", "porta", "PORTA", "Glide time (legato MIDI notes only).", "Utilities: Portamento")
# wavefolder
knob("wf.folds", "wf", "FOLDS", "Fold amount (AM mode: level). Fully anticlockwise silences the input.", "Wavefolder: Folds")
knob("wf.sym", "wf", "SYM", "Fold symmetry (no effect in AM or BP).", "Wavefolder: Symmetry", panel_scale=BI)
par("wf.mode", "wf", "MODE", "enum", "Wavefolder mode.", btn("cycles; LEDs AM, 1/2, 1, BP"), "Wavefolder", sysex=0x44,
    values=vals([("am", "AM", "FOLDS sets amplitude"), ("half", "1/2", "fold and symmetry at half intensity"), ("full", "1", "full intensity"), ("bypass", "BP", "unaltered")]), default="bypass")
# filters
for n in (1, 2):
    f = f"vcf{n}"
    knob(f"{f}.freq", f, f"FREQ {n}", "Cutoff.", "Filters: Frequency", physical={"min": 10, "max": 15000, "unit": "Hz"})
    par(f"{f}.mode", f, f"MODE {n}", "enum", "Filter response.", btn(), "Filters: Mode", sysex=0x26 if n == 1 else 0x2A,
        values=vals([("lowpass", "LP"), ("bandpass", "BP"), ("highpass", "HP")]), default="lowpass")
    knob(f"{f}.reso", f, f"RESO {n}", "Resonance; self-oscillates at maximum.", "Filters: Resonance")
    knob(f"{f}.mod_depth", f, f"MOD DEPTH {n}", f"Depth of LFO {n} (or the CV patched to VCF {n} FREQ) on cutoff.", "Filters: Modulation Depth")
    knob(f"{f}.env_depth", f, f"ENV DEPTH {n}", "ADSR 1 amount on cutoff.", "Filters: Envelope Depth", confidence="inferred", note="Polarity not stated; the Neutron's ENV DEPTH is unipolar (0-100%).")
    par(f"{f}.mod2_src", f, "second modulation source", "enum", "Extra MIDI modulation of cutoff.", second(f"hold MODE {n} 2 s, LFO encoder (LFO wave LED shows choice)"), "Filters: Modulation Depth", memory="global",
        sysex=0x27 if n == 1 else 0x2B, values=vals([("none", "None", "sine LED"), ("velocity", "Velocity", "triangle LED"), ("modwheel", "Mod wheel CC1", "sawtooth LED"), ("aftertouch", "Aftertouch", "square LED")]), default="none")
    par(f"{f}.mod2_depth", f, "second modulation depth", "integer", "Depth of the second source.", second(f"hold MODE {n} 2 s, SHIFT, LFO encoder"), "Filters: Modulation Depth", memory="global",
        sysex=0x28 if n == 1 else 0x2C, range={"min": 0, "max": 252})
par("vcf.link", "vcf2", "LINK", "enum", "VCF 2 takes VCF 1's modulation source, normal or inverted.", btn("LED red = mod, white = inverse"), "Filters: Link", sysex=0x23,
    values=vals([("off", "Off"), ("mod", "Mod link (red)"), ("inverse", "Inverse (white)")]), default="off")
par("vcf.soft", "vcf1", "SOFT", "enum", "Softens resonance.", btn("LED red VCF 1, white VCF 2, both"), "Filters: Soft", sysex=0x24, values=vals([("off", "Off"), ("vcf1", "VCF 1"), ("vcf2", "VCF 2"), ("both", "Both")]), default="off")
par("vcf.key", "vcf1", "KEY", "enum", "Keyboard tracking.", btn("LED red VCF 1, white VCF 2, both"), "Filters: Key", sysex=0x25, values=vals([("off", "Off"), ("vcf1", "VCF 1"), ("vcf2", "VCF 2"), ("both", "Both")]), default="off")
knob("fltmix.mix", "fltmix", "FLT MIX", "VCF 1 (anticlockwise) to VCF 2 (clockwise) into VCA 1.", "Filters: Filter Mix", panel_scale=BI)
knob("noise.level", "noise", "NOISE", "Noise level into the filters (max = oscillator mix level).", "Noise")
knob("extin.level", "extin", "EXT LEVEL", "External input level into the VCFs (soft clipped).", "Levels: External Level")
for n in (1, 2):
    knob(f"vca{n}.bias", f"vca{n}", f"VCA {n} BIAS", "Fully anticlockwise: CV only; clockwise opens the VCA regardless of CV.", "Voltage Controlled Amplifiers")
knob("out.main_vol", "out", "MAIN VOL", "Rear line output level.", "Levels: Main Volume")
par("out.phones_level", "out", "phones level", "continuous", "Headphone level (independent of MAIN VOL).", [{"type": "rear_panel", "control": "knob"}], "Rear Panel: Phones", panel_scale=U10)
# envelopes
for n in (1, 2):
    e = f"adsr{n}"
    knob(f"{e}.attack", e, f"ATTACK {n}", "Attack.", "ADSR: Attack", physical={"min": 0.0003, "max": 7, "unit": "s", "note": "slow mode to 42 s"})
    knob(f"{e}.decay", e, f"DECAY {n}", "Decay.", "ADSR: Decay", physical={"min": 0.0024, "max": 20, "unit": "s", "note": "slow mode to 116 s"})
    knob(f"{e}.sustain", e, f"SUSTAIN {n}", "Sustain level; at zero release has no effect.", "ADSR: Sustain")
    knob(f"{e}.release", e, f"RELEASE {n}", "Release.", "ADSR: Release", physical={"min": 0.0015, "max": 24, "unit": "s", "note": "slow mode to 120 s"})
par("adsr.fs", "adsr1", "F/S", "enum", "Fast or slow envelope times.", btn("LEDs show ADSR 1, ADSR 2, both or neither slow"), "ADSR: Fast/Slow", sysex=0x63,
    values=vals([("fast", "Fast"), ("slow1", "ADSR 1 slow"), ("slow2", "ADSR 2 slow"), ("both", "Both slow")]), default="fast",
    note="SysEx 0x63 is a single 0-1 fast/slow value, while the panel LEDs allow either envelope separately.", confidence="inferred")
par("adsr.retrig", "adsr1", "RETRIG", "boolean", "New MIDI notes restart the ADSRs while others are held (MIDI only).", btn(), "ADSR: Retrigger", sysex=0x64, default=False)
# lfo
for n in (1, 2):
    l = f"lfo{n}"
    knob(f"{l}.rate", l, f"RATE {n}", "LFO rate.", "LFOs: Rate", physical={"min": 0.01, "max": 200, "unit": "Hz"})
    knob(f"{l}.depth", l, f"DEPTH {n}", "LFO output level.", "LFOs: Depth")
    par(f"{l}.shape", l, "waveform (LFO encoder)", "enum", "LFO waveform, set with the encoder (SHIFT selects LFO 1 red / LFO 2 white).", [{"type": "panel", "control": "encoder", "note": "SHIFT selects LFO"}], "LFOs: Waveform",
        sysex=0x30 if n == 1 else 0x3A, values=vals([("sine", "Sine"), ("triangle", "Triangle"), ("sawtooth", "Sawtooth"), ("square", "Square"), ("ramp", "Ramp")]), default="sine")
    par(f"{l}.shape_mix", l, "shape mix (blend position)", "integer", "Blend position when blended.", [{"type": "panel", "control": "encoder"}], "SysEx", sysex=0x2F if n == 1 else 0x39, range={"min": 0, "max": 255})
    par(f"{l}.blend", l, "waveform blend", "enum", "Switched or blended waveforms.", second(f"hold {'1 SHOT' if n == 1 else 'RETRIG'} 2 s, press PARA"), "LFOs: Waveform", memory="global",
        sysex=0x31 if n == 1 else 0x3B, values=vals([("switched", "Switched"), ("blended", "Blended")]), default="switched")
    par(f"{l}.oneshot", l, "1 SHOT", "boolean", "A trigger at LFO TRIG restarts the cycle (one cycle).", btn("SHIFT selects LFO"), "LFOs: 1-Shot", sysex=0x32 if n == 1 else 0x3C, default=False)
    par(f"{l}.sync", l, "SYNC", "boolean", "Sync to MIDI clock (must also be enabled on the second panel).", btn("SHIFT selects LFO"), "LFOs: Sync", sysex=0x36 if n == 1 else 0x40, default=False)
    par(f"{l}.retrig", l, "RETRIG", "boolean", "Restart the cycle on each key (needs sync and MIDI; CV gate acts like 1-shot).", btn("SHIFT selects LFO"), "LFOs: Retrigger", sysex=0x33 if n == 1 else 0x3D, default=False)
    par(f"{l}.key_sync", l, "key sync", "boolean", "Key sync (SysEx; relation to RETRIG not explained).", app_only(), "SysEx", memory="global", sysex=0x34 if n == 1 else 0x3E, default=False, confidence="inferred")
    par(f"{l}.keytrack_depth", l, "key tracking depth", "integer", "Rate follows the note.", second(f"hold {'1 SHOT' if n == 1 else 'RETRIG'} 2 s, LFO encoder"), "LFOs: Key Tracking", memory="global",
        sysex=0x35 if n == 1 else 0x3F, range={"min": 0, "max": 101, "note": "0x00-0x65"}, default=0)
    par(f"{l}.keytrack_base", l, "key tracking base note", "integer", "Note at which tracking is neutral.", second("hold RANGE 2 s, play MIDI note, press 1 SHOT"), "Extra Panel Functions", memory="global",
        sysex=0x2E if n == 1 else 0x43, range={"min": 12, "max": 96}, default=12)
par("lfo.shift", "lfo1", "SHIFT", "enum", "Selects which LFO (and ASR) the shared controls edit.", btn("red = 1, white = 2"), "LFOs: Shift", values=vals([("1", "LFO/ASR 1 (red)"), ("2", "LFO/ASR 2 (white)")]))
# asr
for n in (1, 2):
    a = f"asr{n}"
    knob(f"{a}.attack", a, f"ATK {n}", "Attack.", "ASR: Attack", physical={"min": 0, "max": 8, "unit": "s"})
    knob(f"{a}.release", a, f"REL {n}", "Release.", "ASR: Release", physical={"min": 0, "max": 31, "unit": "s"})
    base = 0x67 if n == 1 else 0x6E
    for i, (k, lab, fn) in enumerate((("loop", "LOOP", "Repeat attack/release while the gate is high (not with sustain)."), ("bounce", "BOUNCE", "Alternate normal and reversed cycles while the gate is high."),
                                      ("sustain", "SUST", "Hold at full level while the gate is high."), ("invert", "INV", "Output 0 to -10 V."),
                                      ("reverse", "REV", "Swap attack and release."), ("retrig", "RETRIG", "Restart on each new gate."))):
        par(f"{a}.{k}", a, lab, "boolean", fn, btn("SHIFT selects ASR (red 1, white 2)"), f"ASR: {lab.title()}", sysex=base + i, default=False)
    par(f"{a}.decay", a, "ASR decay", "boolean", "Undocumented 'ASR Envelope Decay' flag in the SysEx list.", app_only(), "SysEx", memory="global", sysex=0x6D if n == 1 else 0x74, default=False, confidence="speculative")
par("asr.retrig_mode", "asr1", "ASR retrigger mode", "enum", "MIDI note behaviour for the ASRs.", second("hold OSC SYNC 2 s, press ENV RETRIG"), "Extra Panel Functions", memory="global", sysex=0x65,
    values=vals([("neutron", "Neutron", "new notes retrigger the ASRs"), ("proton", "PROTON", "no retrigger while a note is held")]), default="neutron")
# utilities
knob("cvmix.mix", "cvmix", "CV MIX", "Input 1 (anticlockwise) to input 2 (clockwise).", "Utilities: CV Mix", panel_scale=BI)
for n in (1, 2):
    knob(f"att{n}.amount", f"att{n}", f"ATTEN {n}", "Centre off, clockwise unaltered, anticlockwise inverted.", "Utilities: Attenuverters", panel_scale=BI)
par("asgin.dest", "asgin", "assign in destination", "enum", "Target of the ASSIGN input.", second("hold WAVE MODE 2 s, LFO encoder"), "In Patchbay: Assign In", memory="global", sysex=0x1E,
    values=vals([("none", "None"), ("osc1", "Osc 1"), ("osc2", "Osc 2"), ("osc12", "Osc 1 & 2"), ("vcf1", "VCF 1"), ("vcf2", "VCF 2"), ("vcf12", "VCF 1 & 2")]), default="none")
par("asgin.depth", "asgin", "assign in depth", "integer", "Depth 0-100%.", second("hold WAVE MODE 2 s, SHIFT, LFO encoder"), "In Patchbay: Assign In", memory="global", sysex=0x1F, range={"min": 0, "max": 101, "note": "0x00-0x65"}, default=101)
par("asgout.src", "asgout", "assign out source", "enum", "Source of the ASSIGN output.", second("hold OSC SYNC 2 s, LFO encoder"), "Out Patchbay: Assign", memory="global", sysex=0x17,
    values=vals([("osc1_cv", "Osc 1 CV"), ("osc2_cv", "Osc 2 CV"), ("velocity", "Velocity"), ("modwheel", "Mod wheel"), ("aftertouch", "Aftertouch")]), default="osc1_cv",
    note="SysEx also has 'Assign out 2' (0x18) with the same options; possibly the multiples' source when MULT IN is empty.")
par("asgout.src2", "mult", "assign out 2 (multiples)", "enum", "Second assignable source (probably MULT 1/2 when nothing is patched).", app_only(), "SysEx", memory="global", sysex=0x18,
    values=vals([("osc1_cv", "Osc 1 CV"), ("osc2_cv", "Osc 2 CV"), ("velocity", "Velocity"), ("modwheel", "Mod wheel"), ("aftertouch", "Aftertouch")]), default="osc1_cv", confidence="speculative")
par("global.power", "out", "power", "boolean", "Power switch (rear).", [{"type": "rear_panel", "control": "toggle_switch"}], "Rear Panel: Power")
par("global.factory_restore", "midi", "factory restore", "boolean", "Restores factory settings.", [{"type": "gesture", "gesture": "hold OSC PARA + OSC SYNC while powering up", "when": "power_on"},
                                                                                               {"type": "midi", "message": "SysEx F0 00 20 32 00 01 25 00 7D F7"}], "Factory Restore")
par("global.calibrate", "midi", "recalibrate", "boolean", "Recalibrates the VCOs (also automatic at power-up, octave LEDs chase).", [{"type": "gesture", "gesture": "hold OSC PARA + ASR RETRIG for more than 2 s", "when": "any_time"}],
    "Extra Panel Functions")
D["parameters"] = P

# ---------------------------------------------------------------- ports
for lab, id, sig, node, fn in [
    ("OSC1", "jack.in_osc1", "cv", "osc1.cv_in", "VCO 1 pitch CV (-5 to +5 V); probably adds to MIDI pitch, as on the Neutron."), ("OSC2", "jack.in_osc2", "cv", "osc2.cv_in", "VCO 2 pitch CV; probably adds to MIDI pitch."), ("OSC 1+2", "jack.in_osc12", "cv", "osccv.in", "Pitch CV to both VCOs."),
    ("PW1", "jack.in_pw1", "cv", "osc1.pw_cv", "VCO 1 pulse width CV."), ("PW2", "jack.in_pw2", "cv", "osc2.pw_cv", "VCO 2 pulse width CV."),
    ("SHAPE1", "jack.in_shape1", "cv", "osc1.shape_cv", "VCO 1 shape CV."), ("SHAPE2", "jack.in_shape2", "cv", "osc2.shape_cv", "VCO 2 shape CV."),
    ("WF IN", "jack.in_wf", "audio", "wf.in", "Wavefolder input; replaces OSC MIX."), ("WF SYM", "jack.in_wf_sym", "cv", "wf.sym_cv", "Symmetry CV, summed with SYM."), ("WF FOLDS", "jack.in_wf_folds", "cv", "wf.folds_cv", "Folds CV, summed with FOLDS."),
    ("VCF1 IN", "jack.in_vcf1", "audio", "vcf1.in", "VCF 1 audio in; replaces the wavefolder feed."), ("VCF1 FREQ", "jack.in_vcf1_freq", "cv", "vcf1.mod_in", "VCF 1 cutoff CV via MOD DEPTH 1; replaces LFO 1."),
    ("VCF1 RES", "jack.in_vcf1_res", "cv", "vcf1.res_cv", "VCF 1 resonance CV."),
    ("VCF2 IN", "jack.in_vcf2", "audio", "vcf2.in", "VCF 2 audio in; replaces the wavefolder feed."), ("VCF2 FREQ", "jack.in_vcf2_freq", "cv", "vcf2.mod_in", "VCF 2 cutoff CV via MOD DEPTH 2; replaces LFO 2."),
    ("VCF2 RES", "jack.in_vcf2_res", "cv", "vcf2.res_cv", "VCF 2 resonance CV."),
    ("VCA1 IN", "jack.in_vca1", "audio", "vca1.in", "VCA 1 audio in; replaces FLT MIX."), ("VCA1 CV", "jack.in_vca1_cv", "cv", "vca1.cv", "VCA 1 CV; replaces ADSR 2."),
    ("EXT IN", "jack.in_ext", "audio", "extin.in", "External audio to the VCFs via EXT LEVEL (duplicates the rear input)."), ("OUT (IN)", "jack.in_out", "audio", "out.in", "Audio straight to the main output, replacing VCA 1; not affected by EXT LEVEL."),
    ("LFO1 TRIG", "jack.in_lfo1_trig", "gate", "lfo1.trig", "LFO 1 1-shot/retrigger (any voltage above 0 V)."), ("LFO2 TRIG", "jack.in_lfo2_trig", "gate", "lfo2.trig", "LFO 2 1-shot/retrigger."),
    ("LFO1 RATE", "jack.in_lfo1_rate", "cv", "lfo1.rate_cv", "LFO 1 rate CV."), ("LFO2 RATE", "jack.in_lfo2_rate", "cv", "lfo2.rate_cv", "LFO 2 rate CV."),
    ("LFO1 SHAPE", "jack.in_lfo1_shape", "cv", "lfo1.shape_cv", "LFO 1 shape CV."), ("LFO2 SHAPE", "jack.in_lfo2_shape", "cv", "lfo2.shape_cv", "LFO 2 shape CV."),
    ("ADSR1", "jack.in_adsr1", "gate", "adsr1.gate", "ADSR 1 gate/trigger."), ("ADSR2", "jack.in_adsr2", "gate", "adsr2.gate", "ADSR 2 gate/trigger."),
    ("ASR1", "jack.in_asr1", "gate", "asr1.gate", "ASR 1 gate/trigger."), ("ASR2", "jack.in_asr2", "gate", "asr2.gate", "ASR 2 gate/trigger."),
    ("VCA2 IN", "jack.in_vca2", "audio", "vca2.in", "VCA 2 audio in; replaces VCF 2."), ("VCA2 CV", "jack.in_vca2_cv", "cv", "vca2.cv", "VCA 2 CV; replaces ADSR 2."),
    ("ATT1 IN", "jack.in_att1", "cv_or_audio", "att1.in", "Attenuverter 1 input (normalled ADSR 1)."), ("ATT2 IN", "jack.in_att2", "cv_or_audio", "att2.in", "Attenuverter 2 input (normalled LFO 1 bipolar)."),
    ("MULT IN", "jack.in_mult", "cv_or_audio", "mult.in", "Multiple input."), ("CV MIX1", "jack.in_cvmix1", "cv", "cvmix.in1", "CV mix input 1 (normalled LFO 1)."), ("CV MIX2", "jack.in_cvmix2", "cv", "cvmix.in2", "CV mix input 2 (normalled LFO 2)."),
    ("ASSIGN", "jack.in_assign", "cv", "asgin.in", "Assignable CV input."), ("SUM A", "jack.in_sum_a", "cv", "sum.a", "Summer input A."), ("SUM B", "jack.in_sum_b", "cv", "sum.b", "Summer input B.")]:
    jin(lab, id, sig, node, fn)
for lab, id, sig, node, fn in [
    ("OSC1", "jack.out_osc1", "audio", "osc1.out", "VCO 1 (with sub per SUB MIX)."), ("OSC2", "jack.out_osc2", "audio", "osc2.out", "VCO 2."), ("OSC MIX", "jack.out_oscmix", "audio", "oscmix.out", "Oscillator mix."),
    ("WF", "jack.out_wf", "audio", "wf.out", "Wavefolder output."), ("VCF1", "jack.out_vcf1", "audio", "vcf1.out", "VCF 1."), ("VCF2", "jack.out_vcf2", "audio", "vcf2.out", "VCF 2."),
    ("VCF MIX", "jack.out_vcfmix", "audio", "fltmix.out", "Filter mix."), ("VCA1", "jack.out_vca1", "audio", "vca1.out", "VCA 1 (does not break the main output)."), ("VCA2", "jack.out_vca2", "audio", "vca2.out", "VCA 2."),
    ("MULT1", "jack.out_mult1", "cv_or_audio", "mult.out1", "Multiple 1."), ("MULT2", "jack.out_mult2", "cv_or_audio", "mult.out2", "Multiple 2."), ("ATT1", "jack.out_att1", "cv", "att1.out", "Attenuverter 1."),
    ("CV MIX", "jack.out_cvmix", "cv", "cvmix.out", "CV mix."), ("SUM", "jack.out_sum", "cv_or_audio", "sum.out", "Sum A + B (sub-oscillator mix if unpatched)."), ("ATT2", "jack.out_att2", "cv", "att2.out", "Attenuverter 2."),
    ("ADSR1", "jack.out_adsr1", "cv", "adsr1.out", "ADSR 1."), ("ADSR2", "jack.out_adsr2", "cv", "adsr2.out", "ADSR 2."), ("ASR1", "jack.out_asr1", "cv", "asr1.out", "ASR 1, 0-10 V (0 to -10 V inverted)."),
    ("ASR2", "jack.out_asr2", "cv", "asr2.out", "ASR 2."), ("LFO1 UNI", "jack.out_lfo1_uni", "cv", "lfo1.uni", "LFO 1, 0 to +5 V."), ("LFO1 BI", "jack.out_lfo1_bi", "cv", "lfo1.bi", "LFO 1, -5 to +5 V."),
    ("LFO2 UNI", "jack.out_lfo2_uni", "cv", "lfo2.uni", "LFO 2, 0 to +5 V."), ("LFO2 BI", "jack.out_lfo2_bi", "cv", "lfo2.bi", "LFO 2, -5 to +5 V."), ("ASSIGN", "jack.out_assign", "cv", "asgout.out", "Assignable output.")]:
    jout(lab, id, sig, node, fn)
J += [
    {"id": "jack.rear_input", "label": "INPUT", "location": "rear", "direction": "in", "signal": "audio", "connector": "6.35 mm TS", "node": "extin.in", "function": "External audio to the VCFs (duplicates EXT IN)."},
    {"id": "jack.rear_output", "label": "OUTPUT", "location": "rear", "direction": "out", "signal": "audio", "connector": "6.35 mm TS", "node": "out.main", "function": "Main line output via MAIN VOL."},
    {"id": "jack.phones", "label": "PHONES", "location": "rear", "direction": "out", "signal": "audio", "connector": "6.35 mm TRS", "node": "out.phones", "function": "Headphones with own level control."},
    {"id": "jack.midi_in", "label": "MIDI IN", "location": "front", "direction": "in", "signal": "midi", "connector": "5-pin DIN", "node": "midi.din", "function": "MIDI input (front panel, LEVELS section)."},
    {"id": "jack.midi_thru", "label": "MIDI THRU", "location": "rear", "direction": "out", "signal": "midi", "connector": "5-pin DIN", "node": "midi.thru", "function": "Mirror of MIDI IN; carries unplayed notes when poly chained."},
    {"id": "jack.usb", "label": "USB", "location": "rear", "direction": "in", "signal": "midi", "connector": "USB 2.0 Type B", "node": "midi.usb", "function": "Class-compliant USB MIDI; SynthTribe settings and firmware."},
    {"id": "power", "label": "DC IN", "location": "rear", "direction": "in", "signal": "power", "connector": "DC barrel", "node": None, "function": "12 V 1000 mA adaptor (supplied); Eurorack power when mounted (800 mA on +12 V, per Behringer)."},
]
D["ports"] = J

# ---------------------------------------------------------------- connections
con("midi.pitch1", "porta.in1", "cv")
con("midi.pitch2", "porta.in2", "cv", note="equals pitch 1 unless PARA is on")
con("porta.out1", "osc1.pitch_cv", "cv", {"param": "osc1.midi_enable", "equals": True})
con("porta.out2", "osc2.pitch_cv", "cv", {"param": "osc2.midi_enable", "equals": True})
con("osccv.out", "osc1.pitch_cv", "cv", note="summed")
con("osccv.out", "osc2.pitch_cv", "cv", note="summed")
con("osc1.out", "osc2.sync_in", "sync", eq("osc.sync", True))
con("osc1.out", "oscmix.in1", "audio")
con("osc2.out", "oscmix.in2", "audio")
con("oscmix.out", "wf.in", "audio", broken_by="jack.in_wf")
for n in (1, 2):
    con("wf.out", f"vcf{n}.in", "audio", broken_by=f"jack.in_vcf{n}")
    con("noise.out", f"vcf{n}.in", "audio", amount="noise.level")
    con("extin.out", f"vcf{n}.in", "audio", amount="extin.level")
    con(f"lfo{n}.bi", f"vcf{n}.mod_in", "cv", broken_by=f"jack.in_vcf{n}_freq", amount=f"vcf{n}.mod_depth", note=f"LFO {n} is the default cutoff modulator")
    con("adsr1.out", f"vcf{n}.cutoff_cv", "cv", amount=f"vcf{n}.env_depth")
    con("porta.out1", f"vcf{n}.cutoff_cv", "cv", anyof("vcf.key", [f"vcf{n}", "both"]), note="key tracking")
    for src, node in (("velocity", "midi.velocity"), ("modwheel", "midi.modwheel"), ("aftertouch", "midi.aftertouch")):
        con(node, f"vcf{n}.cutoff_cv", "cv", eq(f"vcf{n}.mod2_src", src), amount=f"vcf{n}.mod2_depth")
con("lfo1.bi", "vcf2.mod_in", "cv", eq("vcf.link", "mod"), amount="vcf2.mod_depth", note="VCF 2 uses VCF 1's modulation source (LFO 1 or whatever is patched to VCF1 FREQ)")
con("lfo1.bi", "vcf2.mod_in", "cv", eq("vcf.link", "inverse"), amount="vcf2.mod_depth", note="inverted VCF 1 modulation source")
con("vcf1.out", "fltmix.in1", "audio")
con("vcf2.out", "fltmix.in2", "audio")
con("fltmix.out", "vca1.in", "audio", broken_by="jack.in_vca1")
con("vcf2.out", "vca2.in", "audio", broken_by="jack.in_vca2")
con("adsr2.out", "vca1.cv", "cv", broken_by="jack.in_vca1_cv")
con("adsr2.out", "vca2.cv", "cv", broken_by="jack.in_vca2_cv")
con("vca1.out", "out.in", "audio", broken_by="jack.in_out", amount="out.main_vol")
for g in ("adsr1", "adsr2", "asr1", "asr2"):
    con("midi.gate", f"{g}.gate", "gate", broken_by=f"jack.in_{g}", confidence="inferred", note="MIDI gate normalled; manual says each envelope is triggered via its In jack")
for n in (1, 2):
    con("midi.clock", f"lfo{n}.clock", "clock", eq(f"lfo{n}.sync", True))
    con("midi.gate", f"lfo{n}.trig", "gate", eq(f"lfo{n}.retrig", True), note="key retrigger (MIDI)")
con("adsr1.out", "att1.in", "cv", broken_by="jack.in_att1")
con("lfo1.bi", "att2.in", "cv", broken_by="jack.in_att2")
con("lfo1.bi", "cvmix.in1", "cv", broken_by="jack.in_cvmix1")
con("lfo2.bi", "cvmix.in2", "cv", broken_by="jack.in_cvmix2")
con("osc1.sub", "sum.a", "audio", broken_by="jack.in_sum_a", note="unpatched SUM outputs a mix of the two sub-oscillators")
con("osc2.sub", "sum.b", "audio", broken_by="jack.in_sum_b")
for dest, nodes in (("osc1", ["osc1.pitch_cv"]), ("osc2", ["osc2.pitch_cv"]), ("osc12", ["osc1.pitch_cv", "osc2.pitch_cv"]), ("vcf1", ["vcf1.cutoff_cv"]), ("vcf2", ["vcf2.cutoff_cv"]), ("vcf12", ["vcf1.cutoff_cv", "vcf2.cutoff_cv"])):
    for nd in nodes:
        con("asgin.out", nd, "cv", eq("asgin.dest", dest), amount="asgin.depth")
con("porta.out1", "asgout.in1", "cv")
con("porta.out2", "asgout.in2", "cv")
con("midi.velocity", "asgout.vel", "cv")
con("midi.modwheel", "asgout.mw", "cv")
con("midi.aftertouch", "asgout.at", "cv")
D["connections"] = C

D["indicators"] = [
    {"id": "octave_leds", "module": "osc1", "label": "OCTAVE 8/16/32 LEDs (x2)", "kind": "led", "function": "Range per VCO; all off = free; chase during power-up calibration."},
    {"id": "wave_leds", "module": "osc1", "label": "wave LEDs (tone mod, pulse, saw, triangle, sine)", "kind": "led", "function": "Selected shape per VCO (red VCO 1, white VCO 2); brighter LED = dominant wave when blended."},
    {"id": "button_leds", "module": "lfo1", "label": "button LEDs", "kind": "led", "function": "Red = first of a pair (VCO 1, VCF 1, LFO/ASR 1), white = second; both = both. Flash in second-panel mode."},
    {"id": "wf_mode_leds", "module": "wf", "label": "wavefolder mode LEDs AM, 1/2, 1, BP", "kind": "led", "function": "Wavefolder mode."},
    {"id": "vcf_mode_leds", "module": "vcf1", "label": "filter mode LEDs LP/BP/HP (x2)", "kind": "led", "function": "Filter modes; also show note priority in second panel."},
    {"id": "lfo_wave_leds", "module": "lfo1", "label": "LFO wave LEDs (x2 columns)", "kind": "led", "function": "LFO shapes; also show second-panel selections (e.g. VCF second modulation source)."},
    {"id": "midi_leds", "module": "midi", "label": "MIDI IN LEDs (2)", "kind": "led", "function": "Light when notes arrive on the selected channel (presumably one per VCO)."},
]
D["behaviours"] = [
    {"id": "b01", "name": "Second panel", "applies_to": ["osc1", "osc2", "vcf1", "vcf2", "lfo1", "lfo2", "midi", "asgin", "asgout"], "rule": "Hold a button 2 s until it flashes, then use other buttons or the LFO encoder to set hidden options; press again to exit. Can be disabled so only SynthTribe changes them."},
    {"id": "b02", "name": "Shared controls", "applies_to": ["lfo1", "lfo2", "asr1", "asr2"], "rule": "SHIFT (red/white) chooses which LFO the encoder, 1 SHOT, SYNC and RETRIG edit, and which ASR the six ASR buttons edit."},
    {"id": "b03", "name": "Paraphony", "applies_to": ["midi", "osc1", "osc2"], "rule": "With PARA on, two notes go one to each VCO through shared filters, VCAs and envelopes; the note priority and an optional key split decide which VCO gets which note."},
    {"id": "b04", "name": "Normalled patchbay", "applies_to": ["wf", "vcf1", "vcf2", "vca1", "vca2", "att1", "att2", "cvmix", "sum"], "rule": "In jacks marked as overriding an internal feed break it when patched; taking an Out jack never breaks internal routing."},
    {"id": "b05", "name": "VCA 2", "applies_to": ["vca2"], "rule": "VCA 2 (fed by VCF 2) only appears on its Out jack; only VCA 1 reaches the main and phones outputs unless patched via OUT (IN)."},
    {"id": "b06", "name": "Wavefolder bypass with external input", "applies_to": ["wf"], "rule": "If an external signal is patched to WF IN, BP mode lets the internal oscillator mix through to the VCFs instead."},
    {"id": "b07", "name": "ASR combinations", "applies_to": ["asr1", "asr2"], "rule": "LOOP, BOUNCE, SUST, INV, REV and RETRIG combine freely; LOOP does nothing with SUST on."},
    {"id": "b08", "name": "MIDI-only functions", "applies_to": ["porta", "adsr1", "lfo1"], "rule": "Portamento (legato only), ADSR retrigger and LFO key retrigger work only under MIDI control."},
    {"id": "b09", "name": "Calibration", "applies_to": ["osc1", "osc2"], "rule": "Auto-calibrates at every power-up (octave LEDs chase); manual recalibration with OSC PARA + ASR RETRIG held."},
]
D["example_patches"] = [
    {"id": "init_mono", "name": "Default mono voice", "source": "manual", "settings": {"osc.para": False, "wf.mode": "bypass", "vcf1.mode": "lowpass", "vcf2.mode": "lowpass", "fltmix.mix": 0, "vca1.bias": 0},
     "description": "Factory-normalled path with no cables: two VCOs to both filters, ADSR 2 on the VCAs. Values illustrative.", "confidence": "inferred"},
    {"id": "sync_sweep", "name": "Envelope-swept sync", "source": "manual", "settings": {"osc.sync": True, "osc2.tune": 7, "asr1.attack": 2, "asr1.release": 5},
     "description": "Manual suggestion: mix an external keyboard CV (e.g. Behringer Swing) with an ASR in CV MIX and feed VCO 2 with sync on. Patch: keyboard CV -> CV MIX1, ASR1 out -> CV MIX2, CV MIX out -> OSC2 in.", "confidence": "inferred"},
    {"id": "fold", "name": "Wavefolded lead", "source": "manual", "settings": {"wf.mode": "full", "wf.folds": 6, "wf.sym": 2}, "description": "Full-intensity folding with offset symmetry for added harmonics.", "confidence": "inferred"},
]
D["midi"] = {
    "receives": [{"message": "note_on"}, {"message": "note_off"}, {"message": "velocity"}, {"message": "control_change", "note": "CC1/CC33 mod wheel (14-bit), CC64 sustain"},
                 {"message": "channel_pressure"}, {"message": "clock"}, {"message": "sysex", "note": "full settings set; header F0 00 20 32 00 01 25 00 74 10 <SSPKT> <value> F7"}],
    "transmits": [{"message": "thru", "note": "MIDI THRU mirrors input; poly chain passes unplayed notes"}],
    "cc_map": {"1": "mod wheel MSB (VCF second modulation, Assign Out)", "33": "mod wheel LSB", "64": "sustain pedal"},
    "channel_note": "Channel 1-16 from rear DIP switches or a software setting (SynthTribe/SysEx 0x10, 0x11).",
    "note": "Pitch bend is not mentioned in the Proton manual, Behringer's spec list or the SysEx table (which has no bend range entry). The Neutron receives pitch bend with a 0-24 semitone range (default 2) set by SysEx; Proton support is unconfirmed.",
    "sysex_family_note": "Proton uses the newer Behringer header F0 00 20 32 00 01 25 ...; the Neutron uses F0 00 20 32 28 <device id> ... with different sub-command numbers.",
}
D["specifications"] = {
    "vco_range_hz": [0.7, 50000], "vco_tune": "+/-13 semitones", "pulse_width": "10-90%", "vcf": "2 x 12 dB/oct LP/BP/HP, 10 Hz-15 kHz", "lfo_hz": [0.01, 200],
    "adsr": "A 0.3 ms-7 s (42 s), D 2.4 ms-20 s (116 s), R 1.5 ms-24 s (120 s); slow-mode maxima in brackets", "asr": "A 0-8 s, R 0-31 s", "cv_range_v": [-5, 5],
    "patch_points": "64 (40 in, 24 out), 3.5 mm", "controls": 68, "outputs": "6.35 mm TS line, 6.35 mm TRS phones", "midi": "5-pin DIN in (front), thru (rear), USB-B",
    "power": "12 V DC 1000 mA adaptor; Eurorack draw 800 mA +12 V", "eurorack_hp": 80, "dimensions_mm": {"width": 424, "height": 94, "depth": 136}, "weight_kg": 2.0,
    "dimensions_source": "Thomann (cased unit)", "firmware_described": "unknown; current firmware 1.0.3 (June 2025)", "app": "SynthTribe v3.2.4 (per Behringer product page)", "operating_temp_c": "5-45 (Behringer product page and safety section; Getting Started says 5-40)", "eurorack": "removable from case; rack mount with Model D rack ears",
}
D["omitted_from_source"] = ["safety, legal, FCC and disposal text", "glossary", "Quick Start Guide (Eurorack removal procedure; not included)"]
D["not_in_source"] = ["Eurorack module depth (not found online)", "pitch bend handling (not found online; not in Behringer's spec list)", "OSC MIX and ENV DEPTH polarity (not found online)",
                      "whether patched OSC CV sums with or replaces MIDI pitch (not found online)", "whether VCF IN also replaces noise and external input (not found online)",
                      "which firmware the manual describes (not stated; latest is 1.0.3)", "how the filters are set 'in series' (feature list and press claim series or parallel; no series control or routing is described)"]
D["source_inconsistencies"] = [
    "VCF FREQ input: 'can be externally controlled by a voltage... via the In patchbay' and also 'modulated by a voltage... which will replace LFO 1 as the modulation source'; there is one FREQ jack per filter, and for VCF 2 the default source is LFO 2.",
    "Calibration: 'no manual calibration function', but the extra panel table lists OSC PARA + ASR RETRIG held 2 s to recalibrate.",
    "Poly chain: text says hold OSC SYNC 2 s to toggle; the extra panel table says OSC SYNC (second panel) then PARA.",
    "LFO 2 key tracking base note is entered with 'MIDI Note' then 'LFO 1 Shot' (same as LFO 1).",
    "F/S: panel LEDs show either, neither or both ADSRs slow; the SysEx entry 0x63 is a single 0-1 value.",
    "Sub-oscillator waveform is set per oscillator on the panel, but SysEx has one 'Sub Osc shape' entry (0x49); SysEx lists 'pulse' where the text says 'square'.",
    "Oscillator portamento SysEx: '0 = 12 semitone glide; 18 = greater than 12 semitone glide; 0C = no glide', default 0C; values and labels conflict.",
    "Paraphonic priority: text says BPF = 'Osc 1 first note, Osc 2 second'; the table says priority decides the first note and 'reaction to a third note'.",
    "Range LEDs: text says the range buttons step 'from 8' down to 32''; SysEx default range is 2 (32') while free mode is 3.",
    "Operating temperature: 5-45 C in the safety section, 5-40 C in Getting Started.",
    "LFO 2 second panel: 'press the LFO retrig button for two seconds, then para. Press return again to exit'; there is no RETURN button.",
    "Filter Mix 'is fed to 1VCAs' (typo for VCA 1); 'Attentuverters', 'Proiton', 'sthe econd panel' typos.",
    "Feature list mentions 'tone mod, pulse, sawtooth, triangle, and sine' but the sub-oscillator and LFO lists differ (no ramp on sub, LFO adds ramp, no tone mod).",
    "ASR 'Decay' flags (SysEx 0x6D, 0x74) appear only in the SysEx table.",
    "Feature list and press say the VCFs 'can be configured in parallel or series'; the manual describes no series switch (series needs a patch cable, e.g. VCF 1 out to VCF 2 IN).",
    "Feature list claims 'MIDI clock sync, key sync, phase and depth controls' for the LFOs; no phase control is described.",
]
D["modelling_gaps"] = [
    {"topic": "Patched oscillator CV", "detail": "OSC1/OSC2 jacks are modelled as separate oscillator inputs with no internal normal; whether they add to or replace MIDI pitch is not stated."},
    {"topic": "Link", "detail": "LINK is modelled from LFO 1; in reality VCF 2 follows whatever is driving VCF 1's modulation input."},
    {"topic": "Shared buttons", "detail": "Shared LFO and ASR buttons are modelled as separate per-unit parameters with a SHIFT note."},
    {"topic": "SysEx-only settings", "detail": "Settings with no panel access have access 'app' and 'midi' (SysEx) only."},
    {"topic": "Neutron alignment", "detail": "Ids follow the Proton's doubled sections (osc1/osc2, vcf1/vcf2, vca1/vca2, adsr1/adsr2, lfo1/lfo2). Neutron equivalents: mixer.osc_mix -> oscmix.mix, filter.* -> vcf1/vcf2, env1 -> adsr2 (VCA role), env2 -> adsr1 (filter role), lfo -> lfo1, vca -> vca1. Gaps where the Proton manual is silent are filled from the Neutron by analogy and marked inferred."},
    {"topic": "Noise routing", "detail": "Noise is modelled entering both VCFs directly, as the Proton manual says. On the Neutron noise goes through the oscillator mixer before the VCF input, so it is cut by patching VCF IN; whether the Proton's VCF IN also cuts noise is unknown."},
    {"topic": "Envelope gates", "detail": "MIDI gate normalled to all four envelope gate jacks (inferred)."},
]
order = ["schema_version", "device", "architecture", "modules", "parameters", "ports", "connections", "indicators", "behaviours", "example_patches", "midi", "specifications",
         "omitted_from_source", "not_in_source", "source_inconsistencies", "modelling_gaps"]
path = "/mnt/user-data/outputs/behringer-proton_synth.json"
with open(path, "w", encoding="utf-8") as fh:
    json.dump({k: D[k] for k in order}, fh, indent=2, ensure_ascii=False)
    fh.write("\n")
print("written", path, len(M), "modules", len(P), "parameters", len(J), "ports", len(C), "connections")
