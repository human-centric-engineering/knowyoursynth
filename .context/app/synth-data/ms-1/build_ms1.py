#!/usr/bin/env python3
"""Assemble the Behringer MS-1 device file (schema 0.13.0).

Monophonic analogue synthesizer, a recreation of the Roland SH-101 (modelled
separately; the guide does not name it). The SH-101 voice (3340-type VCO with pulse
and saw, sub oscillator, noise, resonant low-pass VCF, ENV/GATE VCA, ADSR with
GATE+TRIG/GATE/LFO triggering, modulator, bender with push-for-LFO, glide) plus a
triangle wave, an external audio input, audio-rate VCF FM from six sources, three LFO
ranges, velocity, VCF CV in, velocity CV out, MIDI and USB MIDI, and a 32-step
sequencer (64 patterns) with gate length, ties, ratchets, accent, glide, rests and
swing, and an 8-order arpeggiator. Includes the handle grip and strap.

Source: Behringer MS-1 user guide (2021), as captured by Manuals+/all-guides: controls,
sequencer operation, settings mode, SysEx and MIDI tables, specifications.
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
    "id": "behringer-ms-1", "manufacturer": "Behringer (Music Tribe)", "model": "MS-1 Analog Synthesizer",
    "category": "monophonic analogue synthesizer, 32 semi-weighted keys with velocity, with 32-step sequencer, arpeggiator, MIDI/USB and CV/gate; handle grip and strap",
    "based_on": "Recreation of the Roland SH-101 (1982, modelled separately), with additions; the guide does not name the original. Released 2019, first as the MS-101 (Zoë Blade, Synth and Software). Guide dated 2021. Succeeded by the MS-1 MK II (2024), with cloned 662 chips and a three-position glide switch; this file models the original MS-1.",
    "sources": [
        {"id": "guide", "title": "Behringer MS-1 Analog Synthesizer user guide (Music Tribe, 2021), web capture by Manuals+ / all-guides.com", "kind": "quick_start_guide",
         "file": "Behringer_MS-1_User_Manual.pdf", "pages": 21,
         "note": "Numbered controls 1-58 and sequencer controls 1-14, getting started, arpeggiator orders, accent, note priority, pattern recording, playing and saving, settings mode, "
                 "SysEx commands with defaults, MIDI channel and real-time messages, SynthTool app screen, specifications. Panel and patch-sheet images are low resolution; "
                 "the guide refers to pages 16, 24 and 36 of the original layout that this capture does not reproduce."},
        {"id": "sweetwater", "title": "Behringer MS-1 Getting Started Guide, Sweetwater SweetCare article #1770110 (updated 23 July 2021)", "kind": "other",
         "url": "https://www.sweetwater.com/sweetcare/articles/behringer-ms-1-getting-started-guide/",
         "note": "Connections, a starting patch, arpeggiator and sequencer walkthroughs, and the SynthTribe settings with explanations, including accent behaviour, glide mode and clock handling."},
        {"id": "mk2_qsg", "title": "Behringer MS-1 MK II Quick Start Guide V3.0 (Music Tribe, 2024)", "kind": "quick_start_guide",
         "url": "https://www.adorama.com/col/productManuals/BE07ABK86US1.pdf",
         "note": "Same controls list with MK II changes (GLIDE ON/AUTO/OFF, SYNC INPUT, random LFO clocked from it), plus pattern recall, live performance, pattern editing and step-mode procedures."},
        {"id": "mk2_firmware", "title": "Behringer MS-1 MK II firmware release notes v1.0.6 (6 Sep 2024) and v1.0.7 (24 Sep 2024)", "kind": "other",
         "url": "https://cdn.mediavalet.com/aunsw/musictribe/AfY-60pO9kaGB9yCOIux5Q/Nn1F5wMih0SkOO6zUH6dcA/Original/Release-Notes_BE_0722-ABK_MS-1%20MK%20II_v1.0.7.pdf"},
        {"id": "geextreme", "title": "Behringer MS-1 MkII review, GeeXtreme", "kind": "other", "url": "https://geextreme.com/music/behringer-ms-1-mkii-analogue-synth-review",
         "note": "Filter as a discrete recreation of the circuit inside Roland's IR3109; current Mk I firmware carries most MK II behaviour except the three-position glide switch and new chips."},
        {"id": "synthandsoftware", "title": "Behringer Beat: MS-1 Review, Synth and Software (April 2020)", "kind": "other", "url": "https://synthandsoftware.com/2020/04/behringer-beat-ms-1-review/",
         "note": "Two and a half octaves with a low F; replaced the MS-101 name."},
        {"id": "zoeblade", "title": "Behringer MS-1, Zoë Blade's synth notebook", "kind": "other", "url": "https://notebook.zoeblade.com/MS-1.html",
         "note": "Released 2019, briefly sold as MS-101; differences from the SH-101 in pulse width, envelope curve and filter stability."},
    ],
}
D["architecture"] = {
    "synthesis": "subtractive", "signal_path": "analogue", "voices": 1,
    "polyphony_mode": "monophonic; last-note priority in GATE+TRIG, lowest-note priority in GATE and LFO",
    "poly_chain_max_units": None, "patch_memory": False,
    "patch_memory_note": "No sound memory. 64 sequencer patterns (8 banks of 8) and the global settings are stored.",
    "semi_modular": False,
    "panel_counts": {"keys": 32, "sliders": 21, "knobs": 5, "rotary_selectors": 3, "switches": 7, "buttons": 19, "bender_lever": 1},
    "summary": ("The SH-101 layout with additions. One VCO (16' to 2', ±50 cent) gives pulse, saw and triangle at once; PWM from the LFO triangle, by hand, or from the envelope. A sub "
                "oscillator, noise and an external audio input join the source mixer. The resonant low-pass VCF (10 Hz to 20 kHz) has ENV, MOD and KYBD depths, a VCF CV input and "
                "audio-rate FM from pulse, saw, three sub waves or noise. The VCA follows the ADSR or the gate. The modulator (triangle, square, random, noise) has low, medium and "
                "high rate ranges. Bender lever and grip, LFO MOD, glide, transpose. A 32-step sequencer with gate length, ties, ratchets, accent, glide and swing, an 8-order "
                "arpeggiator, MIDI DIN and USB, and CV/gate and velocity outputs."),
}

# ======================================================================== modules
mod("kbd", "manual_controller", "Keyboard, MIDI and CPU", "KEYBOARD / CONTROL / rear MIDI",
    "32 semi-weighted keys with velocity. The CPU assigns one note by trigger-mode priority, applies TRANSPOSE (L, M, H) and HOLD, merges MIDI DIN and USB notes, sends notes out, "
    "and runs the arpeggiator and sequencer from the internal tempo or an external clock. Accent follows key velocity above a threshold, or the ACCENT button.",
    ["kbd.notes_in", "kbd.clock_in", "kbd.hold_in", "kbd.midi_in", "kbd.usb"], ["kbd.keys", "kbd.cv", "kbd.gate", "kbd.velocity", "kbd.accent", "kbd.clock", "kbd.midi_out", "kbd.midi_thru"],
    {"keys": 32, "key_range": "F to C (low F, per Synth and Software)", "velocity": True, "transpose_switch": ["L", "M", "H"], "midi_note_range": [0, 120]})
mod("porta", "slew_limiter", "Glide", "CONTROL [GLIDE]", "Glide between notes over 0 to 5 s, on or off. Sequencer steps can carry glide of their own.", ["porta.in"], ["porta.out"], {"time_s": [0, 5]})
mod("bend", "manual_controller", "Bender and handle grip", "CONTROL [BENDER] / GRIP",
    "Bender moves left/right for VCO pitch and VCF cutoff by the VCO and VCF fader amounts; moved up it adds LFO modulation. The supplied grip has an up-only bender and a MOD button.",
    ["bend.grip_in"], ["bend.out", "bend.mod_gate"])
mod("lfo", "lfo", "Modulator LFO", "MODULATOR", "LFO with low (0.1-30 Hz), medium (0.2-60 Hz) and high (0.3-120 Hz) ranges, triangle and square, and the clock for the random source and LFO trigger mode. "
    "The LED blinks at the rate.", [], ["lfo.tri", "lfo.square", "lfo.clk"], {"rate_hz": {"low": [0.1, 30], "medium": [0.2, 60], "high": [0.3, 120]}})
mod("sh", "sample_hold", "Random", "MODULATOR [RANDOM]", "Random steps at the LFO rate.", ["sh.clock"], ["sh.out"])
mod("noise", "noise", "Noise generator", "SOURCE MIXER [NOISE]", "Noise for the mixer, the modulator and the VCF FM selector.", [], ["noise.out"])
mod("modsel", "cv_source_selector", "Modulator waveform selector", "MODULATOR [WAVEFORM]", "Triangle, square, random or noise as the modulation signal for VCO MOD and VCF MOD.",
    ["modsel.tri", "modsel.square", "modsel.random", "modsel.noise"], ["modsel.out"])
mod("lfomod", "vca", "LFO MOD gate", "CONTROL [LFO MOD]", "Passes LFO modulation at LFO MOD depth while the bender is moved up or the grip's MOD button is held.", ["lfomod.in", "lfomod.gate"], ["lfomod.out"])
mod("vco", "oscillator", "VCO", "VCO", "3340-type VCO, 16' to 2', ±50 cent tune, pulse, sawtooth and triangle at once; pulse width 50 % to minimum, by hand or PWM from the LFO triangle or envelope.",
    ["vco.pitch_cv", "vco.pw_cv"], ["vco.pulse", "vco.saw", "vco.tri"], {"ranges_feet": [16, 8, 4, 2], "pulse_width": "50 % to minimum", "core": "3340"})
mod("sub", "oscillator", "Sub oscillator", "SOURCE MIXER [SUB OSC]", "Square one octave down, square two octaves down, or a narrower pulse two octaves down.",
    ["sub.in"], ["sub.oct1_square", "sub.oct2_square", "sub.oct2_pulse"])
mod("ext", "external_input", "External audio input", "SOURCE MIXER [EXT AUDIO]", "Line input (up to +20 dBu) mixed into the VCF at the EXT AUDIO level.", ["ext.in"], ["ext.out"])
mod("mixer", "mixer", "Source mixer", "SOURCE MIXER", "Levels for pulse, saw, triangle, sub oscillator, noise and external audio.",
    ["mixer.pulse", "mixer.saw", "mixer.tri", "mixer.sub", "mixer.noise", "mixer.ext"], ["mixer.out"])
mod("fmsel", "cv_source_selector", "VCF FM source selector", "VCF [FM SOURCE]", "Audio-rate source for filter FM: pulse, saw, sub one octave down square, two octaves down square, two octaves down pulse, or noise.",
    ["fmsel.pulse", "fmsel.saw", "fmsel.sub1", "fmsel.sub2", "fmsel.sub2p", "fmsel.noise"], ["fmsel.out"])
mod("vcf", "filter", "VCF", "VCF", "Resonant 24 dB/octave low-pass filter, 10 Hz to 20 kHz, self-oscillating; a discrete recreation of the circuit inside Roland's IR3109. Cutoff from envelope, modulator, keyboard (0-100 %), bender, accent, VCF CV input and FM.",
    ["vcf.in", "vcf.cutoff_cv", "vcf.fm_in"], ["vcf.out"], {"mode": "low-pass", "slope_db_per_octave": 24, "cutoff_hz": [10, 20000], "self_oscillates": True,
    "circuit": "discrete IR3109-type 4-pole OTA filter", "circuit_source": "geextreme; slope from retailer listings (Andertons, Thomann, Music Store)"})
mod("trig", "gate_logic", "Trigger logic", "ENVELOPE [GATE+TRIG/GATE/LFO]", "GATE+TRIG retriggers on each key, GATE only after the current envelope (after release), LFO repeatedly at the LFO rate.",
    ["trig.gate", "trig.lfo"], ["trig.out", "trig.gate_out"])
mod("env", "envelope", "Envelope", "ENVELOPE", "ADSR: attack 2 ms to 4 s, decay 2 ms to 10 s, sustain 0-100 %, release 2 ms to 10 s; to VCA, VCF and PWM.", ["env.gate"], ["env.out"],
    {"stages": ["attack", "decay", "sustain", "release"]})
mod("accent", "envelope", "Accent envelope", "SEQUENCER [RESET/ACCENT] / keyboard velocity",
    "Fixed decaying envelope, independent of the ADSR, triggered on accented notes: opens the filter above the FREQ setting, then decays back to it (Sweetwater).",
    ["accent.gate"], ["accent.out"], {"stages": ["decay"], "user_adjustable": False})
mod("vca", "vca", "VCA", "VCA", "Amplifier following the envelope or the gate.", ["vca.in", "vca.cv"], ["vca.out"])
mod("arp", "arpeggiator", "Arpeggiator", "SEQUENCER [ARP]", "Eight orders including octave-shifted ones, at the TEMPO/GATE LENGTH tempo; latched with a second press or HOLD+ARP.", ["arp.keys", "arp.clock"], ["arp.notes"])
mod("seq", "sequencer", "Sequencer", "SEQUENCER", "32 steps per pattern in 4 pages of 8; per step note, gate length 1-8 (8 ties), rest, accent, glide and ratchet 1-4; pattern end and swing; 64 patterns in 8 banks.",
    ["seq.keys", "seq.clock"], ["seq.notes"], {"max_steps": 32, "patterns": 64, "banks": 8})
mod("out", "output", "Output", "CONTROL [VOLUME] / rear", "VOLUME to the main output (+10 dBu max) and phones (+2 dBu into 32 ohm).", ["out.in"], ["out.main", "out.phones"])
D["modules"] = M

# ======================================================================== parameters
par("vco.tune", "vco", "TUNE", "continuous", "Main VCO frequency, ±50 cents.", control="knob", manual_ref=2, physical={"min": -50, "max": 50, "unit": "cent"})
btn("kbd.power", "kbd", "POWER", "Power on/off; LED lit when on. Allow 15 minutes' warm-up.", manual_ref=3)
fader("lfo.rate", "lfo", "LFO/CLK RATE", "LFO frequency within the selected range; the LED blinks at the rate.", manual_ref=4, physical={"min": 0.1, "max": 120, "unit": "Hz", "note": "range depends on LFO RATE switch"})
sel("lfo.range", "lfo", "LFO RATE", "Range of the rate fader.", [{"value": "low", "meaning": "0.1-30 Hz"}, {"value": "medium", "meaning": "0.2-60 Hz"}, {"value": "high", "meaning": "0.3-120 Hz"}],
    control="toggle_switch", manual_ref=5)
sel("mod.waveform", "modsel", "WAVEFORM", "Modulation signal for VCO MOD and VCF MOD.", ["triangle", "square", "random", "noise"], control="rotary_switch", manual_ref=6)
fader("vco.mod", "vco", "MOD DEPTH", "Depth of the modulator on VCO pitch.", manual_ref=7)
sel("vco.range", "vco", "RANGE", "VCO octave.", ["16'", "8'", "4'", "2'"], control="rotary_switch", manual_ref=8)
fader("vco.pw", "vco", "PULSE WIDTH", "Manual: the width (50 % to minimum). LFO or ENV: the PWM depth.", manual_ref=9)
sel("vco.pwm_mode", "vco", "PULSE WIDTH MODULATION SOURCE", "Source for the pulse width.", ["lfo", "man", "env"], manual_ref=10)
fader("mix.pulse", "mixer", "PULSE", "Pulse level.", manual_ref=11)
fader("mix.saw", "mixer", "SAW WAVE", "Sawtooth level.", manual_ref=12)
fader("mix.tri", "mixer", "TRIANGULAR", "Triangle level.", manual_ref=13)
fader("mix.sub", "mixer", "SUB OSCILLATOR", "Sub oscillator level.", manual_ref=14)
sel("sub.wave", "sub", "SUB OSC TYPE", "Sub oscillator wave.", [{"value": "oct1_square", "label": "1 OCT DOWN"}, {"value": "oct2_square", "label": "2 OCT DOWN"},
    {"value": "oct2_pulse", "label": "2 OCT DOWN narrow pulse"}], manual_ref=15)
fader("mix.noise", "mixer", "NOISE", "Noise level.", manual_ref=16)
fader("mix.ext", "mixer", "EXT AUDIO", "External audio level.", manual_ref=17)
fader("vcf.freq", "vcf", "FREQ", "Cutoff frequency.", manual_ref=18, physical={"min": 10, "max": 20000, "unit": "Hz"})
fader("vcf.res", "vcf", "RES", "Resonance, to self-oscillation.", manual_ref=19)
fader("vcf.env", "vcf", "ENV", "Envelope depth on cutoff.", manual_ref=20)
fader("vcf.mod", "vcf", "MOD", "Modulator depth on cutoff.", manual_ref=21)
fader("vcf.kybd", "vcf", "KYBD", "Keyboard follow, 0 to 100 %.", manual_ref=22, physical={"min": 0, "max": 100, "unit": "%"})
sel("vcf.fm_source", "fmsel", "FM SOURCE", "Audio-rate source for VCF FM.", [{"value": "pulse"}, {"value": "saw"}, {"value": "sub1", "label": "1 OCT DOWN square"}, {"value": "sub2", "label": "2 OCT DOWN square"},
    {"value": "sub2p", "label": "2 OCT DOWN pulse"}, {"value": "noise"}], control="rotary_switch", manual_ref=23)
knob("vcf.fm_amount", "vcf", "FM AMOUNT", "Depth of VCF FM.", manual_ref=24)
sel("vca.mode", "vca", "ENV/GATE", "VCA follows the envelope or the gate.", ["env", "gate"], manual_ref=25)
sel("env.trigger", "trig", "GATE + TRIG / GATE / LFO", "Envelope trigger mode and note priority.", [{"value": "gate_trig", "label": "GATE+TRIG", "meaning": "new envelope at each key; last note"},
    {"value": "gate", "label": "GATE", "meaning": "new envelope after the current one is done; lowest note"}, {"value": "lfo", "label": "LFO", "meaning": "triggered by the LFO; lowest note"}], manual_ref=26)
fader("env.attack", "env", "A-ATTACK", "Attack time.", manual_ref=27, physical={"min": 0.002, "max": 4, "unit": "s"})
fader("env.decay", "env", "D-DECAY", "Decay time.", manual_ref=28, physical={"min": 0.002, "max": 10, "unit": "s"})
fader("env.sustain", "env", "S-SUSTAIN", "Sustain level.", manual_ref=29, physical={"min": 0, "max": 100, "unit": "%"})
fader("env.release", "env", "R-RELEASE", "Release time.", manual_ref=30, physical={"min": 0.002, "max": 10, "unit": "s"})
knob("out.volume", "out", "VOLUME", "Main and phones level.", manual_ref=31)
knob("porta.time", "porta", "GLIDE", "Glide time. With SHIFT in step edit: ratchet; while recording: step glide.", manual_ref=32, physical={"min": 0, "max": 5, "unit": "s"})
sel("porta.mode", "porta", "GLIDE ON/OFF", "Glide on or off; how 'on' behaves is set by Glide Mode. The MK II replaces this with ON/AUTO/OFF, AUTO gliding only on sequence glide steps.", ["off", "on"], manual_ref=33)
sel("kbd.transpose", "kbd", "TRANSPOSE", "Keyboard octave: low, medium, high.", ["L", "M", "H"], manual_ref=34, default="M")
fader("bend.vco", "bend", "VCO (BENDER)", "Bender depth on VCO pitch.", manual_ref=35)
fader("bend.vcf", "bend", "VCF (BENDER)", "Bender depth on VCF cutoff.", manual_ref=36)
fader("bend.lfo_mod", "lfomod", "LFO MOD", "LFO depth added when the bender is moved up or the grip MOD button pressed.", manual_ref=37)
par("bend.lever", "bend", "BENDER", "continuous", "Left/right: pitch and cutoff both ways by the VCO and VCF faders.", physical={"min": -1, "max": 1, "unit": "normalised"}, manual_ref=38,
    access=[{"type": "gesture", "gesture": "move the bender left or right", "when": "any_time"}])
par("bend.push", "bend", "BENDER (up)", "boolean", "Moving the bender up adds LFO modulation.", access=[{"type": "gesture", "gesture": "move the bender up", "when": "any_time"}])
par("bend.grip", "bend", "Grip BENDER", "continuous", "Handle bender (thumbwheel); raises pitch and cutoff only; usable with the main bender.", manual_ref=52,
    physical={"min": 0, "max": 1, "unit": "normalised"}, access=[{"type": "gesture", "gesture": "move the grip bender", "when": "any_time"}])
par("bend.grip_mod", "bend", "Grip MOD", "boolean", "Hold to add LFO modulation.", manual_ref=53, access=[{"type": "gesture", "gesture": "hold the MOD button on the grip", "when": "any_time"}])
par("kbd.key", "kbd", "keys", "integer", "Play a note with velocity.", range={"min": 1, "max": 32}, manual_ref=1, access=[{"type": "gesture", "gesture": "press one of the 32 keys", "when": "any_time"}])
# ---- sequencer section
knob("seq.tempo", "seq", "TEMPO/GATE LENGTH", "Internal tempo for sequencer and arpeggio; clock division under MIDI/USB clock; step gate length in step edit; with SHIFT: swing (sequencer) or arpeggio gate length.",
     manual_ref="SEQ 1")
btn("kbd.hold", "kbd", "HOLD/REST", "Keyboard: hold the last note. Playback: hold the current step. Step edit: enter a rest. HOLD + ARP latches the arpeggio.", manual_ref="SEQ 2")
btn("kbd.accent", "kbd", "RESET/ACCENT", "Playback: return to step 1. Step edit: accent the step. Keyboard: hold for accent, press twice to latch (LED flashes slowly).", manual_ref="SEQ 3")
par("arp.on", "arp", "ARP (SET END)", "enum", "Press once: arpeggio while keys are held; twice (or HOLD + ARP): latched. SHIFT + SET END + STEP sets the pattern end.",
    values=[{"value": "off"}, {"value": "on"}, {"value": "latched"}], manual_ref="SEQ 4", access=[{"type": "panel", "control": "push_button"}])
par("arp.order", "arp", "Arpeggio order", "enum", "Order of arpeggiated notes; shown on the LOCATION LEDs.", values=[{"value": "up_1", "meaning": "up, 1 octave"}, {"value": "down_1", "meaning": "down, 1 octave"}, {"value": "down_and_up", "meaning": "down and up, 1 octave"},
            {"value": "random", "meaning": "random, 1 octave"}, {"value": "up_2_plus_1oct", "meaning": "up over 2 octaves"}, {"value": "down_2_plus_1oct", "meaning": "down over 2 octaves"},
            {"value": "up_3_minus_1oct", "meaning": "up over 2 octaves, shifted an octave down"}, {"value": "down_3_minus_1oct", "meaning": "down over 2 octaves, shifted an octave down"}],
    note="Octave meanings from Sweetwater's guide.",
    access=[{"type": "panel", "control": "push_button", "note": "<KYBD or STEP> while the arpeggio plays"}])
par("arp.gate", "arp", "Arpeggio gate length", "continuous", "Arpeggio note length.", panel_scale=S10,
    access=[{"type": "panel", "control": "knob", "note": "SHIFT + TEMPO/GATE LENGTH while the arpeggio plays"}])
par("seq.pattern", "seq", "PATTERN", "integer", "Current pattern 1-8; hold PATTERN and press a STEP, or use <KYBD/STEP>.", range={"min": 1, "max": 8}, manual_ref="SEQ 5",
    access=[{"type": "panel", "control": "push_button", "note": "PATTERN + STEP 1-8"}])
par("seq.bank", "seq", "BANK", "integer", "Current bank 1-8.", range={"min": 1, "max": 8}, access=[{"type": "panel", "control": "push_button", "note": "SHIFT + PATTERN (BANK) + STEP 1-8"}])
btn("kbd.shift", "kbd", "SHIFT", "Second functions: SET END, BANK, SWING, KYBD, STEP, ratchet, save.", manual_ref="SEQ 6", memory="none")
par("seq.page", "seq", "PAGE", "integer", "Page of 8 steps shown (1-4); SHIFT + PAGE returns to automatic page turning.", range={"min": 1, "max": 4}, manual_ref="SEQ 7",
    access=[{"type": "panel", "control": "push_button"}])
btn("seq.play", "seq", "PLAY/STOP", "Start or pause the pattern. SHIFT + PLAY/STOP for 2 s starts saving.", manual_ref="SEQ 8")
btn("seq.rec", "seq", "REC", "Record a new pattern step by step; press again to finish (not yet saved). SHIFT + REC completes a save.", manual_ref="SEQ 9")
sel("seq.mode", "seq", "KYBD / STEP", "Keyboard mode (create and store patterns) or step mode.", ["keyboard", "step"], control="push_button", manual_ref="SEQ 11/12",
    note="Selected with SHIFT + <KYBD or SHIFT + STEP>.")
par("seq.step_select", "seq", "STEP 1-8", "integer", "Select and show steps; choose pattern or bank numbers; with SHIFT, open a step for editing.", range={"min": 1, "max": 8}, manual_ref="SEQ 13",
    access=[{"type": "panel", "control": "push_button", "note": "eight step switches with red LEDs"}])
PAT = "Stored with the pattern."
par("seq.step_gate", "seq", "Step gate length", "integer", "Gate length of a step, 1-8; 8 ties to the next step (same note: one longer note).", range={"min": 1, "max": 8}, memory="global", note=PAT,
    access=[{"type": "panel", "control": "knob", "note": "TEMPO/GATE LENGTH while recording or editing a step"}])
par("seq.step_ratchet", "seq", "Step ratchet", "integer", "Splits a step into 1-4 equal repeats.", range={"min": 1, "max": 4}, memory="global", note=PAT,
    access=[{"type": "panel", "control": "knob", "note": "SHIFT + GLIDE while recording or editing a step"}])
par("seq.step_glide", "seq", "Step glide", "boolean", "Glide into a step; works whether or not the GLIDE switch is on.", memory="global", note=PAT,
    access=[{"type": "panel", "control": "knob", "note": "GLIDE knob up (on) or fully down (off) while recording a step"}])
par("seq.step_accent", "seq", "Step accent", "boolean", "Accents the step.", memory="global", note=PAT, access=[{"type": "panel", "control": "push_button", "note": "RESET/ACCENT while recording or editing a step"}])
par("seq.step_rest", "seq", "Step rest", "boolean", "Rest instead of a note.", memory="global", note=PAT, access=[{"type": "panel", "control": "push_button", "note": "HOLD/REST while recording or editing a step"}])
par("seq.end_step", "seq", "Pattern end (SET END)", "integer", "Last step of the pattern.", range={"min": 1, "max": 32}, memory="global", note=PAT,
    access=[{"type": "panel", "control": "push_button", "note": "SHIFT + ARP (SET END) + STEP"}])
par("seq.swing", "seq", "Swing", "continuous", "Centre: none; down: off-beats only; up: on-beats only (as the guide states).", panel_scale=S10, memory="global", note=PAT,
    access=[{"type": "panel", "control": "knob", "note": "SHIFT + TEMPO/GATE LENGTH while the sequencer plays"}])
# ---- settings (stored globally)
SET = "Settings mode (SHIFT + HOLD/REST + STEP 8), page "
par("sys.midi_in_ch", "kbd", "MIDI input channel", "integer", "MIDI receive channel.", range={"min": 1, "max": 16}, memory="global", default=1,
    access=[{"type": "panel", "control": "push_button", "note": SET + "1"}, {"type": "app", "note": "SynthTool"}, {"type": "sysex", "note": "0E D2"}])
par("sys.midi_out_ch", "kbd", "MIDI output channel", "integer", "MIDI transmit channel.", range={"min": 1, "max": 16}, memory="global", default=1,
    access=[{"type": "panel", "control": "push_button", "note": SET + "2"}, {"type": "app", "note": "SynthTool"}, {"type": "sysex", "note": "0E D1"}])
par("sys.clock_source", "kbd", "Clock source", "enum", "Sequencer and arpeggio clock. AUTO picks TRIG, then USB, then DIN, then internal.", memory="global", default="internal",
    values=[{"value": v} for v in ["internal", "midi_din", "midi_usb", "trig", "auto"]],
    access=[{"type": "panel", "control": "push_button", "note": SET + "3"}, {"type": "app", "note": "SynthTool"}, {"type": "sysex", "note": "1B"}])
par("sys.clock_type", "kbd", "Clock type", "enum", "Pulses expected at EXT CLK IN.", memory="global", default="1pps", values=[{"value": v} for v in ["1pps", "2ppq", "24ppqn", "48ppqn"]],
    access=[{"type": "panel", "control": "push_button", "note": SET + "4"}, {"type": "sysex", "note": "1A"}])
par("sys.clock_edge", "kbd", "Clock edge", "enum", "Edge of the external clock that counts.", memory="global", default="fall", values=[{"value": "fall"}, {"value": "rise"}],
    access=[{"type": "panel", "control": "push_button", "note": SET + "5"}, {"type": "sysex", "note": "19"}])
par("sys.velocity_on", "kbd", "Note-on velocity", "integer", "0 = dynamic, 1-127 = fixed.", range={"min": 0, "max": 127}, memory="global", default=0,
    access=[{"type": "app", "note": "SynthTool, Velocity"}, {"type": "sysex", "note": "10 D0"}])
par("sys.velocity_off", "kbd", "Note-off velocity", "integer", "0 = dynamic, 1-127 = fixed.", range={"min": 0, "max": 127}, memory="global", default=0, access=[{"type": "sysex", "note": "10 D1"}])
par("sys.velocity_curve", "kbd", "Velocity curve", "enum", "Keyboard velocity curve.", memory="global", default="soft", values=[{"value": v} for v in ["soft", "medium", "hard"]],
    access=[{"type": "app", "note": "SynthTool"}, {"type": "sysex", "note": "10 D2"}])
par("sys.bend_range", "kbd", "Pitch bend range", "integer", "MIDI pitch bend range in semitones.", range={"min": 0, "max": 12}, memory="global", default=12,
    access=[{"type": "app", "note": "SynthTool"}, {"type": "sysex", "note": "11"}])
par("sys.midi_clock_out", "kbd", "MIDI clock out", "boolean", "Send MIDI clock.", memory="global", default=False, access=[{"type": "app", "note": "SynthTool"}, {"type": "sysex", "note": "17"}])
par("sys.seq_autoplay", "seq", "Sequencer auto play (Sequencer Auto Sync)", "boolean", "With an external clock source: on, the sequencer starts as soon as clock arrives, without PLAY; off, it needs PLAY/STOP lit as well (Sweetwater).",
    memory="global", default=True, access=[{"type": "app", "note": "SynthTribe, Sequencer Auto Sync"}, {"type": "sysex", "note": "1D"}])
par("sys.glide_mode", "porta", "Glide Mode", "enum", "Normal: glide to every note, even detached. Legato: glide only between overlapping notes (the SH-101's AUTO).", memory="global",
    values=[{"value": "normal"}, {"value": "legato"}], access=[{"type": "app", "note": "SynthTribe"}], note="Listed by Sweetwater; not in the guide's SysEx table.")
par("seq.live_ratchet", "seq", "Ratchet all steps (live)", "integer", "Temporary ratchet on every step during playback; not saved.", range={"min": 1, "max": 4}, memory="none",
    access=[{"type": "panel", "control": "knob", "note": "SHIFT + GLIDE during playback"}], note="MK II guide V3.0; GeeXtreme says current Mk I firmware has most MK II functions.", confidence="inferred")
par("seq.mute", "seq", "Mute pattern (live)", "boolean", "Mutes the playing pattern.", memory="none", access=[{"type": "panel", "control": "push_button", "note": "SHIFT + HOLD/REST during playback"}],
    note="MK II guide V3.0; Mk I support assumed from current firmware.", confidence="inferred")
par("seq.accent_all", "seq", "Accent all steps (live)", "boolean", "Accents every step during playback; not saved.", memory="none", access=[{"type": "panel", "control": "push_button", "note": "SHIFT + RESET/ACCENT during playback"}],
    note="MK II guide V3.0; Mk I support assumed from current firmware.", confidence="inferred")
par("sys.accent_threshold", "kbd", "Accent velocity threshold", "integer", "Key velocity above which notes are accented; 127 disables.", range={"min": 0, "max": 127}, memory="global", default=96,
    access=[{"type": "app", "note": "SynthTool"}, {"type": "sysex", "note": "1C"}])
D["parameters"] = P

# ======================================================================== ports
jack("jack.output", "MAIN OUTPUT", "rear", "out", "audio", "out.main", "Line output, +10 dBu max.", "1/4 inch TS", manual_ref=40)
jack("jack.phones", "PHONES", "rear", "out", "audio", "out.phones", "Headphones, +2 dBu into 32 ohm.", "1/4 inch TRS", manual_ref=41)
jack("jack.ext_audio", "EXT AUDIO INPUT", "rear", "in", "audio", "ext.in", "Line input to the EXT AUDIO fader, +20 dBu max.", "1/4 inch TS", manual_ref=42)
jack("jack.hold", "HOLD", "rear", "in", "gate", "kbd.hold_in", "Footswitch: hold or release the sequencer pattern, and notes in normal playing.", "1/4 inch TS", manual_ref=43)
jack("jack.vcf_cv", "VCF CV INPUT", "rear", "in", "cv", "vcf.cutoff_cv", "External cutoff CV, 0 to 7 V.", "3.5 mm TS", manual_ref=44, combine="sum", confidence="inferred",
     note="Summing with the internal cutoff sources is inferred.")
jack("jack.ext_clk", "EXT CLK INPUT", "rear", "in", "clock", "kbd.clock_in", "External clock, +2.5 V or more; used when Clock source is TRIG (or AUTO).", "3.5 mm TS", manual_ref=45)
jack("jack.cv_in", "CV INPUT", "rear", "in", "cv", "porta.in", "Pitch CV in, 1 V/octave, 0 to 7 V.", "3.5 mm TS", manual_ref=46, note="Whether it replaces or adds to the keyboard CV is not stated.")
jack("jack.gate_in", "GATE INPUT", "rear", "in", "gate", "trig.gate", "Gate in, +2.5 V or more.", "3.5 mm TS", manual_ref=46)
jack("jack.cv_out", "CV OUTPUT", "rear", "out", "cv", "kbd.cv", "Pitch CV out, 1 V/octave, 0.417 to 5 V.", "3.5 mm TS", manual_ref=47)
jack("jack.gate_out", "GATE OUTPUT", "rear", "out", "gate", "kbd.gate", "Gate out, 0 V off, 10 V on.", "3.5 mm TS", manual_ref=47)
jack("jack.velocity_out", "VELOCITY OUT", "rear", "out", "cv", "kbd.velocity", "Key velocity as 0 to 5 V.", "3.5 mm TS", manual_ref=48)
jack("midi.in", "MIDI IN", "rear", "in", "midi", "kbd.midi_in", "Notes, pitch bend, clock and SysEx.", "5-pin DIN", manual_ref=49)
jack("midi.out", "MIDI OUT", "rear", "out", "midi", "kbd.midi_out", "MIDI data out.", "5-pin DIN", manual_ref=49)
jack("midi.thru", "MIDI THRU", "rear", "out", "midi", "kbd.midi_thru", "Copy of MIDI IN.", "5-pin DIN", manual_ref=49)
jack("usb", "USB", "rear", "in", "midi", "kbd.usb", "Class-compliant USB MIDI in and out; firmware updates with SynthTool.", "USB-B", manual_ref=50)
jack("jack.grip", "GRIP / MOD", "rear", "in", "cv", "bend.grip_in", "Connectors for the handle grip's bender and MOD button.", "2 x 3.5 mm", manual_ref=51)
jack("power.dc", "DC INPUT", "rear", "in", "power", None, "9 V DC from the supplied adaptor (100-240 V AC).", "DC barrel", manual_ref=39)
D["ports"] = J

# ======================================================================== connections
con("kbd.cv", "porta.in", "cv")
con("porta.out", "vco.pitch_cv", "cv", note="Glide when GLIDE is on, or on glide steps.")
con("bend.out", "vco.pitch_cv", "cv", amount="bend.vco")
con("modsel.out", "vco.pitch_cv", "cv", amount="vco.mod")
con("lfomod.out", "vco.pitch_cv", "cv", amount="bend.vco", confidence="inferred", note="Routed as on the SH-101; the guide does not say which faders scale it.")
for src, dst, v in (("lfo.tri", "modsel.tri", "triangle"), ("lfo.square", "modsel.square", "square"), ("sh.out", "modsel.random", "random"), ("noise.out", "modsel.noise", "noise")):
    con(src, dst, "cv", eq("mod.waveform", v))
con("lfo.clk", "sh.clock", "clock", confidence="inferred")
con("lfo.tri", "lfomod.in", "cv", amount="bend.lfo_mod")
con("bend.mod_gate", "lfomod.gate", "gate")
con("lfo.tri", "vco.pw_cv", "cv", eq("vco.pwm_mode", "lfo"), amount="vco.pw")
con("env.out", "vco.pw_cv", "cv", eq("vco.pwm_mode", "env"), amount="vco.pw")
con("vco.pulse", "mixer.pulse", amount="mix.pulse")
con("vco.saw", "mixer.saw", amount="mix.saw")
con("vco.tri", "mixer.tri", amount="mix.tri")
con("vco.pulse", "sub.in", "sync", confidence="inferred")
for o, v in (("sub.oct1_square", "oct1_square"), ("sub.oct2_square", "oct2_square"), ("sub.oct2_pulse", "oct2_pulse")):
    con(o, "mixer.sub", eq("sub.wave", v), amount="mix.sub")
con("noise.out", "mixer.noise", amount="mix.noise")
con("ext.out", "mixer.ext", amount="mix.ext")
con("mixer.out", "vcf.in")
for o, d_, v in (("vco.pulse", "fmsel.pulse", "pulse"), ("vco.saw", "fmsel.saw", "saw"), ("sub.oct1_square", "fmsel.sub1", "sub1"), ("sub.oct2_square", "fmsel.sub2", "sub2"),
                 ("sub.oct2_pulse", "fmsel.sub2p", "sub2p"), ("noise.out", "fmsel.noise", "noise")):
    con(o, d_, eq("vcf.fm_source", v))
con("fmsel.out", "vcf.fm_in", amount="vcf.fm_amount")
con("env.out", "vcf.cutoff_cv", "cv", amount="vcf.env")
con("modsel.out", "vcf.cutoff_cv", "cv", amount="vcf.mod")
con("porta.out", "vcf.cutoff_cv", "cv", amount="vcf.kybd", confidence="inferred")
con("bend.out", "vcf.cutoff_cv", "cv", amount="bend.vcf")
con("lfomod.out", "vcf.cutoff_cv", "cv", amount="bend.vcf", confidence="inferred")
con("kbd.accent", "accent.gate", "gate", note="Key velocity over the threshold, the ACCENT button, or an accented step.")
con("accent.out", "vcf.cutoff_cv", "cv", note="Opens the filter above FREQ and decays back (Sweetwater). Any effect on the VCA is not documented.")
con("vcf.out", "vca.in")
con("env.out", "vca.cv", "cv", eq("vca.mode", "env"))
con("trig.gate_out", "vca.cv", "gate", eq("vca.mode", "gate"))
con("vca.out", "out.in", amount="out.volume")
con("kbd.gate", "trig.gate", "gate", note="GATE IN also triggers the VCA and envelope (Sweetwater); whether it replaces the keyboard gate is not stated.")
con("lfo.clk", "trig.lfo", "clock", eq("env.trigger", "lfo"))
con("trig.out", "env.gate", "gate")
con("kbd.clock", "arp.clock", "clock", note="Internal tempo from TEMPO/GATE LENGTH, or MIDI/USB/EXT clock per Clock source.")
con("kbd.clock", "seq.clock", "clock")
con("kbd.keys", "arp.keys", "gate", ne("arp.on", "off"))
con("arp.notes", "kbd.notes_in", "gate")
con("kbd.keys", "seq.keys", "gate", eq("seq.rec", True))
con("seq.notes", "kbd.notes_in", "gate", eq("seq.play", True))
D["connections"] = C

# ======================================================================== indicators, behaviours
D["indicators"] = [
    {"id": "power_led", "module": "kbd", "label": "POWER LED", "kind": "led", "function": "Lit when on."},
    {"id": "rate_led", "module": "lfo", "label": "LFO/CLK RATE LED", "kind": "led", "function": "Blinks at the LFO rate."},
    {"id": "location_leds", "module": "seq", "label": "LOCATION 1-8", "kind": "led", "led_colour": "multi",
     "function": "Pattern, bank, page, gate length (red), ratchets (yellow), arpeggio order, settings page (yellow) and value (green 1-8, red 9-16). While recording: 5 glide, 6 ratchet, 7 accent, 8 rest."},
    {"id": "step_leds", "module": "seq", "label": "STEP 1-8", "kind": "led", "led_colour": "red", "function": "Active steps steady red; current step flashing."},
    {"id": "button_leds", "module": "kbd", "label": "button LEDs", "kind": "led", "function": "REC, ACCENT (slow flash when latched) and other sequencer buttons."},
]
D["led_legend"] = {"rule": "The LOCATION LEDs use colour to say what a number means.",
                   "colours": [{"colour": "yellow", "meaning": "settings page, ratchet count", "modules": ["seq"]}, {"colour": "green", "meaning": "setting values 1-8; flashes when saving", "modules": ["seq"]},
                               {"colour": "red", "meaning": "gate length; setting values 9-16; active steps", "modules": ["seq"]}], "confidence": "stated"}
D["behaviours"] = [
    {"id": "b01", "name": "Signal path", "applies_to": ["vco", "sub", "noise", "ext", "mixer", "vcf", "vca", "out"],
     "rule": "Pulse, saw and triangle, sub oscillator, noise and external audio are mixed into the low-pass VCF, then the VCA (envelope or gate), then VOLUME to main output and phones."},
    {"id": "b02", "name": "Pulse width", "applies_to": ["vco"], "rule": "Manual: PULSE WIDTH sets 50 % to minimum. LFO or ENV: it sets the PWM depth."},
    {"id": "b03", "name": "Modulator", "applies_to": ["modsel", "lfo", "sh", "noise", "vco", "vcf"],
     "rule": "WAVEFORM picks triangle, square, random or noise for both VCO MOD DEPTH and VCF MOD. The LFO RATE switch sets the fader's range: 0.1-30, 0.2-60 or 0.3-120 Hz."},
    {"id": "b04", "name": "VCF FM", "applies_to": ["fmsel", "vcf"], "rule": "FM SOURCE sends pulse, saw, a sub wave or noise to modulate the cutoff at audio rate; FM AMOUNT sets the depth. Independent of the mixer levels."},
    {"id": "b05", "name": "Trigger modes and note priority", "applies_to": ["trig", "env", "kbd"],
     "rule": "GATE+TRIG: new envelope on each key, last note sounds. GATE: a new envelope only after the current one is done, lowest note sounds. LFO: the LFO triggers the envelope, lowest note sounds."},
    {"id": "b06", "name": "Bender and LFO MOD", "applies_to": ["bend", "lfomod"],
     "rule": "The bender moves VCO pitch and VCF cutoff both ways by the VCO and VCF faders (which must be above minimum); moved up, or with the grip MOD button, it adds LFO at LFO MOD depth. "
             "The grip bender only raises; both can be used together."},
    {"id": "b07", "name": "Arpeggiator", "applies_to": ["arp"],
     "rule": "ARP once: arpeggio while keys are held; twice or HOLD + ARP: latched. Rate from TEMPO/GATE LENGTH (SHIFT: gate length). <KYBD and STEP> step through eight orders: up, down, "
             "down and up, random, and up/down an octave above or below."},
    {"id": "b08", "name": "Accent", "applies_to": ["kbd", "seq"],
     "rule": "From the keyboard, notes above the accent velocity threshold (default 96; 127 disables) are accented. RESET/ACCENT held accents notes; pressed twice it latches. Sequencer steps carry their own accent. "
             "An accent opens the filter above the FREQ setting and lets it decay back, using a fixed envelope independent of the ADSR (Sweetwater)."},
    {"id": "b09", "name": "Recording a pattern", "applies_to": ["seq"],
     "rule": "In keyboard mode, SHIFT + RESET + PATTERN clears the pattern; REC starts at step 1. Each key or HOLD/REST adds a step. While recording, TEMPO/GATE LENGTH sets gate 1-8 (8 ties), "
             "SHIFT + GLIDE sets ratchets 1-4, GLIDE up sets step glide, RESET/ACCENT adds accent. REC ends recording; the pattern is lost unless saved."},
    {"id": "b10", "name": "Playing and editing", "applies_to": ["seq"],
     "rule": "PLAY/STOP plays or pauses. HOLD/REST holds the current step; RESET/ACCENT returns to step 1. SHIFT + STEP edits a step's gate, rest, accent, ratchet and glide (and note when paused). "
             "SHIFT + SET END + STEP sets the end. PAGE shows pages 1-4. SHIFT + TEMPO/GATE LENGTH sets swing, saved with the pattern. PATTERN + RESET recalls the saved version."},
    {"id": "b11", "name": "Saving and patterns", "applies_to": ["seq"],
     "rule": "Hold SHIFT + PLAY/STOP for 2 s (pattern LED flashes green), choose a pattern with STEP, a bank, then SHIFT + REC. 64 patterns in 8 banks of 8. Patterns and banks can be "
             "changed while playing. Patterns made in step mode must be saved from keyboard mode. SynthTribe can store, recall, dump and merge patterns and edit them on a piano roll."},
    {"id": "b12", "name": "Clock", "applies_to": ["kbd", "seq", "arp"],
     "rule": "Clock source internal (TEMPO/GATE LENGTH), MIDI DIN, USB, TRIG (EXT CLK IN, 1PPS/2PPQ/24/48 PPQN, falling or rising edge) or AUTO (TRIG, USB, DIN, internal in that order). "
             "With MIDI or USB clock the tempo knob sets clock division. With an external source, PLAY/STOP arms the sequence and it starts with the clock (or on clock alone with "
             "Sequencer Auto Sync); AUTO uses the internal clock until an external one arrives. MIDI clock out sends the internal clock or passes on the external one (Sweetwater)."},
    {"id": "b13", "name": "Settings mode", "applies_to": ["kbd"],
     "rule": "SHIFT + HOLD/REST + STEP 8 enters settings; <KYBD/STEP> pick pages 1-5 (MIDI in, MIDI out, clock source, clock type, clock edge); STEP 1-8 sets values 1-8, SHIFT + STEP 9-16; "
             "the same combination saves and exits. Velocity, bend range, MIDI clock out, auto play and accent threshold are set in SynthTool or by SysEx."},
    {"id": "b14", "name": "Hold footswitch", "applies_to": ["kbd", "seq"], "rule": "A footswitch on HOLD holds or releases the pattern playing, and notes in normal playing."},
    {"id": "b15", "name": "Warm-up", "applies_to": ["vco", "vcf"], "rule": "Allow 15 minutes or more (longer from cold) for tuning to settle."},
    {"id": "b17", "name": "Glide mode", "applies_to": ["porta"],
     "rule": "With GLIDE on, SynthTribe's Glide Mode chooses Normal (every note glides) or Legato (only overlapping notes glide, like the SH-101's AUTO). Sequencer glide steps glide regardless of the switch."},
    {"id": "b18", "name": "External audio", "applies_to": ["ext", "vca"], "rule": "EXT AUDIO passes through the mixer, VCF and VCA, so it is heard only with the filter open and the VCA opened by a key or gate."},
    {"id": "b19", "name": "Character against the SH-101", "applies_to": ["vco", "env", "vcf"],
     "rule": "Reported, not measured here: the pulse width cannot get as narrow as the SH-101's, the envelope is more linear, and the filter is more stable (Zoë Blade)."},
    {"id": "b20", "name": "Later firmware and MK II", "applies_to": ["seq", "porta", "sh", "kbd"],
     "rule": "MK II firmware 1.0.6/1.0.7 and guide V3.0 add: glide steps by holding a key and pressing HOLD while recording; live SHIFT functions (ratchet all, swing, mute, accent all, "
             "not saved); random LFO clocked from SYNC IN; transpose and portamento following the SH-101 in arpeggio and sequencer; a Note Priority setting. GeeXtreme reports that current "
             "Mk I firmware has most of this except the three-position glide switch."},
    {"id": "b16", "name": "Differences from the SH-101", "applies_to": ["vco", "mixer", "fmsel", "lfo", "porta", "kbd", "seq", "arp"],
     "rule": "Compared with the SH-101 manual: adds triangle, EXT AUDIO, VCF FM, LFO ranges, velocity, VCF CV in, velocity out, MIDI and USB. Glide is on/off (no AUTO). No KEY TRANSPOSE button. "
             "Arpeggio orders are selected with <KYBD/STEP> (8 orders, including 2-octave ranges, instead of UP, U&D, DOWN buttons). Sequencer is 32 steps x 64 patterns with gate, ratchet, accent and swing instead of "
             "100 steps with rest and legato. Tempo comes from TEMPO/GATE LENGTH, not the LFO rate. Attack starts at 2 ms instead of 1.5 ms."},
]
D["midi"] = {
    "receives": [{"message": "note_on", "range": [0, 120]}, {"message": "note_off", "range": [0, 120]}, {"message": "pitch_bend", "note": "range per Pitch bend range"},
                 {"message": "control_change", "cc": 123, "parameter": "all notes off"}, {"message": "clock"}, {"message": "start"}, {"message": "continue"}, {"message": "stop"},
                 {"message": "sysex", "header": "F0 00 20 32 00 01 20", "commands": {"0E": "set MIDI channels (D0 01, D1 out, D2 in)", "10": "set velocity (on, off, curve)",
                                                                                   "11": "set pitch bend range", "17": "set MIDI clock out", "1D": "set sequencer auto play",
                                                                                   "1B": "set clock source", "1A": "set clock type", "19": "set clock edge", "1C": "set accent threshold",
                                                                                   "77": "get sequencer data (bank, pattern)", "78": "set sequencer data", "75": "get configuration",
                                                                                   "76": "set configuration (D0-D13)", "7D": "restore factory settings"}}],
    "transmits": [{"message": "note_on", "note": "keyboard, arpeggiator and sequencer"}, {"message": "note_off"}, {"message": "clock", "note": "when MIDI clock out is enabled; internal or passed-on external clock"}, {"message": "sysex", "note": "replies"}],
    "channel_note": "Separate MIDI in and out channels 1-16 (default 1); DIN and USB.",
    "note": "No control changes beyond all notes off: the panel is not on MIDI. Transmitted notes per Sweetwater (keyboard, arpeggiator and sequencer on MIDI OUT).",
}
D["specifications"] = {
    "keyboard": "32 semi-weighted full-size keys, velocity", "vco": {"ranges": ["16'", "8'", "4'", "2'"], "tune_cents": [-50, 50], "pulse_width": "50 % to minimum"},
    "lfo_hz": {"low": [0.1, 30], "medium": [0.2, 60], "high": [0.3, 120]}, "vcf_cutoff_hz": [10, 20000], "vcf_key_follow_pct": [0, 100],
    "envelope": {"attack_s": [0.002, 4], "decay_s": [0.002, 10], "sustain_pct": [0, 100], "release_s": [0.002, 10]}, "glide_s": [0, 5],
    "sequencer": {"steps": 32, "patterns": 64, "banks": 8},
    "audio": {"output": "1/4 inch TS, +10 dBu max", "phones": "1/4 inch TRS, +2 dBu at 32 ohm", "ext_in": "1/4 inch TS, +20 dBu max"},
    "cv_gate": {"vcf_cv_in": "0 to 7 V", "ext_clk_in": "+2.5 V or more", "cv_in": "1 V/octave, 0 to 7 V", "gate_in": "+2.5 V or more", "cv_out": "1 V/octave, 0.417 to 5 V",
                "gate_out": "0 V off, 10 V on", "velocity_out": "0 to 5 V"},
    "midi": "5-pin DIN in/out/thru, USB 2.0 type B class compliant",
    "power": {"adaptor": "9 V DC, 1700 mA", "dc_jack": "9 V DC, 600 mA", "consumption_w": 5.4}, "operating_temp_c": [5, 40],
    "dimensions_mm": {"height": 85, "width": 569, "depth": 267}, "weight_kg": 4.6,
}
D["omitted_from_source"] = ["safety, warranty and compliance text", "hook-up diagrams", "the patch sheet and default patch drawings (too low-resolution to read)",
                            "the SynthTool screen beyond the settings it shows"]
D["not_in_source"] = [
    "accent's decay time and amount, and whether it touches the VCA (research found only the filter effect)",
    "how swing timing is calculated beyond the three positions described (the MK II guide repeats the same wording)",
    "whether CV IN and GATE IN replace or add to the keyboard CV and gate",
    "which faders scale LFO MOD", "the internal tempo range",
    "whether velocity affects the sound other than through the velocity CV and accent",
    "the exact order of the arpeggiator's DOWN and UP mode",
    "which firmware version a given Mk I needs for the later functions in behaviour b20",
]
D["source_inconsistencies"] = [
    "The DC input is listed as 9 V, 600 mA, but the supplied adaptor as 9 V, 1700 mA.",
    "Bank selection is SHIFT + PATTERN (BANK) + STEP in the controls list, but PATTERN + STEP in the saving procedure.",
    "The swing description gives off-beats only fully down and on-beats only fully up, which reads as muting rather than swing.",
    "The guide refers to pages 16, 24 and 36 for sequencer details; this capture has no page numbers, and the step-length procedure it points to is not present.",
    "The LEDs are called LOCATION in the controls list and LOCATOR in the procedures.",
    "The specifications list the grip control as a thumbwheel; the controls list calls it a bender.",
    "Settings mode is entered with SHIFT + HOLD/REST + 8, while elsewhere STEP switches are numbered 1-8; 8 is taken as STEP 8.",
    "Between sources: Synth and Software's review says the keys have no velocity, but the guide, Sweetwater and the GeeXtreme review all describe velocity sensing and a velocity CV output; velocity is kept.",
    "Between sources: the guide's SysEx table has no Glide Mode, but Sweetwater lists it in SynthTribe (probably added by firmware).",
]
D["modelling_gaps"] = [
    {"topic": "Source quality", "detail": "A web capture of the quick start guide, with unreadable panel images. A full Behringer manual or panel photo would settle several gaps."},
    {"topic": "Accent", "detail": "Modelled as a fixed decaying envelope into the cutoff, from Sweetwater's description; its time and depth are unknown."},
    {"topic": "LFO MOD and key follow routing", "detail": "Assumed to match the SH-101's block diagram."},
    {"topic": "Firmware versions", "detail": "This file models the original MS-1. Functions known from MK II documents are marked inferred where Mk I support rests on one review."},
    {"topic": "Clock", "detail": "Internal clock, MIDI, USB and EXT CLK are merged inside kbd per Clock source; LFO/CLK RATE is treated as the LFO only, since tempo is on TEMPO/GATE LENGTH."},
]

D["behaviours"].sort(key=lambda b: int(b["id"][1:]))
D["modelling_gaps"][0]["detail"] = ("A web capture of the quick start guide with unreadable panel images, supplemented by Sweetwater's guide, the MK II guide and firmware notes, "
                                     "and reviews (see sources). A full Behringer manual or measurements would settle what remains.")

order = ["schema_version", "device", "architecture", "modules", "parameters", "ports", "connections", "indicators", "led_legend", "behaviours", "midi", "specifications",
         "omitted_from_source", "not_in_source", "source_inconsistencies", "modelling_gaps"]
with open("/mnt/user-data/outputs/behringer-ms-1_synth.json", "w", encoding="utf-8") as f:
    json.dump({k: D[k] for k in order}, f, indent=2, ensure_ascii=False)
    f.write("\n")
print("written", len(M), "modules", len(P), "parameters", len(J), "ports", len(C), "connections")
