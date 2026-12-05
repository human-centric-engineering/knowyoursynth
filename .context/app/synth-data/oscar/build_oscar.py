#!/usr/bin/env python3
"""Assemble the Oxford Synthesiser Company OSCar device file (schema 0.13.0).

Programmable monophonic (duophonic) synthesiser with sequencer, 37-key keyboard,
microprocessor-based ("virtually all digital") with two digitally generated oscillators
(triangle, sawtooth, square, variable pulse, PWM with per-oscillator LFOs, five pre-set
special waveforms and five additive waveforms built from 24 harmonics), a dual 12 dB
filter (LP/HP 24 dB or BP with SEPARATION up to 4 octaves, tracking or not), two ADSRs,
LFO with INTRO delay and separate wheel routing, glide (six types), arpeggiator, DUO
assignment and sequence accompaniment, 22 sequences (10 chains with voice changes),
tempo clock with envelope repeats and external trigger divide, 24 pre-set and 12
programmable voices (36 programmable on MIDI units), cassette and MIDI (factory or
retrofit option).

Source: OSCar Operating Instructions (Oxford Synthesiser Company), 70-page scan with OCR,
supplied as "Oxford Oscar Service Manual.pdf". Figures were checked against page images
where the OCR misreads numbers. There is no panel drawing; controls come from section 4.
"""
import json

S10 = {"min": 0, "max": 10, "note": "unmarked; 0 = fully anticlockwise, 10 = fully clockwise (manual p.4.1); stored as 0-255"}
BI = {"min": -5, "max": 5, "note": "centre '0' with a small dead band; stored as 0-255"}
BAL = {"min": -5, "max": 5, "note": "balance; centre '=' = both at full level; stored as 0-255"}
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
    for k in ("manual_ref", "panel_scale", "physical", "range", "values", "default", "memory"):
        if k in kw:
            p[k] = kw.pop(k)
    acc = kw.pop("access", None) or [{"type": "panel", "control": control}]
    if kw.pop("sysex", None):
        acc = acc + [{"type": "sysex", "note": "voice program data (type 2), MIDI units"}]
    p["access"] = acc
    p["function"] = fn
    for k in ("confidence", "note"):
        if k in kw:
            p[k] = kw.pop(k)
    assert not kw, kw
    P.append(p)


def knob(id, module, label, fn, scale=S10, stored=True, **kw):
    par(id, module, label, "continuous", fn, panel_scale=scale, memory="patch" if stored else "none", sysex=stored, **kw)


def rot(id, module, label, fn, vals, stored=True, **kw):
    par(id, module, label, "enum", fn, control="rotary_switch", values=[v if isinstance(v, dict) else {"value": v} for v in vals],
        memory="patch" if stored else "none", sysex=stored, **kw)


def btn(id, module, label, fn, **kw):
    par(id, module, label, "boolean", fn, control="push_button", memory=kw.pop("memory", "none"), **kw)


def gesture(text):
    return [{"type": "gesture", "gesture": text, "when": "any_time"}]


def jack(id, label, d, sig, node, fn, location, connector, **kw):
    j = {"id": id, "label": label, "location": location, "direction": d, "signal": sig, "connector": connector, "node": node, "function": fn}
    j.update(kw)
    J.append(j)


def con(frm, to, sig="audio", when=None, **kw):
    c = {"id": f"c{len(C) + 1:02d}", "from": frm, "to": to, "signal": sig, "kind": "switched" if when else "fixed"}
    if when:
        c["enabled_when"] = when
    c.update(kw)
    C.append(c)


def eq(p, v):
    return {"param": p, "equals": v}


def anyof(p, *vs):
    return {"any": [eq(p, v) for v in vs]}


# ======================================================================== device
D["device"] = {
    "id": "oxford-oscar", "manufacturer": "Oxford Synthesiser Company", "model": "OSCar",
    "category": "programmable monophonic/duophonic synthesiser with arpeggiator and sequencer, 37-note keyboard, microprocessor controlled",
    "based_on": "Original design by the Oxford Synthesiser Company, Oxford, England. MIDI was available built in at the factory or as a retrofit kit; MIDI units have 36 programmable voices and 1,500 sequence events.",
    "sources": [{"id": "manual", "title": "OSCar Operating Instructions (Oxford Synthesiser Company)", "kind": "user_manual", "file": "Oxford_Oscar_Service_Manual.pdf", "pages": 70,
                 "note": "Scanned owner's manual with an OCR layer (Internet Archive), not a service manual despite the file name. Sections: introduction and specification, setting up, "
                         "starting to play, control panel, trigger/gate/envelopes, voices, arpeggiator/duo/hold, sequencer, special waveforms, cassette, MIDI with implementation chart "
                         "and SysEx data formats. No panel drawing. OCR misreads several figures; values here were checked against the page images."}],
}
D["architecture"] = {
    "synthesis": "subtractive",
    "synthesis_note": "Subtractive with digitally generated oscillators; adds five additive waveforms built from up to 24 harmonics and five fixed special waveforms.",
    "signal_path": "digital",
    "signal_path_note": "The manual calls the design 'virtually all digital', microprocessor based, with crystal-derived tuning and DCOs; it does not say whether the filters and VCA are analogue.",
    "voices": 1, "polyphony_mode": "monophonic with new-note priority; DUO assigns two keys to the two oscillators; sequence accompaniment plays the sequence on oscillator 2",
    "poly_chain_max_units": None, "patch_memory": True,
    "patch_memory_note": "24 pre-set and 12 programmable voices (36 programmable on MIDI units); 5 programmable waveforms; 22 sequences sharing 580 events (1,500 on MIDI units). Battery-backed; cassette save/load.",
    "semi_modular": False,
    "panel_counts": {"knobs": 29, "rotary_switches": 8, "buttons": 15, "wheels": 2, "keys": 37, "led_display": "5-LED OCTAVE display plus BEAT lamp"},
    "panel_counts_note": "Counted from the control descriptions in section 4 (no panel drawing in the manual).",
    "summary": ("Two oscillators (triangle, saw, square, pulse, PWM or special waveforms) with OSC 2 octave shift, detune and semitone interval feed OSC BALANCE and NOISE BALANCE, "
                "then a programmable FILTER DRIVE into two 12 dB/oct filters whose cut-offs move together, set LP or HP (24 dB/oct at zero SEPARATION) or BP (one LP, one HP) "
                "with SEPARATION up to 4 octaves, tracking oscillator 1 or not. ENV 2 (with optional pre-attack delay) sweeps the filter; ENV 1 drives the VCA. The LFO "
                "(triangle, saw, square, random, or ENV 2 or keyboard routing) reaches pitch and filter by an INTRO-delayed path and, separately, by the MOD wheel. A TEMPO "
                "clock (or external trigger, divided) runs envelope repeats, the arpeggiator and the sequencer, with GATE TIME setting note length."),
}

# ======================================================================== modules
mod("kbd", "manual_controller", "Keyboard", "keyboard", "37 keys numbered -12 (bottom C) to 24 (top C) for special functions; new-note priority with pull-off response. With a function button held, keys select voices, transposes, sequences, waveforms and harmonics.",
    [], ["kbd.notes"], {"keys": 37, "priority": "new note", "key_numbers": [-12, 24]})
mod("perf", "manual_controller", "Performance wheels", "WHEELS / left of keyboard", "Self-centring BEND and MOD wheels with dead spots; positions are not stored in voices.", ["perf.midi"], ["perf.bend", "perf.mod"])
mod("clock", "gate_logic", "Tempo clock", "ENVELOPES AND TRIGGERING [TEMPO, BEAT]",
    "Independent clock for envelope repeats, arpeggiator and sequence playback, about 1 beat per 4 s to 32 beats per s. TEMPO fully anticlockwise (EXT) replaces it with external trigger pulses; with TRIGGERING at EXT the TEMPO knob divides external pulses by 1, 2, 3, 4, 6, 8, 12 or 16. MIDI timing clock acts as external pulses.",
    ["clock.ext_in"], ["clock.out"], {"rate_hz": [0.25, 32], "bpm_equivalent": [15, 1920], "ext_divide": [1, 2, 3, 4, 6, 8, 12, 16]})
mod("arp", "arpeggiator", "Arpeggiator", "FUNCTION [ARP] / SEQUENCE EDITING buttons", "Plays held (HANDS-ON) or memorised (MEMORY) notes up, down or up/down at TEMPO; does not itself retrigger the envelopes (use an RPT triggering mode). Disabled while a sequence runs.",
    ["arp.in", "arp.clock"], ["arp.out"], {"directions": ["up", "down", "up/down"], "modes": ["hands-on", "memory"]})
mod("seq", "sequencer", "Sequencer", "STORE AND RECALL [SEQ] / SEQUENCE EDITING",
    "22 sequences: 1-12 hold notes (normal, legato, tied), rests and repeats; 15-24 (chains) also hold voice changes and simple sequences. Up to 255 events each, 580 in total (1,500 on MIDI units). Single or looped playback at TEMPO with GATE TIME; immediate play of simple sequences.",
    ["seq.clock", "seq.transport"], ["seq.notes"], {"sequences": 22, "chains": 10, "max_events_per_sequence": 255, "total_events": 580, "total_events_midi_units": 1500})
mod("alloc", "voice_allocator", "Note assignment and voice memory", "FUNCTION / STORE AND RECALL",
    "Routes keyboard, MIDI, arpeggiator or sequencer notes to the two oscillators (both together, or one key per oscillator in DUO), generates gate and trigger, applies HOLD, and holds the voice store/recall controls. In DUO with a running sequence, oscillator 2 plays the sequence through its own basic envelope.",
    ["alloc.kbd", "alloc.midi", "alloc.arp", "alloc.seq"], ["alloc.pitch1", "alloc.pitch2", "alloc.gate", "alloc.kbd_cv", "alloc.acc_gate"])
mod("glide", "slew_limiter", "Glide", "GLIDE", "Portamento on both oscillators: normal, auto (only while the last key is held) or glissando (semitone steps), each in rate or fixed-time form.", ["glide.in1", "glide.in2"], ["glide.out1", "glide.out2"],
    {"types": ["normal", "auto", "glissando", "fixed normal", "fixed auto", "fixed glissando"], "time": "instant to 6 s per octave (types 1-3); instant to 1 s over any span (4-6)"})
mod("pitch", "pitch_control", "Pitch control", "OCTAVE buttons / SEMITONE / FINE TUNE", "Octave (5 settings, 32' to 2'), TUNE/TRANSPOSE (both oscillators) and INTERVAL (oscillator 2) in semitones, FINE TUNE and pitch bend.",
    ["pitch.in1", "pitch.in2", "pitch.bend"], ["pitch.out1", "pitch.out2"])
mod("osc1", "oscillator", "OSC 1", "OSC1", "Digitally generated oscillator: triangle, sawtooth, square, variable pulse, PWM (own triangle LFO, rate following the note) or OFF; or a special pre-set or programmable waveform.",
    ["osc1.pitch", "osc1.mod"], ["osc1.out"], {"waveforms": ["triangle", "sawtooth", "square", "variable pulse", "PWM", "off"], "special_waveforms": 10, "pwm_lfo": "independent triangle LFO, rate depends on the note"})
mod("osc2", "oscillator", "OSC 2", "OSC2", "As OSC 1, plus OCTAVE SHIFT (-2 to +3), DETUNE (±1 semitone) and INTERVAL; its switch can follow OSC 1's waveform. Plays the sequence during accompaniment.",
    ["osc2.pitch", "osc2.mod"], ["osc2.out"], {"waveforms": ["triangle", "sawtooth", "square", "variable pulse", "PWM", "same as OSC 1"], "pwm_lfo": "independent triangle LFO, slightly different rate from OSC 1's"})
mod("noise", "noise", "Noise generator", "MIX [NOISE BALANCE]", "Noise source balanced against the oscillator mix.", [], ["noise.out"])
mod("mix", "mixer", "Mix", "MIX", "OSC BALANCE (both full at centre, OSC 1 only at '1', OSC 2 only at '2') then NOISE BALANCE (both full at centre).", ["mix.osc1", "mix.osc2", "mix.noise"], ["mix.out"])
mod("drive", "attenuator", "Filter drive", "MIX [VOLUME + STORE]", "Programmable level into the filter, set with the VOLUME knob while STORE is held; power-up/panel voice sets about 2/3.", ["drive.in"], ["drive.out"])
mod("vcf", "filter", "Dual filter", "FILTER",
    "Two 12 dB/oct filters with linked cut-offs. LP or HP: both the same type, 24 dB/oct at zero SEPARATION, towards 12 dB/oct as separation rises. BP: one LP, one HP, SEPARATION sets bandwidth. Q gives two peaks when separated and self-oscillates near maximum. Tracks oscillator 1 except in the NO TRACK positions.",
    ["vcf.in", "vcf.cutoff", "vcf.track"], ["vcf.out"],
    {"structure": "two 12 dB/oct filters", "modes": ["lp", "bp", "hp"], "slope_db_per_octave": "24 (LP/HP, no separation) to 12", "cutoff_hz": [16, 16000], "separation_octaves": [0, 4], "self_oscillates": True})
mod("vca", "vca", "VCA", "ENVELOPES (volume)", "Output amplifier driven by ENV 1.", ["vca.in", "vca.cv"], ["vca.out"])
mod("env1", "envelope", "ENV 1 (volume)", "ENVELOPES AND TRIGGERING (upper)", "ADSR for the VCA. Linear attack <1 ms to >15 s; exponential decay and release <1 ms to >60 s.", ["env1.trig"], ["env1.out"],
    {"stages": ["attack", "decay", "sustain", "release"], "attack_s": [0.001, 15], "decay_s": [0.001, 60], "release_s": [0.001, 60]})
mod("env2", "envelope", "ENV 2 (filter)", "ENVELOPES AND TRIGGERING (lower)",
    "ADSR for the filter (and pitch via the LFO ENV routing). Exponential attack <1 ms to >60 s. With SUSTAIN at zero, RELEASE becomes a pre-attack DELAY of 0-1 s and the output always falls at the DECAY rate.", ["env2.trig"], ["env2.out"],
    {"stages": ["attack", "decay", "sustain", "release (or delay)"], "attack_s": [0.001, 60], "delay_s": [0, 1]})
mod("trigsel", "gate_logic", "Trigger selection", "ENVELOPES AND TRIGGERING [TRIGGERING, GATE TIME]",
    "Chooses what triggers each envelope: keyboard (single or multiple), TEMPO clock repeats for ENV 1, ENV 2 or both, or external triggers. GATE TIME (30 ms-8 s) sets the gate length for clock-driven notes. Sends a 4 ms, +5 V pulse to TRIGGER OUT whenever ENV 1 is triggered.",
    ["trigsel.key", "trigsel.clock"], ["trigsel.env1", "trigsel.env2", "trigsel.out"], {"gate_time_s": [0.03, 8]})
mod("lfo", "lfo", "LFO", "LFO", "Triangle, sawtooth, square (one direction only, for trills) or random (sample and hold of noise per cycle), 1 cycle per 30 s to 30 Hz; or routes ENV 2 or the keyboard CV instead.",
    ["lfo.env_in", "lfo.kbd_in"], ["lfo.out"], {"rate_hz": [0.033, 30], "waveforms": ["triangle", "sawtooth", "square", "envelope 2", "keyboard", "random"]})
mod("intro", "modulation_bus", "INTRO-delayed modulation", "LFO [INTRO, PITCH MOD, AMOUNT]", "Resets modulation to zero on each new note, then fades it in after the INTRO delay (0 to about 8 s); separate pitch (±7 semitone swing) and filter (full range) depths.",
    ["intro.in", "intro.reset"], ["intro.pitch", "intro.filter"])
mod("modw", "modulation_bus", "MOD wheel routing", "WHEELS [MOD PITCH AMOUNT, MOD FILTER AMOUNT]", "Independent LFO routing scaled by the MOD wheel, with programmable pitch (up to 7 semitone swing) and filter (full range) amounts; unaffected by INTRO.",
    ["modw.in", "modw.depth"], ["modw.pitch", "modw.filter"])
mod("acc", "vca", "Accompaniment envelope", "FUNCTION [DUO] with a running sequence", "Basic volume envelope that plays the sequence on oscillator 2 outside the main filter and envelopes; GATE TIME extends its sustain, OSC BALANCE sets sequence/accompaniment balance.",
    ["acc.in", "acc.cv"], ["acc.out"])
mod("out", "output", "Output", "MIX [VOLUME]", "VOLUME to the AUDIO socket (stereo socket carrying mono, for high-impedance headphones or an amplifier).", ["out.in"], ["out.main"])
mod("midi", "midi_to_cv", "MIDI interface (option)", "rear panel", "Factory or retrofit option: notes, MOD and BEND wheels, program changes, timing clock and start/stop, all notes off and mode messages, and SysEx transfer of waveforms, voices and sequences.",
    ["midi.in", "midi.tx"], ["midi.out", "midi.thru", "midi.notes", "midi.wheels", "midi.clock", "midi.transport"])
D["modules"] = M

# ======================================================================== parameters
OCT = [{"value": v, "label": l} for v, l in (("32ft", "LED 1"), ("16ft", "LED 2"), ("8ft", "LED 3 (centre)"), ("4ft", "LED 4"), ("2ft", "LED 5"))]
SPECIAL = [{"value": "switch", "meaning": "WAVEFORM switch setting"}, {"value": "full_organ", "label": "-3", "meaning": "square waves in 6 octaves"},
           {"value": "harpsichord", "label": "-4", "meaning": "sawtooth plus high-frequency components"}, {"value": "strong_lead", "label": "-5", "meaning": "complex percussive pulse"},
           {"value": "double_pulse", "label": "-6", "meaning": "slightly ringing"}, {"value": "triple_pulse", "label": "-7", "meaning": "exaggerated double pulse"}] + \
          [{"value": f"prog_{k}", "label": str(k), "meaning": "programmable additive waveform"} for k in (-8, -9, -10, -11, -12)] + [{"value": "edit", "label": "0", "meaning": "waveform edit mode"}]

# performance and pitch
btn("pitch.octave_down", "pitch", "OCTAVE DOWN", "Lowers the octave setting one step.")
btn("pitch.octave_up", "pitch", "OCTAVE UP", "Raises the octave setting one step.")
par("pitch.octave", "pitch", "Octave setting", "enum", "Oscillator register, shown on the OCTAVE display; set by the OCTAVE buttons.", control="push_button", values=OCT, default="8ft", memory="patch",
    access=[{"type": "panel", "control": "push_button", "note": "OCTAVE DOWN / UP"}, {"type": "sysex", "note": "voice program data (type 2), MIDI units"}])
knob("pitch.fine_tune", "pitch", "FINE TUNE", "Tunes both oscillators up to 1 semitone either way; not stored.", scale=BI, stored=False, physical={"min": -1, "max": 1, "unit": "semitone"})
par("pitch.tune_transpose", "pitch", "TUNE/TRANSPOSE", "integer", "Transposes both oscillators -7 to +7 semitones (key 0 = A440 with FINE TUNE centred); press and release alone to reset.", range={"min": -7, "max": 7}, memory="patch",
    access=gesture("hold TUNE/TRANSPOSE and press a key -7 to 7") + [{"type": "sysex", "note": "voice program data (type 2), MIDI units"}])
par("pitch.interval", "pitch", "INTERVAL", "integer", "Transposes oscillator 2 -7 to +7 semitones; acts as SEQUENCE TRANSPOSE during accompaniment; press and release alone to reset.", range={"min": -7, "max": 7}, memory="patch",
    access=gesture("hold INTERVAL and press a key -7 to 7") + [{"type": "sysex", "note": "voice program data (type 2), MIDI units"}])
par("perf.bend", "perf", "BEND wheel", "continuous", "Bends both oscillators by up to BEND AMOUNT; self-centring; not stored.", control="wheel", panel_scale=BI, memory="none")
par("perf.mod", "perf", "MOD wheel", "continuous", "Scales the wheel-routed LFO modulation either way; self-centring; not stored.", control="wheel", panel_scale=BI, memory="none")
knob("perf.bend_amount", "perf", "BEND AMOUNT", "Bend range from zero to about 14 semitones up or down.", physical={"min": 0, "max": 14, "unit": "semitone"})
btn("perf.space", "perf", "SPACE", "Enters rests in sequence editing; adds notes in arpeggiator MEMORY mode; otherwise triggers the envelopes. With MIDI: held, shows and sets MIDI options; pressed alone, all notes off.")

# oscillators
rot("osc1.wave", "osc1", "OSC1 WAVEFORM", "Standard waveform for oscillator 1.", ["triangle", "sawtooth", "square", "pulse", "pwm", {"value": "off", "meaning": "oscillator 1 off"}])
rot("osc2.wave", "osc2", "OSC2 WAVEFORM", "Standard waveform for oscillator 2.", ["triangle", "sawtooth", "square", "pulse", "pwm", {"value": "osc1", "label": "OSC1", "meaning": "same waveform as oscillator 1"}])
knob("osc.pw", "osc1", "PW", "Shared by both oscillators. PULSE: width from 50 % (CCW) to very narrow (CW). PWM: depth of modulation about 50 %.", note="One control serves whichever oscillator is set to pulse or PWM.")
par("osc2.octave_shift", "osc2", "OCTAVE SHIFT", "integer", "Oscillator 2 octave relative to oscillator 1 (+3 unmarked); during accompaniment an independent octave control (0 = 8').", control="rotary_switch",
    range={"min": -2, "max": 3}, memory="patch", access=[{"type": "panel", "control": "rotary_switch"}, {"type": "sysex", "note": "voice program data (type 2), MIDI units"}])
knob("osc2.detune", "osc2", "DETUNE", "Oscillator 2 fine offset up to 1 semitone either way, with a centre dead band.", scale=BI, physical={"min": -1, "max": 1, "unit": "semitone"})
for o in (1, 2):
    par(f"osc{o}.special", f"osc{o}", f"WAVEFORMS OSC {o}", "enum", f"Special waveform for oscillator {o}: pre-set (-3 to -7), programmable (-8 to -12) or edit mode (0); turning the WAVEFORM switch returns to it.",
        control="push_button", values=SPECIAL, default="switch", memory="patch",
        access=gesture(f"hold WAVEFORMS OSC {o} (or both buttons) and press a key -3 to -12, or 0 for edit") + [{"type": "sysex", "note": "voice program data (type 2), MIDI units"}])
par("wave.harmonics", "osc1", "Harmonic levels (waveform edit)", "integer", "Builds the edit waveform from harmonics 1-24: each INS adds one step (1/n of the fundamental), up to n steps; DEL removes; both buttons alone clear. Store with STORE + OSC button + key -8 to -12.",
    range={"min": 0, "max": 24, "note": "per harmonic n: 0 to n insertions; stored as 0-255 per harmonic"}, memory="global",
    access=gesture("in waveform edit mode, hold INS (OSC 1) or DEL (OSC 2) and press a key 1-24") + [{"type": "sysex", "note": "harmonic tables (type 1), MIDI units"}])

# glide and mix
rot("glide.type", "glide", "GLIDE TYPE", "Glide behaviour.", [{"value": "n", "label": "N", "meaning": "normal portamento"}, {"value": "auto", "label": "AUTO", "meaning": "only while the last key is held"},
    {"value": "gliss", "label": "GLISS", "meaning": "semitone steps"}, {"value": "fix_n", "label": "FIX N"}, {"value": "fix_a", "label": "FIX A"}, {"value": "fix_g", "label": "FIX G"}])
knob("glide.time", "glide", "TIME", "Glide time: instant to 6 s per octave (N, AUTO, GLISS) or instant to 1 s over any span (FIX).")
knob("mix.osc_balance", "mix", "OSC BALANCE", "OSC 1 only ('1') to OSC 2 only ('2'), both full at centre; sequence/accompaniment balance in DUO accompaniment.", scale=BAL)
knob("mix.noise_balance", "mix", "NOISE BALANCE", "Oscillators only ('OSC') to noise only ('NOISE'), both full at centre.", scale=BAL)
par("mix.filter_drive", "drive", "FILTER DRIVE", "continuous", "Level into the filter; set by holding STORE and turning VOLUME (edit-find applies). Stored per voice.", panel_scale=S10, memory="patch",
    access=gesture("hold STORE and turn VOLUME") + [{"type": "sysex", "note": "voice program data (type 2), MIDI units"}], note="Panel voice default about 2/3 (start of the thickened line).")
knob("out.volume", "out", "VOLUME", "Output level; not stored. Also sets FILTER DRIVE while STORE is held.", stored=False)

# LFO and wheels
rot("lfo.wave", "lfo", "LFO WAVEFORM", "LFO shape or routing.", [{"value": "triangle"}, {"value": "sawtooth"}, {"value": "square", "meaning": "one direction only"},
    {"value": "env", "label": "ENV", "meaning": "filter envelope"}, {"value": "kbd", "label": "KBD", "meaning": "keyboard control voltage"}, {"value": "random", "label": "R", "meaning": "sample and hold of noise per cycle"}])
knob("lfo.rate", "lfo", "RATE", "1 cycle per 30 s to 30 Hz.", physical={"min": 0.033, "max": 30, "unit": "Hz"})
knob("intro.delay", "intro", "INTRO", "Delay (and fade-in) before INTRO-routed modulation returns after each new note, 0 to about 8 s.", physical={"min": 0, "max": 8, "unit": "s"})
knob("intro.pitch_mod", "intro", "PITCH MOD", "LFO pitch depth, up to a 7 semitone swing, positive or negative.", scale=BI)
knob("intro.filter_amount", "intro", "AMOUNT (filter)", "LFO cut-off depth up to the full filter range, positive or negative.", scale=BI)
knob("modw.pitch_amount", "modw", "MOD PITCH AMOUNT", "MOD wheel pitch depth, zero to a 7 semitone swing.")
knob("modw.filter_amount", "modw", "MOD FILTER AMOUNT", "MOD wheel cut-off depth, zero to the full filter range.")

# filter and envelopes
rot("vcf.type", "vcf", "FILTER TYPE", "Filter configuration and tracking.", [{"value": "lp", "label": "LP"}, {"value": "bp", "label": "BP"}, {"value": "hp", "label": "HP"},
    {"value": "lp_nt", "label": "LP NO TRACK"}, {"value": "bp_nt", "label": "BP NO TRACK"}, {"value": "hp_nt", "label": "HP NO TRACK"}],
    note="BP is the second position (p.3.3); HP third and the NO TRACK group's order follow by inference.")
knob("vcf.separation", "vcf", "SEPARATION", "Distance between the two cut-offs, 0 to about 4 octaves.", physical={"min": 0, "max": 4, "unit": "octave"})
knob("vcf.frequency", "vcf", "FREQUENCY", "Cut-off, less than 16 Hz to over 16 kHz.", physical={"min": 16, "max": 16000, "unit": "Hz"})
knob("vcf.q", "vcf", "Q", "Resonance on both filters; self-oscillates near maximum.")
knob("vcf.env_amount", "vcf", "AMOUNT (envelope)", "ENV 2 depth on cut-off, either direction, full range; centre dead band.", scale=BI)
for e, a, dr in (("env1", "linear, <1 ms to >15 s", "<1 ms to >60 s"), ("env2", "exponential, <1 ms to >60 s", "<1 ms to >60 s")):
    knob(f"{e}.attack", e, "ATTACK", f"Attack, {a}.")
    knob(f"{e}.decay", e, "DECAY", f"Decay to sustain, {dr} for the full change.")
    knob(f"{e}.sustain", e, "SUSTAIN LEVEL", "Level held while the gate is on." + (" At zero, RELEASE becomes a pre-attack DELAY." if e == "env2" else ""))
    knob(f"{e}.release", e, "RELEASE", f"Release after the gate, {dr}." + (" With SUSTAIN at zero: delay 0-1 s." if e == "env2" else ""))

# triggering, tempo, function
rot("trigsel.mode", "trigsel", "TRIGGERING", "Envelope triggering. Recalled from a voice only when the switch is at SG or MULT; other positions override the voice.",
    [{"value": "sg", "label": "SG", "meaning": "single: only when no other key is down"}, {"value": "mult", "label": "MULT", "meaning": "every new key"},
     {"value": "rpt1", "label": "RPT 1", "meaning": "ENV 1 on each TEMPO beat while a key is held"}, {"value": "rpt2", "label": "RPT 2", "meaning": "ENV 2 on each beat, unconditionally"},
     {"value": "rpt12", "label": "RPT 1&2", "meaning": "both on each beat"}, {"value": "ext", "label": "EXT", "meaning": "both from divided external triggers"}])
knob("clock.tempo", "clock", "TEMPO", "Clock rate, about 1 beat per 4 s to 32 beats per s; fully anticlockwise (EXT) uses external triggers. Not stored.", stored=False, physical={"min": 0.25, "max": 32, "unit": "Hz"})
par("clock.ext_divide", "clock", "EXTERNAL TRIGGER DIVIDE", "enum", "With TRIGGERING at EXT, the TEMPO knob selects a divider in eight equal zones; SEQ press-and-release resets it.", control="knob",
    values=[{"value": str(v)} for v in (1, 2, 3, 4, 6, 8, 12, 16)], memory="none", note="Same physical knob as TEMPO.")
knob("trigsel.gate_time", "trigsel", "GATE TIME", "Simulated key-down time for envelope repeats and sequence playback, 30 ms to 8 s.", physical={"min": 0.03, "max": 8, "unit": "s"})
rot("alloc.function", "alloc", "FUNCTION", "Playing mode. Recalled from a voice only at NORM; other positions override the voice.",
    [{"value": "norm", "label": "NORM"}, {"value": "arp", "label": "ARP"}, {"value": "duo", "label": "DUO"}, {"value": "n_hold", "label": "N HOLD"}, {"value": "a_hold", "label": "A HOLD"}, {"value": "d_hold", "label": "D HOLD"}])
par("arp.direction", "arp", "Arpeggiator direction", "enum", "Set with the STEP buttons while the arpeggiator runs (hold a key so the sequencer does not start).", values=[{"value": "down"}, {"value": "up"}, {"value": "updown"}], default="updown",
    memory="patch", access=gesture("arpeggiator running: <-STEP (down), STEP-> (up), both (up/down)") + [{"type": "sysex", "note": "voice program data (type 2), MIDI units"}])
par("arp.mode", "arp", "Arpeggiator mode", "enum", "HANDS-ON plays held keys; MEMORY keeps added notes until the next new set is keyed in.", values=[{"value": "hands_on"}, {"value": "memory"}], default="hands_on", memory="patch",
    access=gesture("arpeggiator running: DELETE (hands-on) or INSERT (memory)") + [{"type": "sysex", "note": "voice program data (type 2), MIDI units"}])

# store, recall and sequence editing
par("alloc.voice", "alloc", "Voice select", "enum", "Selects the panel voice (0, with reset of octave, transposes, filter drive, arpeggiator mode and waveforms), (PANEL) without reset, pre-sets 1-24 or programmable -1 to -12.",
    values=[{"value": "0", "meaning": "PANEL voice with set-up"}, {"value": "panel", "meaning": "(PANEL): press and release VOICE"}] + [{"value": str(k), "meaning": "pre-set voice"} for k in range(1, 25)]
           + [{"value": str(-k), "meaning": "programmable voice"} for k in range(1, 13)],
    memory="none", access=gesture("hold VOICE and press a key"), note="On MIDI units all 36 voices are user-programmable.")
btn("alloc.voice_button", "alloc", "VOICE", "Selects voices with the keyboard; used with STORE to store; enters voice changes in chains.")
btn("alloc.store", "alloc", "STORE", "With VOICE (+ key -1 to -12) stores a voice; with SEQ starts a sequence edit; with an OSC button stores a waveform; held while turning VOLUME sets FILTER DRIVE.")
btn("seq.button", "seq", "SEQ", "Selects (+ key 1-12 or 15-24) or plays immediately (+ key -1 to -12) sequences; alone, RESET to the start (also resets the external divider).")
btn("seq.repeat_event", "seq", "REPEAT EVENT", "In editing, with key 1-24 repeats the previous event up to that total; alone, jumps to the end.")
btn("seq.insert", "seq", "INSERT", "Inserts the next entry before the current event; with DELETE clears the sequence; arpeggiator MEMORY mode; cassette 'ready'.")
btn("seq.delete", "seq", "DELETE", "Deletes the current event; arpeggiator HANDS-ON mode; cassette 'cancel'.")
btn("seq.step_back", "seq", "<-STEP", "Steps back in editing; SINGLE/STOP in playback; arpeggiator down; cassette LOAD.")
btn("seq.step_fwd", "seq", "STEP->", "Steps forward in editing; START/REPEAT in playback; arpeggiator up; cassette SAVE. Both STEP buttons end an edit.")

# MIDI options (power-up defaults; not retained)
for pid, lab, key, dflt, fn in (("midi.wheels", "Performance wheels", "-11", True, "Transmit and receive BEND and MOD wheel positions."),
                                ("midi.program_change", "Program changes", "-9", False, "Transmit and receive voice changes as programs 0-35 (-1 to -12, then 1 to 24)."),
                                ("midi.key_onoff", "Key on/off", "-6", True, "Transmit and receive notes."),
                                ("midi.seq_arp_tx", "Sequencer/arpeggiator transmit", "-4", False, "Transmit sequencer or arpeggiator notes as well as keyboard notes."),
                                ("midi.omni", "Omni mode", "-2", True, "Receive on all channels; off, receive on the selected channel only."),
                                ("midi.clock", "Timing clock", "20", False, "Accept MIDI timing clock as external trigger pulses (also enabled by Start, disabled by Stop)."),
                                ("midi.pull_off", "Pull-off response", "22", True, "Respond to the remaining held note when the sounding key is released.")):
    par(pid, "midi", lab, "boolean", fn, default=dflt, memory="none", access=gesture(f"hold SPACE and press key {key}"), note="MIDI units only; resets to the default at power-up.")
par("midi.channel", "midi", "MIDI channel", "integer", "Transmit channel, and receive channel with omni off.", range={"min": 1, "max": 16}, default=1, memory="none",
    access=gesture("hold SPACE and press a key 1-16"), note="MIDI units only; channel 1 at power-up.")
D["parameters"] = P

# ======================================================================== ports
jack("jack.audio", "AUDIO", "out", "audio", "out.main", "Mono audio on a stereo socket, so high-impedance (600 ohm+) headphones work directly; use a mono plug for an amplifier.", "rear", "1/4 inch stereo jack",
     location_note="Front socket of the recess in the right-hand end of the case.")
jack("jack.trig_tip", "TRIGGER/SAVE (tip)", "in", "gate", "clock.ext_in", "Trigger in: positive edge, at least 4 ms wide with 30 ms between pulses, over 20 per second; audio triggering at 2 V RMS or more. Also the cassette LOAD input (2-10 Vpp).",
     "rear", "1/4 inch stereo jack", location_note="TRIGGER/SAVE socket; its position is not stated (presumably the second socket in the right-hand recess).")
jack("jack.trig_ring", "TRIGGER/SAVE (ring)", "out", "gate", "trigsel.out", "Trigger out: 4 ms, +5 V pulse whenever ENV 1 is triggered. Also the cassette SAVE output (0-5 V pulses, about 4 kohm).",
     "rear", "1/4 inch stereo jack", location_note="Same TRS socket as the trigger input.")
jack("midi.in", "MIDI IN", "in", "midi", "midi.in", "MIDI input (MIDI units).", "rear", "5-pin DIN", location_note="Right of the back panel.")
jack("midi.out", "MIDI OUT", "out", "midi", "midi.out", "MIDI output; does not echo MIDI IN.", "rear", "5-pin DIN")
jack("midi.thru", "MIDI THRU", "out", "midi", "midi.thru", "Copy of MIDI IN; chains of 3-4 instruments recommended at most.", "rear", "5-pin DIN")
jack("power.mains", "Mains", "in", "power", None, "240 V AC (110-120 V by internal rewiring), 2 A (4 A at 110 V) semi-delay fuse; push on/off switch and fuse holder in the left-hand end recess.", "rear", "mains lead")
D["ports"] = J

# ======================================================================== connections
con("kbd.notes", "alloc.kbd", "cv")
con("kbd.notes", "arp.in", "cv", anyof("alloc.function", "arp", "a_hold"))
con("midi.notes", "alloc.midi", "cv", eq("midi.key_onoff", True), note="Notes outside MIDI 31-89 are folded into range by octaves.")
con("midi.notes", "arp.in", "cv", {"all": [eq("midi.key_onoff", True), anyof("alloc.function", "arp", "a_hold")]})
con("clock.out", "arp.clock", "clock")
con("arp.out", "alloc.arp", "cv", anyof("alloc.function", "arp", "a_hold"))
con("clock.out", "seq.clock", "clock")
con("seq.notes", "alloc.seq", "cv")
con("midi.transport", "seq.transport", "midi", note="Stop also resets the current sequence to the start.")
con("midi.clock", "clock.ext_in", "clock", eq("midi.clock", True), note="Same effect as external trigger pulses; divide by 12 for 24 PPQN.")
con("midi.wheels", "perf.midi", "cv", eq("midi.wheels", True))
con("kbd.notes", "midi.tx", "midi", eq("midi.key_onoff", True))
con("seq.notes", "midi.tx", "midi", eq("midi.seq_arp_tx", True))
con("arp.out", "midi.tx", "midi", eq("midi.seq_arp_tx", True))
con("alloc.pitch1", "glide.in1", "cv")
con("alloc.pitch2", "glide.in2", "cv")
con("glide.out1", "pitch.in1", "cv")
con("glide.out2", "pitch.in2", "cv")
con("perf.bend", "pitch.bend", "cv", amount="perf.bend_amount")
con("pitch.out1", "osc1.pitch", "cv")
con("pitch.out2", "osc2.pitch", "cv")
con("osc1.out", "mix.osc1", amount="mix.osc_balance")
con("osc2.out", "mix.osc2", amount="mix.osc_balance")
con("noise.out", "mix.noise", amount="mix.noise_balance")
con("mix.out", "drive.in", amount="mix.filter_drive")
con("drive.out", "vcf.in")
con("alloc.kbd_cv", "vcf.track", "cv", anyof("vcf.type", "lp", "bp", "hp"), note="Tracks oscillator 1's note.")
con("vcf.out", "vca.in")
con("vca.out", "out.in", amount="out.volume")
con("alloc.gate", "trigsel.key", "gate")
con("clock.out", "trigsel.clock", "clock")
con("trigsel.env1", "env1.trig", "gate")
con("trigsel.env2", "env2.trig", "gate")
con("env1.out", "vca.cv", "cv")
con("env2.out", "vcf.cutoff", "cv", amount="vcf.env_amount")
con("env2.out", "lfo.env_in", "cv", eq("lfo.wave", "env"))
con("alloc.kbd_cv", "lfo.kbd_in", "cv", eq("lfo.wave", "kbd"), note="Lets the filter AMOUNT set filter tracking; use NO TRACK filter types and INTRO at zero.")
con("lfo.out", "intro.in", "cv")
con("alloc.gate", "intro.reset", "gate", note="Each new note resets INTRO modulation; single or multiple triggering affects the reset.")
for o in (1, 2):
    con("intro.pitch", f"osc{o}.mod", "cv", amount="intro.pitch_mod")
con("intro.filter", "vcf.cutoff", "cv", amount="intro.filter_amount")
con("lfo.out", "modw.in", "cv")
con("perf.mod", "modw.depth", "cv")
for o in (1, 2):
    con("modw.pitch", f"osc{o}.mod", "cv", amount="modw.pitch_amount")
con("modw.filter", "vcf.cutoff", "cv", amount="modw.filter_amount")
con("osc2.out", "acc.in", "audio", anyof("alloc.function", "duo", "d_hold"), confidence="inferred",
    note="Only while a sequence is running; the manual says the sequence plays on oscillator 2 via a basic envelope and is unaffected by the filter and envelopes, so it is drawn outside them.")
con("alloc.acc_gate", "acc.cv", "gate", anyof("alloc.function", "duo", "d_hold"))
con("acc.out", "out.in", amount="out.volume", confidence="inferred")
D["connections"] = C

# ======================================================================== indicators, behaviours
D["indicators"] = [
    {"id": "octave_display", "module": "pitch", "label": "OCTAVE display (5 LEDs)", "kind": "led",
     "function": "Octave (32' to 2'); reversed during sequence editing; blinks off every second while panel controls differ from the selected voice; edit-find guide while a knob turns; cassette status (waveforms, voices, sequences, search, error); confirmation blinks; MIDI option states while SPACE is held."},
    {"id": "beat_lamp", "module": "clock", "label": "BEAT lamp", "kind": "led", "function": "Lit on each TEMPO or external pulse and for the automatic GATE TIME; flashes for tied notes and voice changes in editing."},
]
B = [
    ("Signal path", ["osc1", "osc2", "noise", "mix", "drive", "vcf", "vca", "out"], "Oscillators through OSC BALANCE, then NOISE BALANCE, then FILTER DRIVE into the dual filter, the VCA (ENV 1) and VOLUME."),
    ("Programmable voices", ["alloc"], "A voice stores every effective control setting except FINE TUNE, TEMPO, VOLUME and wheel positions, including octave, both transposes, filter drive, special waveforms, gate time and arpeggiator mode (32 bytes in the SysEx format). Pre-sets 1-24 are fixed (user-programmable on MIDI units)."),
    ("Edit find", ["alloc", "pitch"], "After a voice is selected, panel controls are inhibited and the OCTAVE display blinks. Push-buttons act at once; rotary switches act when disturbed; knobs show an edit-find display (LEDs from the side to turn towards, all lit when close) and take over after small moves at the stored position."),
    ("Panel voice", ["alloc"], "Voice 0 (or power-on) makes the panel the voice and resets octave to 8', transposes to 0, filter drive to about 2/3, arpeggiator to up/down hands-on and waveforms to the switches. Pressing VOICE alone selects (PANEL) without that reset."),
    ("Programmable switch positions", ["trigsel", "alloc"], "TRIGGERING is recalled from a voice only at SG or MULT, FUNCTION only at NORM; other positions override voice settings so special set-ups survive voice changes. Both are always stored."),
    ("Filter", ["vcf"], "Two 12 dB/oct filters move together. LP/HP: 24 dB/oct at zero separation, nearer 12 dB/oct as SEPARATION opens; with Q, separation gives two resonant peaks. BP: one LP and one HP, SEPARATION sets the band, distinctly vocal with high Q. Tracking follows oscillator 1 except in NO TRACK positions."),
    ("Envelopes", ["env1", "env2"], "ENV 1 attack is linear, everything else exponential. If the gate ends early, release takes over unless decay is faster. ENV 2 with SUSTAIN at zero turns RELEASE into a 0-1 s pre-attack delay (an 'echo' sweep); if the gate ends during the delay, the attack never starts."),
    ("Triggering", ["trigsel", "clock"], "SG: only when no other key is down. MULT: every new key. RPT 1: ENV 1 on each beat while a key is held (or HOLD). RPT 2: ENV 2 on every beat. RPT 1&2: both. EXT: both from external pulses divided by the TEMPO knob setting. Envelope repeats restore attacks to arpeggios."),
    ("Modulation routes", ["lfo", "intro", "modw"], "The LFO reaches pitch and filter by two independent routes: INTRO-delayed (PITCH MOD, AMOUNT) and the MOD wheel (PITCH AMOUNT, FILTER AMOUNT), which can add or cancel. ENV routing gives transient pitch effects; KBD routing adjusts filter tracking."),
    ("Arpeggiator", ["arp"], "Runs at TEMPO in UP, DOWN or UP/DOWN (STEP buttons) and HANDS-ON or MEMORY (DELETE/INSERT) modes; settings are stored with the voice. Hold a key while setting UP, or STEP-> starts the sequencer."),
    ("DUO and HOLD", ["alloc", "acc"], "DUO plays one key per oscillator; one key alone sets both. The first key holds oscillator 1; filter tracking follows oscillator 1, so NO TRACK types are steadier. With a sequence running, DUO plays the sequence on oscillator 2 (OSC2 WAVEFORM, OCTAVE SHIFT, INTERVAL as transpose, DETUNE, OSC BALANCE and GATE TIME apply) and frees oscillator 1 for the keyboard. HOLD positions keep the gate on."),
    ("Sequencer editing", ["seq"], "SEQ + STORE + key enters editing (voice 6, reversed display). Keys add notes (legato if overlapping), STEP-> while holding adds ties, SPACE adds rests (heard as noise), REPEAT EVENT + key repeats; chains also take VOICE + key and SEQ + key. STEP buttons move and replay; INSERT and DELETE edit; INSERT + DELETE clears; both STEPs end the edit."),
    ("Sequencer playback", ["seq"], "SEQ + key selects; STEP-> starts once, again sets repeat; <-STEP cancels repeat or stops; SEQ alone resets to the start; SEQ + key -1 to -12 plays a simple sequence immediately. TUNE transposes playback; voices can be changed while sequences 1-12 run."),
    ("Special waveforms", ["osc1", "osc2"], "OSC button + key -3 to -7 gives fixed waveforms (full organ, harpsichord, strong lead, double and triple pulse); -8 to -12 programmable additive waveforms that take a moment to build. Key 0 enters edit; harmonics 1-24 are added in steps of 1/n up to full level. Low harmonics sound bell-like, adjacent harmonics without the fundamental ring-mod-like."),
    ("Memory and cassette", ["alloc", "seq"], "Battery-backed memory: about 30 hours' retention per hour powered, several months when fully charged (about 100 hours). Cassette saves waveforms (5 s), voices (12 s) and sequences (17 s) as groups via the TRIGGER/SAVE socket."),
    ("MIDI", ["midi"], "Hold SPACE to view and toggle options with keys -11, -9, -6, -4, -2 (shown on the OCTAVE LEDs), 20, 22 and 1-16 for channel; SPACE alone sends all notes off. Notes transmit at velocity 64; received velocity is ignored. SysEx (ID 2B hex) transfers harmonic tables, voices or sequences."),
]
D["behaviours"] = [{"id": f"b{i + 1:02d}", "name": n, "applies_to": a, "rule": r} for i, (n, a, r) in enumerate(B)]

# ======================================================================== example patches (from the manual's walkthroughs)
EX = [
    ("interval_fifth", "Pre-set voice with an interval", "pp.3.1-3.2", {"alloc.voice": "1", "pitch.interval": 7, "trigsel.mode": "mult", "alloc.function": "norm"},
     "Voice 1 (bright lead), then INTERVAL + key 7 for oscillator 2 a fifth up.", "stated"),
    ("arp_repeats", "Arpeggio with envelope repeats", "pp.3.5-3.6", {"alloc.voice": "6", "alloc.function": "arp", "trigsel.mode": "rpt12"},
     "Voice 6 (plucked); RPT 1&2 restores each arpeggio note's attack. Store it for instant recall with the switches back at NORM and MULT.", "stated"),
    ("memory_arp", "Hands-free arpeggio", "p.3.5", {"alloc.function": "a_hold", "arp.mode": "memory"}, "INSERT sets memory mode; notes keyed in keep playing after release; new keys replace the set.", "stated"),
    ("duo", "Duophonic playing", "p.3.7", {"alloc.voice": "1", "alloc.function": "duo"}, "Voice 1 with FUNCTION at DUO: two keys, one per oscillator.", "stated"),
    ("accompaniment", "Sequence accompaniment", "p.3.8", {"alloc.function": "duo"}, "Loop a sequence (STEP-> twice) then switch to DUO: the sequence moves to oscillator 2 and the keyboard plays oscillator 1.", "stated"),
    ("organ_waves", "Organ waveforms", "p.3.8", {"alloc.voice": "12", "osc1.special": "full_organ", "osc2.special": "full_organ"},
     "Voice 12 (bright bass), then both WAVEFORMS buttons + key -3.", "stated"),
    ("wave_edit", "Waveform building set-up", "p.9.2", {"osc1.special": "edit", "osc2.special": "edit", "osc2.detune": 0.5, "pitch.octave": "32ft", "vcf.type": "lp", "alloc.function": "n_hold"},
     "Both oscillators in edit mode, slightly detuned, long volume release, bottom octave, low-pass nearly open with low Q; clear, then add harmonics.", "stated"),
    ("filter_tracking", "Adjustable filter tracking", "p.4.7", {"lfo.wave": "kbd", "intro.delay": 0, "vcf.type": "lp_nt"},
     "Route the keyboard through the LFO switch and set tracking with the LFO filter AMOUNT (INTRO at zero). The NO TRACK type is added here to remove the fixed tracking (inferred from p.4.8).", "inferred"),
    ("echo_sweep", "Delayed filter sweep", "pp.4.10, 5.1", {"env2.sustain": 0, "vcf.env_amount": 3}, "ENV 2 sustain at zero turns RELEASE into a delay before the filter attack, for an echo-like effect.", "stated"),
    ("midi_sync", "Sync to MIDI clock", "p.11.3", {"midi.clock": True, "trigsel.mode": "ext", "clock.ext_divide": "12"},
     "Timing clock enabled (SPACE + key 20) and divide by 12 for 24 PPQN; Start and Stop control it.", "stated"),
    ("from_scratch", "Original voice from the panel", "p.6.4", {"alloc.voice": "0"}, "Select voice 0 so every control is live, as on a non-programmable synthesiser.", "stated"),
]
D["example_patches"] = [{"id": i, "name": n, "source": f"manual {p}", "settings": s, "description": d, "confidence": c} for i, n, p, s, d, c in EX]

# ======================================================================== MIDI, specifications, honesty
D["midi"] = {
    "option": "factory-fitted or retrofit kit; identical either way",
    "receives": [{"message": "note_on", "note": "velocity ignored except 0 = note off; MIDI 31-89 played, others folded by octaves"}, {"message": "note_off"},
                 {"message": "control_change", "cc": 1, "parameter": "perf.mod", "note": "0 = centre, 127 = either extreme"},
                 {"message": "control_change", "cc": 123, "note": "all notes off"}, {"message": "control_change", "cc": 124, "note": "omni off"}, {"message": "control_change", "cc": 125, "note": "omni on"},
                 {"message": "control_change", "cc": "126-127", "note": "all notes off only"}, {"message": "program_change", "note": "0-35 = voices -1..-12 then 1..24; 36+ ignored"},
                 {"message": "pitch_bend", "parameter": "perf.bend", "note": "8-bit resolution"}, {"message": "sysex", "note": "ID 2B hex; type 1 harmonic tables, 2 voices, 3 sequences; nibble pairs"},
                 {"message": "clock"}, {"message": "start", "note": "enables clock"}, {"message": "stop", "note": "disables clock, resets sequence"}, {"message": "system_reset", "note": "as power off/on"}],
    "transmits": [{"message": "note_on", "note": "velocity 64"}, {"message": "note_off", "note": "as note on velocity 0"}, {"message": "control_change", "cc": 1, "note": "mod wheel, positive either way"},
                  {"message": "control_change", "cc": 123, "note": "all notes off when the last key is released or SPACE pressed"}, {"message": "program_change"}, {"message": "pitch_bend"}, {"message": "sysex"}],
    "cc_map": {"1": "perf.mod (receive and transmit)", "123": "all notes off"},
    "channel_note": "Channel 1 at power-up; transmits on the selected channel; receives on all with omni on.",
    "note": "Running status used on transmit. MIDI IN is not echoed to MIDI OUT. All MIDI options reset at power-up.",
}
D["specifications"] = {
    "voices": {"preset": 24, "programmable": 12, "programmable_midi_units": 36}, "oscillators": "2 DCOs, mono or duo assignment",
    "waveforms": ["triangle", "ramp", "square", "variable pulse", "PWM", "5 pre-set special", "5 additive (24 harmonics)"],
    "octaves": 5, "transpose_semitones": [-7, 7], "fine_tune_semitones": [-1, 1], "detune_semitones": [-1, 1],
    "filter": "two 12 dB/oct filters: 24 dB/oct LP or HP, or BP with variable bandwidth; under 16 Hz to over 16 kHz; separation to 4 octaves",
    "lfo_rate_hz": "1 per 30 s to 30 (panel description); 0.1 to 30 (specification page)", "intro_delay_s": [0, 8], "bend_semitones": 14, "lfo_pitch_swing_semitones": 7,
    "envelopes": {"env1": "ADSR, attack <1 ms to >15 s, decay/release <1 ms to >60 s", "env2": "ADSR, attack <1 ms to >60 s, optional 0-1 s delay"},
    "tempo": "1 beat per 4 s to 32 per s (panel description); 6 to 1,800 BPM (specification page)", "gate_time_s": [0.03, 8],
    "external_trigger": {"in": "positive edge, >=4 ms, >=30 ms gap, >20 per s; audio >=2 V RMS", "out": "+5 V, 4 ms on each ENV 1 trigger", "divide": [1, 2, 3, 4, 6, 8, 12, 16]},
    "sequencer": {"sequences": 22, "chains": 10, "events_total": 580, "events_total_midi_units": 1500, "events_per_sequence_max": 255, "repeat_max": 24},
    "cassette": {"save": "0-5 V pulses, about 4 kohm", "load": "2-10 Vpp", "times_s": {"waveforms": 5, "voices": 12, "sequences": 17}},
    "memory_backup": "rechargeable battery; ~30 h retention per hour on, several months when fully charged",
    "power": "240 V AC (110-120 V by internal change), 50-60 Hz; 2 A semi-delay fuse (4 A at 110 V)", "keyboard": "37 keys, new-note priority",
}
D["omitted_from_source"] = ["cassette loading error codes and procedures in detail", "MIDI sequence data byte format beyond event types", "rapid waveform creation without edit mode (p.9.4)", "safety and earthing advice"]
D["not_in_source"] = ["the names of the 24 pre-set voices (only 1 bright lead, 2 cello, 6 plucked, 12 bright bass and 20 with an interval of 5 are described)",
                      "a panel drawing or the physical layout", "whether the filters and VCA are analogue", "the order of the HP and NO TRACK filter positions beyond BP being second",
                      "dimensions and weight", "the PWM LFO rates", "the level and impedance of the AUDIO output"]
D["source_inconsistencies"] = [
    "Tempo is 'about 1 beat every 4 seconds to 32 beats per second' (15-1,920 BPM) on p.4.10 but '6 to 1800 BPM' in the specification (p.1.2).",
    "LFO RATE is '1 cycle every 30 seconds to 30 cycles per second' on p.4.6 but '0.1 to 30 Hz' in the specification (p.1.2).",
    "Filter range is '16Hz to 16KHz' in the specification but 'from less than 16Hz to over 16 KHz' on p.4.8.",
    "The specification gives bend as 'over 1 octave'; the panel description says about 14 semitones (consistent, but the specification is vaguer).",
    "Pre-set voices 'cannot be changed' (pp.1.3, 6.2) but all 36 voices are user-programmable on MIDI units (p.11.1); likewise 580 events become 1,500.",
    "The supplied file is titled 'OXFORD OSCAR service manual' but contains the Operating Instructions.",
]
D["modelling_gaps"] = [
    {"topic": "Port location", "detail": "The audio and TRIGGER/SAVE sockets sit in a recess in the right-hand end; there is no 'side' location value, so they are 'rear' with a location_note."},
    {"topic": "Shared TRS socket", "detail": "One stereo socket carries trigger in and cassette load (tip) and trigger out and cassette save (ring); modelled as two port entries."},
    {"topic": "Additive waveforms", "detail": "The five programmable harmonic tables are global memory, recorded as one parameter (wave.harmonics) rather than 120 values."},
    {"topic": "Store and recall", "detail": "Voice, sequence and waveform memory controls are attached to the note-assignment and sequencer modules; there is no dedicated memory module type."},
    {"topic": "OCR", "detail": "Several OCR figures were wrong (40 s for 60 s envelope times, 9 for 8 divider zones, 34 for 36 programs); all values here were read from the page images."},
]

order = ["schema_version", "device", "architecture", "modules", "parameters", "ports", "connections", "indicators", "behaviours", "example_patches", "midi", "specifications",
         "omitted_from_source", "not_in_source", "source_inconsistencies", "modelling_gaps"]
with open("/mnt/user-data/outputs/oxford-oscar_synth.json", "w", encoding="utf-8") as f:
    json.dump({k: D[k] for k in order}, f, indent=2, ensure_ascii=False)
    f.write("\n")
print("written", len(M), "modules", len(P), "parameters", len(J), "ports", len(C), "connections")
