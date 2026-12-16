#!/usr/bin/env python3
"""Assemble the Moog Labyrinth device file (schema 0.13.0).

Parallel generative analogue synthesizer (2024), 60HP Eurorack format in a wooden case.
A sine VCO and a wide-range triangle MOD VCO (thru-zero FM, ring modulation, sync), a
variable-tone noise generator, and a saturating four-channel mixer feed two parallel paths:
a diode-transistor voltage-controlled wavefolder (FOLD, BIAS) and a 2-pole state-variable
filter morphing LP to BP. Each path has its own VCA on EG2; ORDER sets parallel or series
(VCW>VCF, VCF>VCW) and BLEND crossfades. Two decay-only envelopes; EG TRIG MIX blends the
two sequencers' triggers with velocity. Two 8-bit generative sequencers (chainable to 16)
store random voltages per bit, mutated by CORRUPT, scaled by CV RANGE and quantised to one
of 16 modes; one BUFFER memory. Utility mixer, 32-point patchbay (20 in, 12 out), 3.5 mm
MIDI in (clock, notes, transport).

Source: Moog Labyrinth Owner's Manual (62 pages, 2024): walkthrough, every control with
ranges, button combos, quantisation table, patchbay levels and normals, global settings,
MIDI, twelve preset patch sheets (cables read from the drawings), signal flow, specs.
Knob positions are clock positions; 7:00 = 0 to 5:00 = 10, bipolar -5..+5.
"""
import json

S10 = {"min": 0, "max": 10, "note": "7:00 = 0, 12:00 = 5, 5:00 = 10"}
BI = {"min": -5, "max": 5, "note": "bipolar; centre = no effect"}
D = {"schema_version": "0.13.0"}
M, P, J, C = [], [], [], []


def mod(id, type, name, section, desc, inputs, outputs, props=None):
    m = {"id": id, "type": type, "name": name, "panel_section": section, "description": desc}
    if props:
        m["properties"] = props
    m.update({"inputs": inputs, "outputs": outputs})
    M.append(m)


def par(id, module, label, kind, fn, control="knob", **kw):
    p = {"id": id, "module": module, "label": label, "kind": kind}
    for k in ("panel_scale", "physical", "range", "values", "default", "memory"):
        if k in kw:
            p[k] = kw.pop(k)
    p["access"] = kw.pop("access", None) or [{"type": "panel", "control": control}]
    p["function"] = fn
    for k in ("confidence", "note"):
        if k in kw:
            p[k] = kw.pop(k)
    assert not kw, kw
    P.append(p)


def knob(id, module, label, fn, scale=S10, **kw):
    par(id, module, label, "continuous", fn, panel_scale=scale, **kw)


def btn(id, module, label, fn, **kw):
    par(id, module, label, "boolean", fn, control="push_button", **kw)


def jack(id, label, d, sig, node, fn, row, **kw):
    j = {"id": id, "label": label, "location": "patch_in" if d == "in" else "patch_out", "direction": d, "signal": sig, "connector": "3.5 mm jack", "node": node, "function": fn,
         "manual_ref": f"patchbay row {row}"}
    j.update(kw)
    J.append(j)


def con(frm, to, sig="audio", when=None, **kw):
    c = {"id": f"c{len(C) + 1:02d}", "from": frm, "to": to, "signal": sig, "kind": "switched" if when else "fixed"}
    if when:
        c["enabled_when"] = when
    c.update(kw)
    C.append(c)


def norm(frm, to, jid, sig="cv", when=None, **kw):
    con(frm, to, sig, when, kind="normalled", broken_by=jid, **kw)


def eq(p, v):
    return {"param": p, "equals": v}


def anyof(p, *vs):
    return {"any": [eq(p, v) for v in vs]}


QMODES = [("1_unquantized", "1 (SEQ1 bit 1): Unquantized"), ("2_chromatic", "2: Chromatic"), ("3_major", "3: Major"), ("4_pentatonic", "4: Pentatonic"),
          ("5_melodic_minor", "5: Melodic Minor"), ("6_harmonic_minor", "6: Harmonic Minor"), ("7_diminished_6th", "7: Diminished 6th"), ("8_whole_tone", "8: Whole Tone"),
          ("9_hirajoshi", "9 (SEQ2 bit 1): Hirajoshi Pentatonic"), ("10_7sus4", "10: 7 Sus 4 (1 4 5 b7)"), ("11_maj7", "11: Major 7th (1 3 5 7)"), ("12_maj13", "12: Major 13th (1 3 5 6 7 9)"),
          ("13_min7", "13: Minor 7th (1 b3 5 b7)"), ("14_min11", "14: Minor 11th (1 b3 4 5 b7 9)"), ("15_hang_drum", "15: Hang Drum tuning"), ("16_quads", "16: Quads tuning (minor 3rds)")]

# ======================================================================== device
D["device"] = {
    "id": "moog-labyrinth", "manufacturer": "Moog Music", "model": "Labyrinth",
    "category": "semi-modular parallel generative analogue synthesizer, desktop or 60HP Eurorack, with wavefolder, state-variable filter and dual generative sequencer",
    "based_on": "Original Moog design; manual dated 2024 (copyright 2023). Part of the 60HP family with the Mother-32, DFAM and Subharmonicon; the first Moog with a voltage-controlled wavefolder.",
    "sources": [{"id": "manual", "title": "Moog Labyrinth Owner's Manual (2024)", "kind": "user_manual", "file": "Labyrinth_Manual_1.pdf", "pages": 62,
                 "note": "Overview, guided exploration, every control with ranges, sequencer button combos, 16 quantisation modes, patchbay levels and normals, global settings, MIDI behaviour, "
                         "twelve preset patch sheets (cables legible, knobs drawn), signal flow diagram and specifications."},
                {"id": "sos", "title": "Sound On Sound, Moog Labyrinth review", "kind": "other", "url": "https://www.soundonsound.com/reviews/moog-labyrinth",
                 "note": "MOD VCO reaches down to a few seconds per cycle; slow MOD VCO in the mix shifts VCW BIAS; CV RANGE spans 1 to 10 octaves."},
                {"id": "musicradar", "title": "MusicRadar, Moog Labyrinth review", "kind": "other", "url": "https://www.musicradar.com/reviews/moog-labyrinth-review",
                 "note": "MOD VCO from 1.3 kHz down to slow LFO speeds; sequencer ±5 V equals 10 octaves."},
                {"id": "moog_forum", "title": "Moog forum, 'Labyrinth clock architecture limitation: SEQ2 cannot clock SEQ1'", "kind": "other",
                 "url": "https://forum.moogmusic.com/t/moog-labyrinth-clock-architecture-limitation-seq2-cannot-clock-seq1/35634",
                 "note": "User test: patching CLOCK 1 stalls the internal clock and the CLOCK output, so SEQ2 TRIG into CLOCK 1 with CLOCK into CLOCK 2 freezes both sequencers."},
                {"id": "gearspace", "title": "Gearspace, 'Moog Labyrinth' thread", "kind": "other", "url": "https://gearspace.com/board/electronic-music-instruments-and-electronic-music-production/1428740-moog-labyrinth-3.html",
                 "note": "12 dB resonant LP-BP filter; no patch point for the thru-zero FM amount; one poster gives the VCO as 20 Hz-20 kHz."},
                {"id": "equipboard", "title": "Equipboard, Moog Labyrinth summary of reviews", "kind": "other", "url": "https://equipboard.com/items/moog-labyrinth",
                 "note": "No dedicated LFO; no CV over CORRUPT or MOD VCO FM AMT."}],
}
D["architecture"] = {
    "synthesis": "subtractive", "synthesis_note": "Parallel additive (wavefolder) and subtractive (filter) paths from one mixer, crossfaded by BLEND; generative random-voltage sequencing.",
    "signal_path": "analogue", "signal_path_note": "Analogue voice; the sequencers are digital (random number generators).", "voices": 1,
    "polyphony_mode": "monophonic; duophonic by patching the oscillators to separate paths", "poly_chain_max_units": None, "patch_memory": False,
    "patch_memory_note": "No presets. One BUFFER stores the sequencer state (bits and voltages, quantise mode, write-head offsets, lengths, chain mode).",
    "semi_modular": True,
    "panel_counts": {"knobs": 32, "switches": 1, "buttons": 12, "bit_leds": 16, "patch_points": 32, "patch_inputs": 20, "patch_outputs": 12},
    "summary": ("Sine VCO (about 20 Hz to 5 kHz) and triangle MOD VCO (sub-audio to about 1.3 kHz) with thru-zero FM, ring modulation and EG1/sequencer pitch modulation. VCO, "
                "ring, MOD VCO and noise (with tone) are mixed with saturation above 12:00. The mix splits to the wavefolder (FOLD, BIAS) and the LP-to-BP state-variable filter, "
                "each with a VCA on EG2; ORDER makes them parallel or series and BLEND crossfades. SEQ1 and SEQ2 store random ±5 V values in their on bits; CORRUPT mutates "
                "voltages and then bits; CV RANGE and the quantiser shape the result; SEQ1 drives the VCO and FOLD, SEQ2 the MOD VCO and CUTOFF; EG TRIG MIX accents their triggers."),
}

# ======================================================================== modules
mod("clock", "gate_logic", "Internal clock", "TEMPO", "Clock set by TEMPO; switches automatically to MIDI clock (divided by MIDI Clock Div) and back after 5 s without MIDI.", ["clock.midi_in"], ["clock.out"])
mod("clkbus", "mult", "Clock normals", "patchbay CLOCK 1 / CLOCK 2", "The clock (or a CLOCK 1 patch) drives SEQ1 and, unless CLOCK 2 is patched, SEQ2.", ["clkbus.in"], ["clkbus.to_seq1", "clkbus.to_seq2"])
mod("transport", "gate_logic", "Transport", "SEQUENCER TRANSPORT", "RUN/STOP, RESET, ADVANCE and the RESET input for both sequencers; MIDI Start/Stop/Continue override.", ["transport.reset_in", "transport.midi"], ["transport.reset"])
for s, dest in ((1, "VCO pitch and VCW FOLD"), (2, "MOD VCO pitch and VCF CUTOFF")):
    mod(f"seq{s}", "sequencer", f"SEQ{s}", f"SEQ{s}",
        f"Eight bits, on or off; each bit flipped on stores a random voltage from -5 V to +5 V. Play head (green) outputs a trigger on on-bits and the stored voltage, scaled by CV RANGE and "
        f"quantised; the write head (normally at the play head) is where BIT FLIP and CORRUPT act. LENGTH 1-8, BIT SHIFT rotates; chainable to 16 steps. Hard-wired to {dest}.",
        [f"seq{s}.clock", f"seq{s}.bit_flip", f"seq{s}.reset", f"seq{s}.transpose"], [f"seq{s}.cv", f"seq{s}.trig"],
        {"bits": 8, "random_range_v": [-5, 5], "corrupt": "CCW to 12:00: voltage change probability 0 to about 25 %; 12:00 to CW: about 25 to 50 %, plus bit-flip probability 0 to about 50 %"})
mod("trigmix", "gate_logic", "EG TRIG MIX", "ENVELOPES [EG TRIG MIX]", "Blends SEQ1 and SEQ2 triggers into the envelopes with velocity: CCW only SEQ1 at 100 %, CW only SEQ2, 12:00 equal; in between, the far side at reduced velocity. TRIGGER input and button add.",
    ["trigmix.seq1", "trigmix.seq2", "trigmix.ext"], ["trigmix.out"])
for e, use in (("eg1", "pitch, FOLD and CUTOFF modulation"), ("eg2", "both VCAs")):
    mod(e, "envelope", e.upper(), "ENVELOPES", f"Decay-only, no attack, about 10 ms to over 5 s; for {use}. Output 0 to +8 V.", [f"{e}.trig"], [f"{e}.out"],
        {"stages": ["decay"], "decay_s": [0.01, 5], "output_v": [0, 8]})
mod("vco", "oscillator", "VCO (sine)", "OSCILLATORS", "Sine VCO, about 20 Hz to 5 kHz; thru-zero FM from the MOD VCO keeps its tonal centre.", ["vco.pitch_cv", "vco.fm_in"], ["vco.out"],
    {"waveform": "sine", "range_hz": [20, 5000], "fm": "thru-zero"})
mod("mvco", "oscillator", "MOD VCO (triangle)", "OSCILLATORS", "Triangle VCO from sub-audio (LFO) to about 1.3 kHz; sync input resets it while high.", ["mvco.pitch_cv", "mvco.sync"], ["mvco.out"],
    {"waveform": "triangle", "range_hz": "sub-audio to about 1,300"})
mod("ring", "ring_modulator", "Ring modulator", "MIXER [RING MOD LVL]", "VCO x MOD VCO; to the mixer (does not overdrive) and normalled to U MIX 1.", ["ring.a", "ring.b"], ["ring.out"])
mod("noise", "noise", "Noise generator", "MIXER [NOISE]", "Noise with TONE from low (CCW) to high (CW) emphasis.", [], ["noise.out"])
mod("mixer", "mixer", "Mixer", "MIXER", "VCO, ring, MOD VCO and noise; every channel except ring saturates above 12:00.", ["mixer.vco", "mixer.ring", "mixer.mvco", "mixer.noise"], ["mixer.out"])
mod("vcw", "effects", "VCW (wavefolder)", "WAVEFOLDER", "Diode-transistor hybrid voltage-controlled wavefolder with smoothed breakpoints; FOLD from clean to maximum, BIAS shifts symmetry for even/odd harmonics.",
    ["vcw.in", "vcw.fold_cv"], ["vcw.out"], {"kind": "wavefolder", "circuit": "diode-transistor hybrid"})
mod("foldatt", "attenuator", "FOLD CV attenuverter", "WAVEFOLDER [EG1/CV AMT]", "Scales EG1, or the FOLD input that replaces it, into VCW FOLD.", ["foldatt.in"], ["foldatt.out"])
mod("vcf", "filter", "VCF (state-variable)", "FILTER", "2-pole state-variable filter, about 20 Hz to 20 kHz, morphing LP to BP; resonance to near self-oscillation without bass loss.", ["vcf.in", "vcf.cutoff_cv"], ["vcf.out"],
    {"modes": "LP to BP crossfade", "slope_db_per_octave": 12, "cutoff_hz": [20, 20000], "self_oscillates": "near"})
mod("cutatt", "attenuator", "CUTOFF CV attenuverter", "FILTER [EG1/CV AMT]", "Scales EG1, or the CUTOFF input that replaces it, into VCF CUTOFF.", ["cutatt.in"], ["cutatt.out"])
mod("vcw_vca", "vca", "VCW VCA", "BLEND/AMPLIFIERS", "Amplifier for the wavefolder path, normalled to EG2.", ["vcw_vca.in", "vcw_vca.cv"], ["vcw_vca.out"])
mod("vcf_vca", "vca", "VCF VCA", "BLEND/AMPLIFIERS", "Amplifier for the filter path, normalled to EG2.", ["vcf_vca.in", "vcf_vca.cv"], ["vcf_vca.out"])
mod("blend", "mixer", "BLEND", "BLEND/AMPLIFIERS", "Voltage-controlled crossfader: VCW path (CCW) to VCF path (CW).", ["blend.vcw", "blend.vcf", "blend.cv"], ["blend.out"])
mod("umix", "mixer", "U MIX", "BLEND/AMPLIFIERS [U MIX 1 LVL]", "Utility mixer, DC coupled: U MIX 1 (normalled to ring) at U MIX 1 LVL plus U MIX 2 at unity.", ["umix.in1", "umix.in2"], ["umix.out"])
mod("midi", "midi_to_cv", "MIDI input", "patchbay MIDI", "3.5 mm TRS (Type A) MIDI: clock, Note On (transposes quantised sequences; triggers when stopped) and Start/Stop/Continue/Song Position 0.",
    ["midi.in"], ["midi.clock", "midi.note", "midi.gate", "midi.transport"])
mod("out", "output", "Output", "VOLUME / rear", "VOLUME to the 1/4 inch rear output (TS line or TRS headphones, mono) and the VCA patch output (10 Vpp).", ["out.in"], ["out.main", "out.modular"])
D["modules"] = M

# ======================================================================== parameters
knob("vco.freq", "vco", "VCO FREQUENCY", "Sine VCO pitch, about 20 Hz to 5 kHz.", physical={"min": 20, "max": 5000, "unit": "Hz"})
knob("vco.eg1_amt", "vco", "VCO EG1 AMT", "Bipolar EG1 depth on VCO pitch.", scale=BI)
knob("vco.seq1_amt", "vco", "VCO SEQ1 AMT", "SEQ1 depth on VCO pitch; fully up (QTZ) follows the quantised sequence.")
knob("mvco.freq", "mvco", "MOD VCO FREQUENCY", "MOD VCO pitch, from a few seconds per cycle to about 1.3 kHz.", physical={"min": 0.2, "max": 1300, "unit": "Hz",
     "note": "lower limit approximate: 'a few seconds of LFO' (Sound On Sound); the manual says only 'low frequencies'"})
knob("mvco.eg1_amt", "mvco", "MOD VCO EG1 AMT", "Bipolar EG1 depth on MOD VCO pitch (around 1:00 for kicks).", scale=BI)
knob("mvco.seq2_amt", "mvco", "MOD VCO SEQ2 AMT", "SEQ2 depth on MOD VCO pitch; QTZ at full.")
knob("vco.fm_amt", "vco", "MOD VCO FM AMT", "Thru-zero FM depth of the VCO by the MOD VCO, from vibrato to audio-rate FM.")
knob("mix.vco", "mixer", "VCO LVL", "VCO level; overdrives above 12:00.")
knob("mix.ring", "mixer", "RING MOD LVL", "Ring modulator level; does not overdrive.")
knob("mix.mvco", "mixer", "MOD VCO LVL", "MOD VCO level; overdrives above 12:00 (slow MOD VCO also shifts the folder's bias).")
knob("mix.noise", "mixer", "NOISE LVL", "Noise level; overdrives above 12:00.")
knob("noise.tone", "noise", "NOISE TONE", "Noise colour, low (CCW) to high (CW).")
knob("vcw.fold", "vcw", "VCW FOLD", "Fold depth, clean (CCW) to maximum (CW).")
knob("vcw.eg1_amt", "foldatt", "VCW EG1/CV AMT", "Bipolar EG1 depth on FOLD, or attenuverter for the FOLD input.", scale=BI)
knob("vcw.seq1_amt", "vcw", "VCW SEQ1 AMT", "SEQ1 (after CV RANGE and quantiser) depth on FOLD.")
knob("vcw.bias", "vcw", "VCW BIAS", "DC offset in the folder, negative to positive; asymmetric folding.", scale=BI)
knob("vcf.cutoff", "vcf", "VCF CUTOFF", "Cutoff, about 20 Hz to 20 kHz.", physical={"min": 20, "max": 20000, "unit": "Hz"})
knob("vcf.eg1_amt", "cutatt", "VCF EG1/CV AMT", "Bipolar EG1 depth on CUTOFF, or attenuverter for the CUTOFF input.", scale=BI)
knob("vcf.seq2_amt", "vcf", "VCF SEQ2 AMT", "SEQ2 (after CV RANGE and quantiser) depth on CUTOFF.")
knob("vcf.resonance", "vcf", "RESONANCE", "No resonance to near self-oscillation; low end kept in LP.")
knob("vcf.mode", "vcf", "FILTER MODE", "LP (CCW) to BP (CW), mixed in between.")
knob("blend.amount", "blend", "BLEND", "Crossfade VCW path (CCW) to VCF path (CW); sums with the BLEND input.")
knob("out.volume", "out", "VOLUME", "Level of the 1/4 inch and VCA outputs.")
knob("umix.lvl1", "umix", "U MIX 1 LVL", "Level of U MIX 1 (ring by default) into U MIX 1+2.")
knob("trigmix.amount", "trigmix", "EG TRIG MIX", "SEQ1 triggers only (CCW) to SEQ2 only (CW), equal at 12:00; sets each stream's velocity.")
knob("eg1.decay", "eg1", "EG1 DECAY", "EG1 decay, about 10 ms to over 5 s.", physical={"min": 0.01, "max": 5, "unit": "s", "note": "maximum 'greater than five seconds'"})
knob("eg2.decay", "eg2", "EG2 (VCA) DECAY", "EG2 decay, about 10 ms to over 5 s.", physical={"min": 0.01, "max": 5, "unit": "s", "note": "maximum 'greater than five seconds'"})
knob("clock.tempo", "clock", "TEMPO", "Internal clock rate for both sequencers.", note="Range not stated.")
for s in (1, 2):
    knob(f"seq{s}.corrupt", f"seq{s}", f"CORRUPT {s}", "Mutation: CCW none; to 12:00 voltages change (to about 25 %); above, voltages (to about 50 %) and bits (to about 50 %) flip.")
    knob(f"seq{s}.cv_range", f"seq{s}", f"SEQ{s} CV RANGE", "Attenuates the stored ±5 V values before the quantiser; CCW = root only, CW = full 10 octaves.")
par("vcw.order", "blend", "ORDER", "enum", "Routing of the two paths into BLEND.", control="toggle_switch",
    values=[{"value": "parallel", "meaning": "both from the mixer"}, {"value": "vcw_vcf", "label": "VCW>VCF", "meaning": "VCF input from the VCW"}, {"value": "vcf_vcw", "label": "VCF>VCW", "meaning": "VCW input from the VCF"}])
btn("trigmix.trigger", "trigmix", "TRIGGER", "Triggers EG1 and EG2.")
btn("transport.run", "transport", "RUN/STOP", "Starts/stops both sequencers without resetting.")
btn("transport.reset", "transport", "RESET", "Play heads to bit 1, keeping write-head offset.")
btn("transport.advance", "transport", "ADVANCE", "Moves play and write heads one bit (stopped only).")
btn("seq.buffer", "seq1", "BUFFER", "Short press: reload the saved state. Hold 1 s: save (LEDs flash green). Hold with RESET 1 s: clear the sequences.")
btn("seq.chain", "seq1", "CHAIN SEQ", "Chains SEQ1 and SEQ2 into one 16-step sequence; BIT SHIFT 1 rotates all bits, BIT SHIFT 2 offsets SEQ2's play head.")
for s in (1, 2):
    btn(f"seq{s}.bit_flip", f"seq{s}", f"BIT FLIP {s}", "Flips the bit at the write head; turning on stores a new random voltage. Held while running, flips every bit passed.")
    btn(f"seq{s}.bit_shift", f"seq{s}", f"BIT SHIFT {s}", "Rotates the sequence right by one bit within LENGTH.")
    par(f"seq{s}.length", f"seq{s}", f"LENGTH {s}", "integer", "Sequence length; each press subtracts one, wrapping from 1 to 8; LENGTH + RESET restores 8.", range={"min": 1, "max": 8}, memory="global",
        access=[{"type": "panel", "control": "push_button"}], note="Saved by BUFFER.")
par("seq.quantize", "seq1", "Quantize mode", "enum", "Quantiser for both sequencers' CV (16 modes).", memory="global", default="3_major", values=[{"value": v, "label": l} for v, l in QMODES],
    access=[{"type": "panel", "control": "push_button", "note": "BIT SHIFT 1 + BIT FLIP 1 (next) / BIT SHIFT 1 + LENGTH 1 (previous); red LED shows the mode"}], note="Saved by BUFFER; factory setting Major.")
par("midi.clock_div", "midi", "MIDI Clock Division", "integer", "Division of incoming MIDI clock (24 PPQN), 1-16.", range={"min": 1, "max": 16}, memory="global",
    access=[{"type": "panel", "control": "push_button", "note": "BIT SHIFT 2 + BIT FLIP 2 (+) / BIT SHIFT 2 + LENGTH 2 (-); yellow LEDs"}])
par("midi.channel", "midi", "MIDI Channel", "enum", "Receive channel or OMNI (default).", memory="global", default="omni", values=[{"value": "1..16"}, {"value": "omni"}],
    access=[{"type": "gesture", "gesture": "hold CHAIN SEQ at power-on; BIT SHIFT 1/2 to change, CHAIN SEQ to confirm", "when": "power_on"}])
par("sys.reset_mode", "transport", "RESET IN jack behaviour", "enum", "Red: +5 V resets to bit 1. Green: also recalls the BUFFER.", memory="global", default="reset", values=[{"value": "reset"}, {"value": "reset_recall"}],
    access=[{"type": "gesture", "gesture": "hold BUFFER + RESET at power-on; setting SEQ1 bit 1", "when": "power_on"}])
par("sys.cv_polarity", "seq1", "CV Out Polarity", "enum", "SEQ CV outputs bipolar ±5 V (default) or unipolar 0 to +5 V.", memory="global", default="bipolar", values=[{"value": "bipolar"}, {"value": "unipolar"}],
    access=[{"type": "gesture", "gesture": "hold BUFFER + RESET at power-on; setting SEQ1 bit 2", "when": "power_on"}])
D["parameters"] = P

# ======================================================================== ports
R = [("jack.vco_voct", "VCO 1V/OCT", "in", "cv", "vco.pitch_cv", "1 V/oct for the VCO, ±5 V, summed with FREQUENCY.", 1),
     ("jack.mvco_sync", "M VCO SYNC", "in", "gate", "mvco.sync", "Resets the MOD VCO while high, 0-5 V.", 1),
     ("jack.mvco_voct", "M VCO 1V/OCT", "in", "cv", "mvco.pitch_cv", "1 V/oct for the MOD VCO, ±5 V.", 1),
     ("jack.vca_out", "VCA", "out", "audio", "out.modular", "Synth output at Eurorack level, 10 Vpp.", 1),
     ("jack.blend", "BLEND", "in", "cv", "blend.cv", "Crossfader CV, ±5 V, summed with BLEND.", 2),
     ("jack.mvco_out", "M VCO", "out", "cv_or_audio", "mvco.out", "MOD VCO, ±5 V.", 2),
     ("jack.noise_out", "NOISE", "out", "audio", "noise.out", "Noise, ±5 V.", 2),
     ("jack.mixer_out", "MIXER", "out", "audio", "mixer.out", "Mixer output, ±5 V.", 2),
     ("jack.vcw_in", "VCW IN", "in", "audio", "vcw.in", "Audio into the wavefolder, ±5 V; replaces the ORDER routing.", 3),
     ("jack.fold", "FOLD", "in", "cv", "foldatt.in", "FOLD CV, ±5 V, through EG1/CV AMT; replaces EG1.", 3),
     ("jack.vcw_vca", "VCW VCA CV", "in", "cv", "vcw_vca.cv", "VCW VCA level, 0-8 V; replaces EG2.", 3),
     ("jack.eg1_out", "EG1", "out", "cv", "eg1.out", "EG1, 0-8 V.", 3),
     ("jack.vcf_in", "VCF IN", "in", "audio", "vcf.in", "Audio into the filter, ±5 V; replaces the ORDER routing.", 4),
     ("jack.cutoff", "CUTOFF", "in", "cv", "cutatt.in", "Cutoff CV, ±5 V, through EG1/CV AMT; replaces EG1.", 4),
     ("jack.vcf_vca", "VCF VCA CV", "in", "cv", "vcf_vca.cv", "VCF VCA level, 0-8 V; replaces EG2.", 4),
     ("jack.eg2_out", "EG2", "out", "cv", "eg2.out", "EG2, 0-8 V.", 4),
     ("jack.umix1", "U MIX 1 (RING)", "in", "cv_or_audio", "umix.in1", "Utility mixer channel 1, DC coupled, ±5 V; replaces the ring normal.", 5),
     ("jack.umix2", "U MIX 2", "in", "cv_or_audio", "umix.in2", "Utility mixer channel 2 at unity, DC coupled, ±5 V.", 5),
     ("jack.umix_out", "U MIX 1+2", "out", "cv_or_audio", "umix.out", "Utility mixer output, ±5 V.", 5),
     ("jack.eg2_trig", "EG2 TRIG", "in", "gate", "eg2.trig", "Rising edge triggers EG2 (0-10 V); separates EG2 from the trigger mix.", 5),
     ("jack.clock1", "CLOCK 1", "in", "clock", "clkbus.in", "SEQ1 clock (0-10 V); replaces the internal/MIDI clock; also normals to CLOCK 2.", 6),
     ("jack.bitflip1", "BIT FLIP 1", "in", "gate", "seq1.bit_flip", "Flips SEQ1's write-head bit when high (0-10 V).", 6),
     ("jack.seq1_cv", "SEQ1 CV", "out", "cv", "seq1.cv", "SEQ1 play-head voltage after CV RANGE and quantiser, ±5 V (or 0-5 V).", 6),
     ("jack.seq1_trig", "SEQ1 TRIG", "out", "gate", "seq1.trig", "Trigger on SEQ1 on-bits, 0-5 V.", 6),
     ("jack.clock2", "CLOCK 2", "in", "clock", "seq2.clock", "SEQ2 clock (0-10 V); normalled to CLOCK 1's signal.", 7),
     ("jack.bitflip2", "BIT FLIP 2", "in", "gate", "seq2.bit_flip", "Flips SEQ2's write-head bit when high.", 7),
     ("jack.seq2_cv", "SEQ2 CV", "out", "cv", "seq2.cv", "SEQ2 play-head voltage, ±5 V (or 0-5 V).", 7),
     ("jack.seq2_trig", "SEQ2 TRIG", "out", "gate", "seq2.trig", "Trigger on SEQ2 on-bits, 0-5 V.", 7),
     ("midi.in", "MIDI", "in", "midi", "midi.in", "3.5 mm MIDI Type A (tip pin 5, ring pin 4, sleeve pin 2).", 8),
     ("jack.trigger", "TRIGGER", "in", "gate", "trigmix.ext", "Triggers EG1 and EG2 (EG1 only if EG2 TRIG is patched), 0-10 V.", 8),
     ("jack.reset", "RESET", "in", "gate", "transport.reset_in", "Rising edge resets play heads (and optionally recalls the BUFFER), 0-10 V.", 8),
     ("jack.clock_out", "CLOCK", "out", "clock", "clock.out", "Internal clock, or MIDI clock when present, 0-5 V.", 8)]
for jid, lab, d, sig, node, fn, row in R:
    jack(jid, lab, d, sig, node, fn, row)
J.append({"id": "jack.audio_out", "label": "AUDIO OUT", "location": "rear", "direction": "out", "signal": "audio", "connector": "1/4 inch jack", "node": "out.main",
          "function": "TS instrument cable or TRS headphones (mono both ears); not for balanced line."})
J.append({"id": "power.dc", "label": "12VDC", "location": "rear", "direction": "in", "signal": "power", "connector": "DC barrel", "node": None,
          "function": "12 V DC 1,200 mA centre-positive; no power switch. Eurorack: 290 mA max from +12 V."})
D["ports"] = J

# ======================================================================== connections
con("midi.clock", "clock.midi_in", "clock", note="Any MIDI clock takes over until 5 s of silence; CLOCK 1/2 patches override it.")
con("midi.transport", "transport.midi", "midi")
norm("clock.out", "clkbus.in", "jack.clock1", "clock")
con("clkbus.to_seq1", "seq1.clock", "clock")
norm("clkbus.to_seq2", "seq2.clock", "jack.clock2", "clock")
con("transport.reset", "seq1.reset", "gate")
con("transport.reset", "seq2.reset", "gate")
con("midi.note", "seq1.transpose", "cv", {"param": "seq.quantize", "not_equals": "1_unquantized"}, note="Note On transposes the quantised root.")
con("midi.note", "seq2.transpose", "cv", {"param": "seq.quantize", "not_equals": "1_unquantized"})
con("midi.gate", "trigmix.ext", "gate", eq("transport.run", False), note="Note On triggers the envelopes while the sequencers are stopped.")
con("seq1.trig", "trigmix.seq1", "gate", amount="trigmix.amount")
con("seq2.trig", "trigmix.seq2", "gate", amount="trigmix.amount")
con("trigmix.out", "eg1.trig", "gate")
norm("trigmix.out", "eg2.trig", "jack.eg2_trig", "gate")
con("seq1.cv", "vco.pitch_cv", "cv", amount="vco.seq1_amt")
con("seq2.cv", "mvco.pitch_cv", "cv", amount="mvco.seq2_amt")
con("seq1.cv", "vcw.fold_cv", "cv", amount="vcw.seq1_amt")
con("seq2.cv", "vcf.cutoff_cv", "cv", amount="vcf.seq2_amt")
con("eg1.out", "vco.pitch_cv", "cv", amount="vco.eg1_amt")
con("eg1.out", "mvco.pitch_cv", "cv", amount="mvco.eg1_amt")
norm("eg1.out", "foldatt.in", "jack.fold")
con("foldatt.out", "vcw.fold_cv", "cv", amount="vcw.eg1_amt")
norm("eg1.out", "cutatt.in", "jack.cutoff")
con("cutatt.out", "vcf.cutoff_cv", "cv", amount="vcf.eg1_amt")
con("mvco.out", "vco.fm_in", "cv_or_audio", amount="vco.fm_amt", note="Thru-zero FM.")
con("vco.out", "ring.a")
con("mvco.out", "ring.b")
con("vco.out", "mixer.vco", amount="mix.vco")
con("ring.out", "mixer.ring", amount="mix.ring")
con("mvco.out", "mixer.mvco", amount="mix.mvco")
con("noise.out", "mixer.noise", amount="mix.noise")
norm("ring.out", "umix.in1", "jack.umix1", "cv_or_audio", amount="umix.lvl1")
norm("mixer.out", "vcw.in", "jack.vcw_in", "audio", anyof("vcw.order", "parallel", "vcw_vcf"))
norm("vcf.out", "vcw.in", "jack.vcw_in", "audio", eq("vcw.order", "vcf_vcw"), confidence="inferred", note="Taken before the VCF VCA, as the signal-flow diagram suggests.")
norm("mixer.out", "vcf.in", "jack.vcf_in", "audio", anyof("vcw.order", "parallel", "vcf_vcw"))
norm("vcw.out", "vcf.in", "jack.vcf_in", "audio", eq("vcw.order", "vcw_vcf"), confidence="inferred", note="Taken before the VCW VCA.")
con("vcw.out", "vcw_vca.in")
con("vcf.out", "vcf_vca.in")
norm("eg2.out", "vcw_vca.cv", "jack.vcw_vca")
norm("eg2.out", "vcf_vca.cv", "jack.vcf_vca")
con("vcw_vca.out", "blend.vcw")
con("vcf_vca.out", "blend.vcf")
con("blend.out", "out.in", amount="out.volume")
D["connections"] = C

# ======================================================================== indicators, behaviours
D["indicators"] = [
    {"id": "bit_leds", "module": "seq1", "label": "BIT LEDs (2 x 8)", "kind": "led", "led_colour": "multi",
     "function": "Green: play head (orange when on an on-bit being flipped). Red: bit on; flashing red: write head. Green bars: LENGTH; red among green: quantise mode; yellow: MIDI clock division; red/green at power-on: channel and globals."},
    {"id": "chain_led", "module": "seq1", "label": "CHAIN SEQ LED", "kind": "led", "function": "Lit when chained; flashes in setup modes."},
    {"id": "button_leds", "module": "transport", "label": "button LEDs", "kind": "led", "function": "RUN/STOP and other transport states."},
]
D["led_legend"] = {"rule": "The 16 bit LEDs carry all sequencer and settings feedback by colour.", "colours": [
    {"colour": "green", "meaning": "play head; length display; quantise/clock pages background; save confirmation (flashes)", "modules": ["seq1", "seq2"]},
    {"colour": "red", "meaning": "bit on; write head (flashing); selected quantise mode or division; default global value", "modules": ["seq1", "seq2"]},
    {"colour": "amber", "meaning": "play head on a bit just flipped (printed as orange); MIDI clock division page (printed as yellow)", "modules": ["seq1", "seq2", "midi"]}], "confidence": "stated"}
B = [
    ("Parallel voices", ["mixer", "vcw", "vcf", "vcw_vca", "vcf_vca", "blend", "out"], "The mixer feeds both the wavefolder and the filter; each has its own VCA on EG2; BLEND crossfades them into VOLUME and the outputs."),
    ("ORDER", ["vcw", "vcf", "blend"], "PARALLEL: both paths from the mixer. VCW>VCF: the filter processes the folded signal, so BLEND goes from folded to folded-and-filtered. VCF>VCW: the folder processes the filtered signal (bandpass then fold is a highlight)."),
    ("Mixer saturation", ["mixer"], "VCO, MOD VCO and noise channels overdrive above 12:00; ring does not. A slow MOD VCO in the mix acts like voltage control of VCW BIAS."),
    ("Oscillators", ["vco", "mvco"], "Sine VCO (about 20 Hz-5 kHz) and triangle MOD VCO (sub-audio to about 1.3 kHz; tune by ear, its knob sits elsewhere). Thru-zero FM keeps the VCO in tune; EG1 AMT around 1:00 on the MOD VCO gives a kick."),
    ("Wavefolder", ["vcw"], "Folds the signal back instead of clipping; best fed simple waves. FOLD sets depth (EG1/CV and SEQ1 add); BIAS makes folding asymmetric for even/odd emphasis."),
    ("Filter", ["vcf"], "2-pole state-variable, LP to BP, about 20 Hz-20 kHz; resonance near self-oscillation without thinning the bass."),
    ("Envelopes and accents", ["eg1", "eg2", "trigmix"], "Both are decay-only (about 10 ms to over 5 s). EG TRIG MIX blends SEQ1 and SEQ2 triggers with velocity for accents; patching EG2 TRIG separates EG2, after which TRIGGER fires EG1 only."),
    ("Generative sequencer", ["seq1", "seq2"], "Flipping a bit on stores a random -5 to +5 V value; on-bits output triggers and their voltage at the play head. CV RANGE scales towards the root (tune VCO with RANGE at zero); the quantiser maps to one of 16 modes."),
    ("CORRUPT", ["seq1", "seq2"], "CCW: the pattern loops. To 12:00: voltages change with up to about 25 % probability as the write head passes, keeping the rhythm. Above: up to about 50 % for voltages and for bit flips. Turn back to lock a pattern; BUFFER saves it."),
    ("Heads and chaining", ["seq1", "seq2"], "Play and write heads move together unless offset with BIT SHIFT + ADVANCE. CHAIN SEQ makes one 16-step sequence; the two play heads can be offset and clocked separately, giving two 16-step lines sharing bits."),
    ("BUFFER", ["seq1", "seq2"], "Hold 1 s to save both sequencers' bits and voltages, quantise mode, write-head offsets, lengths and chain mode; short press reloads; BUFFER + RESET 1 s clears."),
    ("Clocking", ["clock", "clkbus", "midi"], "TEMPO clocks both; MIDI clock takes over automatically (divided, 24 PPQN) until 5 s of silence; CLOCK 1 overrides and normals to CLOCK 2; RUN/STOP does not reset."),
    ("MIDI", ["midi", "seq1", "seq2"], "Note On transposes the quantised root of both sequences and, with the sequencers stopped, triggers the envelopes. Start resets and plays; Continue plays; Stop stops; only Song Position 0 is honoured. Use an unused channel to follow clock only."),
    ("Global settings", ["transport", "seq1"], "Hold BUFFER + RESET at power-on: RESET input can also recall the BUFFER; SEQ CV outputs can be unipolar. Hold CHAIN SEQ at power-on for the MIDI channel."),
    ("Not reproducible", ["seq1"], "Random generation means patterns and some sounds cannot be recreated exactly from unit to unit."),
    ("Eurorack", ["out"], "60HP, 18 mm deep, 290 mA from +12 V."),
    ("Clock 1 patching", ["clock", "clkbus"], "A user test on Moog's forum found that patching CLOCK 1 stalls the internal clock and the CLOCK output too, so SEQ1 cannot be clocked from SEQ2 while SEQ2 runs from the internal clock (SEQ1 TRIG into CLOCK 2 works)."),
    ("Not voltage-controllable", ["vco", "seq1", "seq2"], "MOD VCO FM AMT and CORRUPT have no CV inputs, and there is no dedicated LFO; the MOD VCO, envelopes and sequencers serve as modulators (Gearspace, Equipboard)."),
]
D["behaviours"] = [{"id": f"b{i + 1:02d}", "name": n, "applies_to": a, "rule": r} for i, (n, a, r) in enumerate(B)]

# ======================================================================== example patches (cables from patch sheets, pp.48-53)
EX = [
    ("lost", "Lost in the Labyrinth", 48, [["jack.seq1_trig", "jack.bitflip2"]], {"seq.quantize": "12_maj13"}, "Adjust MOD VCO FREQUENCY and LVL for metallic tones."),
    ("dry_brushes", "Dry Brushes", 49, [["jack.eg1_out", "jack.blend"], ["jack.mvco_out", "jack.vcw_in"]], {"seq.quantize": "13_min7"},
     "Vary step counts; momentarily chain for fills; MOD VCO below 10:00."),
    ("celestial", "Celestial Conversations", 49, [["jack.eg2_out", "jack.blend"], ["jack.mvco_out", "jack.umix1"], ["jack.umix_out", "jack.vcf_vca"], ["jack.eg1_out", "jack.bitflip1"]],
     {"seq.quantize": "15_hang_drum"}, "Raise U MIX 1 LVL for a second timbre; MOD VCO sets its rate; EG1 DECAY for chorus-like textures."),
    ("spiral_enigma", "Spiral Enigma", 50, [["jack.eg1_out", "jack.vco_voct"], ["jack.mvco_out", "jack.mvco_voct"], ["jack.mixer_out", "jack.vcw_in"]], {"seq.quantize": "1_unquantized"},
     "Slowest tempo for maximum animation; vary EG DECAY and lengths."),
    ("swirling_magenta", "Swirling Magenta", 50, [["jack.mvco_out", "jack.umix2"], ["jack.umix_out", "jack.vcw_in"], ["jack.mixer_out", "jack.umix1"], ["jack.seq2_trig", "jack.bitflip1"],
                                                 ["jack.eg2_out", "jack.trigger"]], {"seq.quantize": "9_hirajoshi"}, "U MIX LVL and VCW BIAS for colour; CLOCK into VCO 1V/OCT for a hi-hat."),
    ("new_frontiers", "New Frontiers", 51, [["jack.mvco_out", "jack.fold"], ["jack.mixer_out", "jack.vcw_in"], ["jack.seq2_trig", "jack.bitflip1"]], {"seq.quantize": "4_pentatonic"},
     "BLEND for balance; external keyboard CV into VCO 1V/OCT transposes."),
    ("syndrums", "Syndrums", 51, [["jack.mvco_out", "jack.vcw_in"], ["jack.clock_out", "jack.fold"]], None, "BLEND mixes the drums; CORRUPT 1 for variations; EG2 into BIT FLIP 1 for more."),
    ("birds", "Telemechanical Birds", 52, [["jack.umix_out", "jack.vco_voct"], ["jack.mvco_out", "jack.clock1"], ["jack.mixer_out", "jack.vcw_vca"]], None, "EG1 DECAY for more or less artificial birds."),
    ("kicks_follow", "Where You Lead Kicks Follow", 52, [["jack.mvco_out", "jack.vcf_in"], ["jack.eg1_out", "jack.vcf_vca"], ["jack.seq1_trig", "jack.eg2_trig"]], None,
     "EG1 DECAY sets the kick, EG2 DECAY the lead."),
    ("twinkle_toes", "Twinkle Toes", 53, [["jack.mvco_out", "jack.vcf_in"], ["jack.eg1_out", "jack.vcw_vca"], ["jack.eg2_out", "jack.cutoff"], ["jack.seq2_trig", "jack.eg2_trig"],
                                          ["jack.seq1_trig", "jack.clock2"]], None, "MOD VCO an octave above the VCO; CV RANGE knobs scale each voice; BLEND balances."),
    ("the_ooze", "The Ooze", 53, [["jack.umix_out", "jack.vco_voct"], ["jack.noise_out", "jack.mvco_voct"], ["jack.seq2_cv", "jack.blend"], ["jack.mvco_out", "jack.umix1"],
                                  ["jack.seq1_trig", "jack.bitflip2"]], None, "U MIX LVL sets the ooze; SEQ2 BIT SHIFT changes the relationship; NOISE LVL for instability."),
]
D["example_patches"] = []
for i, n, p, c, s, d in EX:
    e = {"id": i, "name": n, "source": f"manual p.{p}", "cords": c}
    if s:
        e["settings"] = s
    e.update({"description": d + " Knob settings drawn, not transcribed.", "confidence": "stated"})
    D["example_patches"].append(e)
D["example_patches"].insert(0, {"id": "simple_start", "name": "A Simple Start", "source": "manual p.48", "settings": {"seq.quantize": "13_min7"},
                                "description": "No cables. Flip SEQ1 bits 3, 4, 5, 7 and SEQ2 bits 2, 3, 4, 5, 7; a little FM AMT for vibrato, MOD VCO FREQUENCY for its speed.", "confidence": "stated"})
D["example_patches"].append({"id": "home_base", "name": "Exploring: first rhythm and melody", "source": "manual pp.12-15", "settings": {"vco.seq1_amt": 10, "seq1.cv_range": 5, "seq.quantize": "3_major"},
                             "description": "From the initial panel: clear (BUFFER + RESET), flip SEQ1 bits 1, 3, 5, 6, RUN, SEQ1 AMT to QTZ and CV RANGE to 12:00.", "confidence": "stated"})

D["midi"] = {
    "receives": [{"message": "note_on", "note": "transposes quantised root of both sequences; triggers envelopes when stopped"}, {"message": "clock", "note": "24 PPQN, divided 1-16"},
                 {"message": "start", "note": "resets and plays"}, {"message": "stop"}, {"message": "continue", "note": "plays without reset"}, {"message": "song_position", "note": "only 0, as reset"}],
    "transmits": [], "channel_note": "OMNI by default, or 1-16 (CHAIN SEQ held at power-on).", "note": "3.5 mm Type A input on the patchbay; no CCs.",
}
D["specifications"] = {
    "sources": "VCO (sine), MOD VCO (triangle), ring mod, noise", "processors": "1 voltage-controlled wavefolder, 1 voltage-controlled state-variable filter, 2 VCAs",
    "modulators": "2 decay-only envelopes", "sequencer": "2 x 8-step generative digital sequencers, chainable to 16; 16 quantise modes",
    "ranges": {"vco_hz": [20, 5000], "mod_vco_max_hz": 1300, "cutoff_hz": [20, 20000], "eg_decay_s": "0.01 to >5"},
    "patchbay": {"jacks": 32, "inputs": 20, "outputs": 12, "connector": "3.5 mm"}, "levels": {"audio_v": [-5, 5], "eg_v": [0, 8], "seq_cv_v": [-5, 5], "triggers_v": [0, 5]},
    "rear": "1/4 inch TRS headphone or TS instrument; Kensington slot", "dimensions_in": {"width": 12.57, "depth": 4.21, "height": 5.24}, "weight_lb": 3.2,
    "power": {"adapter": "100-240 V AC, +12 V DC 1,200 mA, centre positive", "typical_w": 4.0}, "eurorack": {"width_hp": 60, "depth_mm": 18, "current_ma_plus12": 290},
}
D["omitted_from_source"] = ["knob settings drawn on the preset patch sheets (cables transcribed; SWIRLING MAGENTA and others also list optional tips)", "safety, warranty, accessories"]
D["not_in_source"] = ["the TEMPO range (not found in research either)", "the MOD VCO's exact lowest frequency (reviews say a few seconds per cycle)", "where in each path the series ORDER modes tap (before or after the VCA)",
                      "the sequencers' pre-loaded factory pattern", "how EG TRIG MIX velocity scales the envelopes",
                      "Research filled: MOD VCO low range, 12 dB filter slope, CLOCK 1 stalling the internal clock, missing CV for FM AMT and CORRUPT; see sources."]
D["source_inconsistencies"] = [
    "CV Out Polarity 'Unipolar' is described as 0 V to +5 V 'centered at 0V' (p.46).",
    "The text says the quantiser has 15 scales; the table and LED display give 16 modes including Unquantized (pp.16, 37-38).",
    "BUFFER saves 'sequence lengths' on p.35 but the button-combo table omits lengths (p.37).",
    "ADVANCE moves 'the play head' (p.13) or 'PLAY and write heads' (p.36).",
    "The signal-flow diagram labels the utility mixer 'UTILITY ATTENUATOR' (p.59).",
    "A preset tip says 'Patch into FOLD VCA CV' (Spiral Enigma); the jacks are FOLD and VCW VCA CV (p.50).",
    "Between sources: a Gearspace poster gives the VCO range as 20 Hz-20 kHz; the manual and retailers say about 20 Hz-5 kHz (kept).",
    "Between sources: the manual says CLOCK 2 receives 'the input to the CLOCK 1 jack'; a user test found that a CLOCK 1 patch also stalls the internal clock and CLOCK output.",
]
D["modelling_gaps"] = [{"topic": "Wavefolder type", "detail": "Typed 'effects' with kind wavefolder, as for the 0-COAST; a dedicated module type would help."},
                       {"topic": "Sequencer state", "detail": "Bit patterns and stored voltages are random state, not parameters; BIT FLIP, CORRUPT and BUFFER describe how they change."},
                       {"topic": "Series taps", "detail": "Series ORDER connections are modelled from the filter/folder outputs before their VCAs (inferred from the signal-flow diagram)."}]

order = ["schema_version", "device", "architecture", "modules", "parameters", "ports", "connections", "indicators", "led_legend", "behaviours", "example_patches", "midi", "specifications",
         "omitted_from_source", "not_in_source", "source_inconsistencies", "modelling_gaps"]
with open("/mnt/user-data/outputs/moog-labyrinth_synth.json", "w", encoding="utf-8") as f:
    json.dump({k: D[k] for k in order}, f, indent=2, ensure_ascii=False)
    f.write("\n")
print("written", len(M), "modules", len(P), "parameters", len(J), "ports", len(C), "connections")
