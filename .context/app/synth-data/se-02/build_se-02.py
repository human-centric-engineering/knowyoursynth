#!/usr/bin/env python3
"""Assemble the Roland/Studio Electronics SE-02 device file (schema 0.13.0).

Sources:
  1. Roland SE-02 Owner's Manual (English, ©2017, two-sheet fold-out, sections 1-8, no page numbers). Primary source.
  2. "A User's Guide to the Roland/Studio Electronics SE-02" by Sunshine Jones (v0.1D, August 2017). Unofficial;
     used for the MIDI implementation chart (firmware 1.04), CC list, firmware update and CV settings, which the
     owner's manual does not cover. manual_ref values are the guide's page numbers (the owner's manual has none).
"""
import json

U10 = {"min": 0, "max": 10, "note": "printed 0-10 scale"}
BI5 = {"min": -5, "max": 5, "note": "printed -5 to +5; centre = 0"}
ORDER = ["schema_version", "device", "architecture", "modules", "parameters", "ports", "connections", "indicators", "behaviours", "example_patches", "midi",
         "specifications", "omitted_from_source", "not_in_source", "source_inconsistencies", "modelling_gaps"]

D = {"schema_version": "0.13.0"}
M, P, J, C, CC = [], [], [], [], {}


def mod(id, type, nm, section, desc, inputs, outputs, props=None):
    m = {"id": id, "type": type, "name": nm, "panel_section": section, "description": desc}
    if props:
        m["properties"] = props
    m.update({"inputs": inputs, "outputs": outputs})
    M.append(m)


def par(id, module, label, kind, fn, access, ref, memory="patch", cc=None, **kw):
    p = {"id": id, "module": module, "label": label, "kind": kind, "manual_ref": ref}
    for k in ("panel_scale", "physical", "range", "values", "default"):
        if k in kw:
            p[k] = kw.pop(k)
    p["memory"] = memory
    acc = list(access)
    if cc is not None:
        acc.append({"type": "midi", "message": f"CC {cc}"})
        CC[str(cc)] = id
    p["access"] = acc
    p["function"] = fn
    for k in ("confidence", "note"):
        if k in kw:
            p[k] = kw.pop(k)
    assert not kw, kw
    P.append(p)


def knob(id, module, label, fn, ref, cc=None, **kw):
    kw.setdefault("panel_scale", U10)
    par(id, module, label, "continuous", fn, [{"type": "panel", "control": "knob"}], ref, cc=cc, **kw)


def rotary(id, module, label, fn, ref, values, cc=None, **kw):
    par(id, module, label, "enum", fn, [{"type": "panel", "control": "rotary_switch"}], ref, cc=cc, values=values, **kw)


def switch(id, module, label, fn, ref, values, cc=None, control="slide_switch", **kw):
    par(id, module, label, "enum", fn, [{"type": "panel", "control": control}], ref, cc=cc, values=values, **kw)


def onoff(id, module, label, fn, ref, cc=None, **kw):
    par(id, module, label, "boolean", fn, [{"type": "panel", "control": "push_button"}], ref, cc=cc, **kw)


def menu(id, module, label, kind, fn, path, ref, memory="patch", cc=None, **kw):
    par(id, module, label, kind, fn, [{"type": "menu", "note": path}], ref, memory=memory, cc=cc, **kw)


def vals(xs):
    return [{"value": x} if isinstance(x, str) else {"value": x[0], "label": x[1], **({"meaning": x[2]} if len(x) > 2 else {})} for x in xs]


def jack(id, label, d, sig, node, fn, connector="3.5 mm", **kw):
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


def ne(p, v):
    return {"param": p, "not_equals": v}



WEB = [
    {"id": "midi_chart", "title": "Roland SE-02 MIDI Implementation Chart (v1.00, 19 July 2017)", "kind": "other", "url": "https://synthmania.com/wp-content/uploads/2020/07/SE-02_MIDI_Imple_Chart_eng01_W.pdf",
     "note": "Same chart as reproduced in the guide: velocity transmitted, not recognised; channel aftertouch and pitch bend recognised only; program change recognised 0-127."},
    {"id": "v110_addendum", "title": "Roland SE-02 Additional Functions Ver. 1.10", "kind": "user_manual", "url": "https://synthmania.com/wp-content/uploads/2020/07/SE-02_l_Add_Func_v110_eng01_W.pdf",
     "note": "Bank D, tie, clear, step-note and real-time recording, PWM LFO, song loop, PC Out, system Sync, MIDI key trigger, MIDI thru; v1.04 CV fine tune/key follow."},
    {"id": "roland_update", "title": "Roland: SE-02 System Program (Ver. 1.11)", "kind": "other", "url": "https://www.roland.com/uk/support/by_product/se-02/updates_drivers/0b9cb79c-9756-49b4-8bf4-442da098e150/",
     "note": "Version history 1.04 (Aug 2017), 1.05 (Sep 2017), 1.10 (May 2018), 1.11 (Jun 2018); update procedure."},
    {"id": "roland_features", "title": "Roland: SE-02 features", "kind": "other", "url": "https://www.roland.com/global/products/se-02/features/",
     "note": "Digital delay with analogue bypass; PSB-1U adaptor; 300 x 128 x 46 mm, 950 g."},
    {"id": "roland_press", "title": "Roland press release: Roland introduces SE-02 analog synthesizer (20 June 2017)", "kind": "news", "url": "https://www.roland.com/us/company/press_releases/2017/ROLAND-INTRODUCES-SE-02-ANALOG-SYNTHESIZER/"},
    {"id": "cdm_2017", "title": "CDM: Roland SE-02, a $499 analog synth (20 June 2017)", "kind": "news", "url": "https://cdm.link/2017/06/roland-se-02-499-analog-synth-sequencer-actually-boutique/", "note": "US$/EUR 499."},
    {"id": "sos_review", "title": "Sound On Sound: Roland SE-02 review (Gordon Reid, October 2017)", "kind": "review", "url": "https://www.soundonsound.com/node/4917445",
     "note": "GBP 509 / USD 499.99; envelope stages max about 14 s; filter cutoff and self-oscillation bottom out at about 50 Hz; digital tuning look-up, no trimmers; 9 V DC supply."},
    {"id": "musicradar_review", "title": "MusicRadar: Roland Boutique SE-02 review (27 November 2017)", "kind": "review", "url": "https://www.musicradar.com/reviews/roland-se-02",
     "note": "GBP 509 / EUR 595 / USD 499; envelopes about 10 ms to 10 s; velocity can control the filter contour, no velocity to amp."},
    {"id": "roland_faq", "title": "Roland support: SE-02 support documents (FAQ)", "kind": "other", "url": "https://www.roland.com/global/support/by_product/se-02/support_documents/791952cd-ef15-451d-8dd7-5927a1f6f67c/",
     "note": "Delay 20 ms-1.0 s (SYNC Int); USB audio 24-bit at 44.1/48/88.2/96/192 kHz; all analogue except the digital delay, added at the VCA; stereo output; Ext Input sounds only while a gate is on; up to 3 chained units reliable."},
    {"id": "roland_voltage", "title": "Roland support: SE-02 acceptable voltage range for VCF CV, CV and GATE inputs", "kind": "other",
     "url": "https://support.roland.com/hc/en-us/articles/26515677621147-SE-02-What-is-the-acceptable-voltage-range-that-can-be-fed-into-VCF-CV-CV-and-GATE-inputs",
     "note": "VCF CV up to 10 V (10 octaves at 1 V/oct); CV same; GATE 5-12 V."},
    {"id": "se_product", "title": "Studio Electronics: SE-02", "kind": "other", "url": "https://www.studioelectronics.com/products/synths/se-02/",
     "note": "Designer notes: VCO mixes Moog, Oberheim and ARP ideas; 9-point calibration stored in EPROM, CPU interpolates about 500 times a second; ladder filter; Boomstar feedback circuit and LFO; Model D-style VCA; 2 ms envelope update; glide exp (Model 55) or lin (Model D)."},
    {"id": "guide_v111", "title": "A User's Guide to the Roland SE-02, updated for firmware 1.11 (Sunshine Jones)", "kind": "other", "url": "https://civade.com/images/SE02/Roland-SE-02_V1.11_User_Guide.pdf",
     "note": "MIDI chart for 1.11: CC 0 bank select 0-4 (A-D, User); CC 116 PWM LFO rate, CC 117 PWM LFO depth; velocity still not recognised. 1.11: OSC 2 at LO gets no keyboard CV and FINE becomes a coarse tune. LFO square 2 wide, square 3 narrow."},
    {"id": "synthstrom_thread", "title": "Synthstrom forum: Does anyone trigger gate to Roland SE02?", "kind": "other", "url": "https://forums.synthstrom.com/discussion/2708/does-anyone-trigger-gate-to-roland-se02",
     "note": "User report: SE-02 needed more than a 5 V gate; worked at 12 V."},
    {"id": "tapeop_review", "title": "Tape Op #130: Roland SE-02 review", "kind": "review", "url": "https://tapeop.com/reviews/gear/130/se-02-analog-synthesizer",
     "note": "Digital LFO; PWM LFO (v1.10) affects all three oscillators and cannot sync."},
]

# ------------------------------------------------------------ device / architecture
D["device"] = {
    "id": "roland-se-02", "manufacturer": "Roland Corporation, designed with Studio Electronics", "model": "SE-02",
    "category": "Analogue monophonic synthesiser module (Roland Boutique format) with step sequencer and delay",
    "based_on": "Studio Electronics design with the Minimoog Model D as the feature reference: VCOs mixing Moog, Oberheim and ARP ideas, a ladder filter, Model D-style VCA, Boomstar feedback circuit and LFO. Roland converted the board to surface-mount for the Boutique case.",
    "sources": [{"id": "manual", "title": "Roland SE-02 Owner's Manual (English)", "kind": "user_manual", "file": "SE-02_Eng_02.pdf",
                 "note": "©2017 (PDF July 2017). Two-sheet fold-out; panel sections 1-8, patch, sequencer, song and system setup, specifications. No MIDI chart. Primary source where it and the guide differ."},
                {"id": "guide", "title": "A User's Guide to the Roland/Studio Electronics SE-02 (Sunshine Jones, version 0.1D)", "kind": "other",
                 "file": "Roland_SE-02_User_Guide.pdf",
                 "note": "Unofficial companion guide, August 2017 (PDF dated December 2017), Creative Commons share-alike. Rewrites the official leaflet; includes the official MIDI implementation chart for firmware 1.04 and the CC list. Panel figures read from the Sound Synthesis Memo pages."}] + WEB,
    "firmware": "1.11 (June 2018); modelled with the 1.10 additions, each marked in its note",
    "history": [{"version": "SE-02", "date": "announced 20 June 2017; reviewed October 2017", "note": "First Roland Boutique Designer Series product, with Studio Electronics.", "confidence": "stated"},
                {"version": "firmware 1.04", "date": "August 2017", "note": "CV IN fine tune and key follow.", "confidence": "stated"},
                {"version": "firmware 1.05", "date": "September 2017", "note": "Fixed pitch wavering when OSC 3 level was raised.", "confidence": "stated"},
                {"version": "firmware 1.10", "date": "May 2018", "note": "Bank D, tie, clear, step-note and real-time recording, PWM LFO, song loop, PC Out, system Sync, MIDI key trigger, MIDI thru, improved pitch calibration.", "confidence": "stated"},
                {"version": "firmware 1.11", "date": "June 2018", "note": "Bug fixes; better filter response to modulation and aftertouch.", "confidence": "stated"}],
    "launch": {"price_usd": 499, "price_eur": 499, "price_gbp": 509, "note": "CDM gives US$/EUR 499 at announcement; MusicRadar gives EUR 595 at review.", "confidence": "stated"},
}
D["architecture"] = {
    "synthesis": "subtractive", "signal_path": "analogue",
    "signal_path_note": "Analogue VCOs, filter, envelopes and VCA (temperature-stabilised VCOs with auto tuning). Digital control, sequencer, delay and patch memory.",
    "synthesis_note": "Three VCOs and noise into a mixer with output feedback, a 24 dB/oct ladder low pass, two ADS envelopes (decay doubles as release by switch), one LFO, three cross-modulation routes and a tempo-syncable delay.",
    "voices": 1, "polyphony_mode": "monophonic", "polyphony_note": "Chain mode spreads notes across several SE-02s linked by MIDI.",
    "patch_memory": True, "patch_memory_note": "512 preset patches from firmware 1.10 (banks A-D, 128 each, read-only; 384 in A-C before) and 128 user patches; 128 sequencer patterns (each saved with a patch); 16 songs. Manual mode plays the panel as set.",
    "semi_modular": False, "semi_modular_note": "No patch bay; rear CV, gate, VCF CV, trigger and external audio inputs.",
    "panel_counts": {"knobs": 34, "rotary_switches": 7, "switches": 15, "buttons": 30, "encoders": 1, "displays": 1, "rear_jacks": 8},
    "panel_counts_note": "Knobs: glide, wheel mix, master tune, OSC 2/3 fine, ENV1, 3 XMOD, 3 mixer levels, feedback, noise, cutoff, emphasis, contour, 2 x attack/decay/sustain, LFO rate, LFO osc, LFO filter, delay time/regen/amount, rear volume (34 counting rear volume). "
                         "Rotary switches: 3 x range, 3 x waveform, LFO wave. Switches: glide type, sync, KYBD, XMOD to MW, key track 1/3 and 2/3, MTRIG, norm/invert, REL, LFO/gate, MWHL OSC, MWHL FIL, LFO mode, LFO sync, mode select (15). "
                         "Buttons: COMP, PLAY, TRANSPOSE, OCT-, OCT+, A, B, C, USER, 16 numbered, MANUAL, plus VALUE push (30 counting VALUE push). Rear: power switch, USB, MIDI in/out, trigger out/in, CV, gate, VCF CV, ext input, output, phones. "
                         "Counts are from the panel figure and may be off by one where a figure is unclear.",
    "summary": "MIDI/USB/CV note or sequencer > glide > OSC1, OSC2 (sync, ENV1 FM, O3 FM), OSC3 (key track on/off) + noise + feedback + ext input > mixer > 24 dB ladder low pass (contour from ENV1, key track, LFO, O2 audio FM, VCF CV) > VCA (ENV2, triggered by gate or LFO) > delay > output.",
}

# ------------------------------------------------------------ modules
mod("midi", "midi_to_cv", "MIDI/USB input", "rear", "Receives notes, pitch bend, mod wheel (CC 1), channel aftertouch, CC 7 volume, CC 64 hold, CC 0 bank select, program change, CCs for every panel control, clock and start/stop. Velocity is not received (MIDI chart).",
    ["midi.din_in", "midi.usb_in"], ["midi.note", "midi.gate", "midi.bend", "midi.modwheel", "midi.aftertouch", "midi.velocity", "midi.clock"])
mod("cvin", "external_input", "CV/Gate input", "rear", "External pitch CV (Oct/V only; Hz/V not supported) and gate play the voice; CV fine tune and key follow are system settings (guide only).", ["cvin.cv", "cvin.gate"], ["cvin.pitch", "cvin.gate_out"])
mod("seq", "sequencer", "Step sequencer", "common", "16 steps, 128 patterns; per-step note, gate time (10-100), glide and parameter motion; scale, shuffle, direction, first/last step and tempo (40-300). Clock from internal, MIDI, USB or Trigger In; sends trigger pulses out.",
    ["seq.clock_in", "seq.key_in"], ["seq.pitch", "seq.gate", "seq.trigger_out", "seq.midi_out"], {"steps": 16, "patterns": 128, "songs": 16, "parts_per_song": 16})
mod("pitch", "pitch_control", "Pitch, glide and transpose", "control", "Note source (keys, MIDI, CV, sequencer) with octave shift (+/-3), transpose (+/-12 semitones), pitch bend (0-24 semitones) and glide (linear or exponential).",
    ["pitch.note_in", "pitch.bend"], ["pitch.out"])
mod("modwheel", "modulation_bus", "Mod wheel mix", "control", "WHL MIX crossfades what the mod wheel adds: LFO (left), XMOD (right), 50/50 at centre.",
    ["modwheel.in"], ["modwheel.lfo", "modwheel.xmod"])
for n in (1, 2, 3):
    ins = [f"osc{n}.pitch", f"osc{n}.pw"] + (["osc2.fm", "osc2.sync"] if n == 2 else [])
    waves = "triangle, triangle+saw, saw, square, wide pulse, narrow pulse" if n < 3 else "triangle, reverse saw, saw, square, wide pulse, narrow pulse"
    extra = {1: "Pitch reference for OSC 2 and 3 (no fine knob; master TUNE sets all three); sync master.", 2: "Can sync to OSC1, take ENV1 pitch modulation and FM from OSC3; its output can modulate the filter.",
             3: "Key tracking can be switched off; LO range makes it a modulation source for O3-O2 and O3-PW."}[n]
    mod(f"osc{n}", "oscillator", f"OSC {n}", "oscillators", f"Analogue VCO, ranges LO, 32', 16', 8', 4', 2'; waves {waves}. {extra}", ins, [f"osc{n}.out"],
        {"waveforms": waves.split(", "), "footages": ["LO", "32'", "16'", "8'", "4'", "2'"], "temperature_stabilised": True, "auto_tune": True})
mod("noise", "noise", "Noise", "mixer", "White noise.", [], ["noise.out"], {"colour": "white"})
mod("mixer", "mixer", "Mixer", "mixer", "Levels for OSC 1-3 and noise, feedback of the voice output (before the delay) to the filter input, and the rear external input (no level control; the manual says it can use the filter or delay).",
    ["mixer.osc1", "mixer.osc2", "mixer.osc3", "mixer.noise", "mixer.feedback", "mixer.ext"], ["mixer.out"])
mod("vcf", "filter", "Filter", "filter_envelopes", "24 dB/oct ladder low pass with emphasis (self-oscillates), key tracking 1/3, 2/3 or full, contour amount from ENV1 (normal or inverted), LFO, O2 audio-rate FM and VCF CV input.",
    ["vcf.in", "vcf.cutoff_cv"], ["vcf.out"], {"mode": "lowpass", "slope_db_oct": 24, "topology": "ladder", "self_oscillation": True})
mod("env1", "envelope", "Filter envelope (ENV 1)", "filter_envelopes", "ADS envelope; decay sets release when REL = 1,2. Scaled 10 ms to 10 s on the panel. MTRIG restarts it on every key.",
    ["env1.gate"], ["env1.out"], {"stages": "ADS(R)"})
mod("env2", "envelope", "Amp envelope (ENV 2)", "filter_envelopes", "ADS envelope driving the VCA; decay sets release when REL = 1,2 or 2. Triggered by note/gate or by the LFO.",
    ["env2.gate"], ["env2.out"], {"stages": "ADS(R)"})
mod("vca", "vca", "Amplifier", "filter_envelopes", "Dual gain-stage amplifier controlled by ENV 2; patch volume and rear volume follow.", ["vca.in", "vca.cv"], ["vca.out"])
mod("pwm_lfo", "lfo", "PWM LFO (firmware 1.10)", "patch setup", "Dedicated triangle LFO modulating the pulse width of OSC 1-3 together; rate and depth 0-127 in patch setup; no tempo sync. No effect on non-pulse waves.",
    [], ["pwm_lfo.out"], {"waveforms": ["triangle"], "added_in": "1.10"})
mod("lfo", "lfo", "LFO", "lfo", "One LFO with selectable wave, rate (MIDI clock sync), depth to pitch and filter, mod wheel switches, and one-shot, key-reset or free-running modes. Can also trigger the amp envelope.",
    ["lfo.key_reset", "lfo.clock"], ["lfo.out"])
mod("delay", "effects", "Delay", "delay", "Delay with time (MIDI clock sync option), regeneration up to continuous repeats, and wet amount (DRY at minimum).", ["delay.in", "delay.clock"], ["delay.out"], {"subtype": "delay", "domain": "digital (inferred)"})
mod("out", "output", "Output", "rear", "Output and phones (3.5 mm stereo jacks carrying the mono voice), rear volume knob.", ["out.in"], ["out.main", "out.phones"])
D["modules"] = M

# ------------------------------------------------------------ parameters
knob("control.glide", "pitch", "Glide", "Glide time between notes.", 13, cc=5)
switch("control.glide_type", "pitch", "Type (glide)", "Glide curve or off.", 13, vals([("lin", "LIN", "linear"), ("exp", "EXP", "exponential"), ("off", "OFF")]), cc=9, note="Panel order top to bottom: LIN, EXP, OFF.")
knob("control.whl_mix", "modwheel", "Whl Mix", "Crossfades the mod wheel between LFO (left) and XMOD (right); 50/50 at centre.", 13, cc=13,
     panel_scale={"min": 0, "max": 10, "note": "printed LFO - 50/50 - XM"})
for n in (1, 2, 3):
    rotary(f"osc{n}.range", f"osc{n}", "Range", "Footage.", 14, vals(["lo", "32", "16", "8", "4", "2"]), cc={1: 22, 2: 19, 3: 25}[n])
fine_scale = {"min": -7, "max": 7, "note": "printed -7 to +7"}
knob("osc.tune", "osc1", "Tune", "Master tune common to OSC 1-3. Not stored in patches.", 14, memory="global", panel_scale={"min": -2, "max": 2, "note": "printed -2 to +2"},
     note="Memory type assumed global (not saved per patch); no CC listed.", confidence="stated")
knob("osc2.fine", "osc2", "Fine (OSC 2)", "Tunes OSC 2 relative to OSC 1 (detune or set an interval). From firmware 1.11, with OSC 2 at LO it becomes a wide coarse tune.", 14, cc=27, panel_scale=fine_scale,
     note="CC chart names CC 27 'OSC FINE 1'; mapped to the first fine knob (OSC 2) because OSC 1 has none (inferred).")
knob("osc3.fine", "osc3", "Fine (OSC 3)", "Tunes OSC 3 relative to OSC 1.", 15, cc=28, panel_scale=fine_scale,
     note="CC chart names CC 28 'OSC FINE 2'; mapped to OSC 3 (inferred).")
w12 = vals([("triangle", "triangle"), ("tri_saw", "triangle + sawtooth", "combines triangle and sawtooth"), ("saw", "sawtooth"), ("square", "pulse 1", "square"), ("pulse_wide", "pulse 2", "wider pulse"), ("pulse_narrow", "pulse 3", "narrower pulse")])
rotary("osc1.wave", "osc1", "Waveform (OSC 1)", "OSC 1 wave.", 14, w12, cc=24)
rotary("osc2.wave", "osc2", "Waveform (OSC 2)", "OSC 2 wave.", 14, w12, cc=20)
rotary("osc3.wave", "osc3", "Waveform (OSC 3)", "OSC 3 wave.", 15, vals([("triangle", "triangle"), ("reverse_saw", "reverse sawtooth"), ("saw", "sawtooth"), ("square", "pulse 1", "square"), ("pulse_wide", "pulse 2", "wider pulse"), ("pulse_narrow", "pulse 3", "narrower pulse")]), cc=26)
onoff("osc.sync", "osc2", "Sync", "Hard-syncs OSC 2 to OSC 1.", 15, cc=21)
knob("osc.env1", "osc2", "ENV1", "Filter envelope (ENV 1) amount to OSC 2 pitch; centre none, right positive, left negative.", 15, cc=29, panel_scale=BI5)
onoff("osc3.kybd", "osc3", "KYBD", "Keyboard tracking for OSC 3 on/off.", 15, cc=30)
switch("xmod.to_mw", "modwheel", "XMOD (to MW)", "Selects which cross-modulation the mod wheel (XM side of Whl Mix) controls.", 15,
       vals([("a", "A", "OSC 2 to filter cutoff"), ("b", "B", "OSC 3 to OSC 2"), ("c", "C", "OSC 3 to OSC 1/2 pulse width")]), cc=31)
knob("xmod.o2_filter", "vcf", "O2-Filter", "OSC 2 modulates filter cutoff (audio-rate FM with OSC 2 in audio range).", 16, cc=16)
knob("xmod.o3_o2", "osc2", "O3-O2", "OSC 3 modulates OSC 2 ('the OSC 2 waveform' in both sources; the section calls XMOD frequency modulation).", 16, cc=17)
knob("xmod.o3_pw", "osc1", "O3-PW1,2", "OSC 3 modulates the pulse width of OSC 1 and 2; no effect unless they are on a pulse wave.", 16, cc=18)
knob("mixer.osc1", "mixer", "OSC-1", "OSC 1 level.", 17, cc=48)
knob("mixer.osc2", "mixer", "OSC-2", "OSC 2 level.", 17, cc=49)
knob("mixer.osc3", "mixer", "OSC-3", "OSC 3 level.", 17, cc=50)
knob("mixer.feedback", "mixer", "Feedback", "Returns the voice output (before the delay) to the filter input; drives and thickens the sound.", 17, cc=51)
knob("mixer.noise", "mixer", "Noise", "Noise level.", 17, cc=41)
knob("vcf.cutoff", "vcf", "Cutoff", "Filter cutoff.", 18, cc=74, panel_scale={"min": -4, "max": 4, "note": "printed -4 to +4"})
knob("vcf.emphasis", "vcf", "Emphasis", "Resonance; self-oscillates at high settings.", 18, cc=71)
onoff("vcf.kt_1_3", "vcf", "Key Track 1/3", "Cutoff follows 1/3 of the pitch change; with 2/3 also on, full tracking.", 18, cc=57)
onoff("vcf.kt_2_3", "vcf", "Key Track 2/3", "Cutoff follows 2/3 of the pitch change; with 1/3 also on, full tracking.", 18, cc=58)
knob("vcf.contour", "vcf", "Contour", "ENV 1 amount to cutoff.", 19, cc=59)
onoff("vcf.mtrig", "env1", "MTRIG", "On: the filter envelope restarts on every key, including legato notes.", 19, cc=60)
switch("vcf.polarity", "vcf", "Norm/Invert", "Polarity of the contour (ENV 1 to cutoff).", 19, vals([("norm", "NORM"), ("invert", "INVERT")]), cc=61)
for n, ref in ((1, 20), (2, 21)):
    tscale = {"min": 0.01, "max": 10, "note": "printed 10 m-sec to 10 sec (50, 500 ms, 1, 5 s marks)"}
    knob(f"env{n}.attack", f"env{n}", f"Attack (ENV {n})", "Rise time.", ref, cc=47 if n == 1 else 73, panel_scale=tscale)
    knob(f"env{n}.decay", f"env{n}", f"Decay (ENV {n})", "Fall time to sustain; also release time when the REL switch includes this envelope.", ref, cc=52 if n == 1 else 75, panel_scale=tscale)
    knob(f"env{n}.sustain", f"env{n}", f"Sustain (ENV {n})", "Level held while the gate is on.", ref, cc=53 if n == 1 else 56)
switch("env.release", "env2", "Rel", "Decay knob also sets release for both envelopes (1,2), the amp envelope only (2), or neither (off, release instant).", 21,
       vals([("2", "2", "amp envelope only"), ("1_2", "1,2", "both envelopes"), ("off", "OFF", "no release")]), cc=62, note="Panel order top to bottom: 2, 1,2, OFF. The manual describes only 1,2 and 2; 'off' behaviour inferred.")
switch("env2.trigger", "env2", "LFO/Gate", "What triggers the amp envelope: the note/gate, or the LFO (repeating).", 21, vals([("lfo", "LFO"), ("gate", "GATE")]), cc=63)
knob("lfo.rate", "lfo", "Rate", "LFO rate (clock division when synced).", 22, cc=102)
rotary("lfo.wave", "lfo", "Wave", "LFO wave.", 22, vals([("sample_hold", "sample & hold"), ("sine", "sine"), ("triangle", "triangle"), ("saw", "sawtooth"), ("reverse_saw", "reverse sawtooth"),
       ("square1", "square 1", "square (assumed 50%)"), ("square2", "square 2", "wide pulse"), ("square3", "square 3", "narrow pulse"), ("random", "random")]), cc=104,
       note="Nine waves per the owner's manual. Square 2/3 as wide/narrow pulse from the v1.11 guide, matching the oscillator pulse naming; square 1 inferred.")
knob("lfo.osc", "lfo", "OSC (LFO)", "LFO depth to oscillator pitch.", 22, cc=103)
knob("lfo.filter", "lfo", "Filter (LFO)", "LFO depth to cutoff.", 23, cc=105)
mw = vals([("f", "F", "full"), ("h", "H", "half"), ("off", "OFF")])
switch("lfo.mwhl_osc", "lfo", "MWHL OSC", "How strongly the mod wheel (LFO side of Whl Mix) adds LFO to pitch.", 23, mw, cc=106)
switch("lfo.mwhl_fil", "lfo", "MWHL FIL", "How strongly the mod wheel (LFO side of Whl Mix) adds LFO to cutoff.", 23, mw, cc=107)
switch("lfo.mode", "lfo", "Mode (LFO)", "1X: one cycle per note; KEY: restarts at note-on; FREE: free running.", 23, vals([("1x", "1X"), ("key", "KEY"), ("free", "FREE")]), cc=108)
switch("lfo.sync", "lfo", "Sync", "MIDI clock sync for LFO and/or delay. Needs the sequencer Sync setting on MIDI IN or USB.", 23, vals([("none", "Ø"), ("l", "L", "LFO only"), ("d", "D", "delay only"), ("ld", "LD", "both")]), cc=109,
       note="Panel order top to bottom: LD, D, L, Ø.")
knob("delay.time", "delay", "Time", "Delay time, about 20 ms to 1.0 s with SYNC off (note values when synced).", 24, cc=82, physical={"min": 0.02, "max": 1.0, "unit": "s", "note": "Roland FAQ, unsynced"})
knob("delay.regen", "delay", "Regen", "Feedback: few repeats at minimum, continuous at maximum.", 24, cc=83)
knob("delay.amount", "delay", "Amount", "Delay level; DRY at minimum.", 24, cc=91)
# patch setup (COMP + PLAY)
ps = "Patch mode: press COMP and PLAY (both lit), then button [{}] and VALUE"
menu("setup.bend_range", "pitch", "Pitch bend range", "integer", "Bend range in semitones.", ps.format(1), 30, cc=87, range={"min": 0, "max": 24})
menu("setup.mod_depth", "modwheel", "Mod wheel depth", "integer", "Depth by which the mod wheel controls (CC 80 'MOD SENS').", ps.format(2), 30, cc=80, range={"min": 0, "max": 127})
menu("setup.lfo_at", "modwheel", "LFO aftertouch", "integer", "Depth by which aftertouch controls the LFO amount to the oscillators (CC 84 'AFT SENS 1').", ps.format(3), 30, cc=84, range={"min": 0, "max": 127})
menu("setup.vcf_at", "vcf", "VCF aftertouch", "integer", "Aftertouch to cutoff (CC 85 'AFT SENS 2').", ps.format(4), 30, cc=85, range={"min": 0, "max": 127})
menu("setup.contour_depth", "vcf", "Contour depth", "integer", "Depth of the CONTOUR knob's effect (CC 81 'DYNAMICS').", ps.format(5), 30, cc=81, range={"min": 0, "max": 127},
     note="The unofficial guide calls this velocity routing; the owner's manual does not mention velocity and the MIDI chart says velocity is not received.")
menu("setup.patch_volume", "vca", "Patch volume", "integer", "Per-patch output level.", ps.format(6), 30, cc=115, range={"min": 0, "max": 127})
# performance
onoff("perf.play", "pitch", "Play", "Turns buttons [5]-[16] into a one-octave keyboard.", 12)
par("perf.octave", "pitch", "Octave shift", "integer", "Keyboard octave shift; button lit (1), slow blink (2), fast blink (3). OCT+ and OCT- together reset to 0.", [{"type": "panel", "control": "push_button", "note": "OCT- / OCT+"}], 12, memory="none", cc=112, range={"min": -3, "max": 3}, default=0)
par("perf.transpose", "pitch", "Transpose", "integer", "Semitone transpose; TRANSPOSE + OCT+ and OCT- together resets.", [{"type": "panel", "control": "push_button", "note": "hold TRANSPOSE + OCT-/OCT+ or VALUE"}], 12, memory="none", cc=113, range={"min": -12, "max": 12}, default=0)
onoff("perf.transpose_on", "pitch", "Transpose on/off", "Turns transpose on or off.", 12, memory="none", cc=114)
# common section
par("common.mode", "seq", "Mode select", "enum", "Patch, sequencer or song mode.", [{"type": "panel", "control": "slide_switch"}], 8, memory="none", values=vals([("patch", "PATCH"), ("seq", "SEQ"), ("song", "SONG")]))
par("common.value", "seq", "Value / Write", "continuous", "Scrolls patches and values; push to write (push again to confirm).", [{"type": "panel", "control": "encoder", "note": "push = write"}], 8, memory="none")
par("common.patch", "seq", "Patch select", "integer", "Bank A-D (presets) or USER, then number 1-128 by buttons or VALUE. Bank D (firmware 1.10): press [A] twice so it blinks.", [{"type": "panel", "control": "push_button", "note": "A/B/C/USER then number buttons"},
    {"type": "midi", "message": "CC 0 bank (0-4: A, B, C, D, User per the 1.11 chart) + Program Change 0-127"}], 8, memory="none", range={"min": 1, "max": 128})
onoff("common.manual", "seq", "Manual", "Plays the panel as currently set (display '---'); start/stop in sequencer and song modes.", 11, memory="none")
onoff("common.compare", "seq", "Comp", "Toggles between the stored patch (lit) and the edited version; a dot and blinking display show edits.", 12, memory="none")
# sequencer
sq = "Sequencer mode: "
par("seq.note", "seq", "Step note", "integer", "Note per step (VALUE or play a key while holding the step).", [{"type": "menu", "note": sq + "NOTE lit, hold step, VALUE"}], 25, memory="pattern", range={"min": 0, "max": 127})
par("seq.gate", "seq", "Step gate", "integer", "Gate time per step; firmware 1.10 adds a tie (joins the next step without glide).", [{"type": "menu", "note": sq + "GATE lit, hold step, VALUE"}], 26, memory="pattern", range={"min": 10, "max": 100})
par("seq.glide", "seq", "Step glide", "boolean", "Glide from this step to the next.", [{"type": "menu", "note": sq + "GLIDE lit, press steps"}], 26, memory="pattern")
par("seq.prm", "seq", "Parameter motion", "boolean", "Stores a knob/switch value per step (one parameter per step); PRM + step erases one, PRM + VALUE erases all.", [{"type": "menu", "note": sq + "PRM lit, hold step, move control"}], 26, memory="pattern")
pf = sq + "PERFORM lit, step button [{}]"
par("seq.scale", "seq", "Scale", "enum", "Step length.", [{"type": "menu", "note": pf.format("1-6")}], 26, memory="pattern", values=vals(["1/16", "1/8", "1/4", "1/16T", "1/8T", "1/4T"]))
par("seq.shuffle", "seq", "Shuffle", "integer", "Timing offset for even steps.", [{"type": "menu", "note": pf.format(8) + " + VALUE"}], 26, memory="pattern", range={"min": -50, "max": 50}, default=0)
par("seq.direction", "seq", "Direction", "enum", "Playback order.", [{"type": "menu", "note": pf.format("9-12")}], 26, memory="pattern", values=vals([("fwd", "forward"), ("rev", "backward"), ("pingpong", "forward then backward"), ("rnd", "random")]))
par("seq.first", "seq", "First step", "integer", "First step played.", [{"type": "menu", "note": pf.format(14) + " + VALUE"}], 26, memory="pattern", range={"min": 1, "max": 16})
par("seq.last", "seq", "Last step", "integer", "Last step played.", [{"type": "menu", "note": pf.format(15) + " + VALUE"}], 27, memory="pattern", range={"min": 1, "max": 16})
par("seq.tempo", "seq", "Tempo", "integer", "Pattern tempo (BPM) when Sync = Int.", [{"type": "menu", "note": pf.format(16) + " + VALUE"}], 27, memory="pattern", range={"min": 40, "max": 300})
sp = sq + "NOTE and GATE lit, button [{}] + VALUE"
par("seq.destination", "seq", "Destination", "enum", "Where the sequencer plays.", [{"type": "menu", "note": sp.format(1)}], 27, memory="pattern", values=vals([("int", "Int", "internal"), ("ext", "E=t", "external device"), ("both", "bot", "both")]))
par("seq.sync", "seq", "Sync", "enum", "Sequencer clock source.", [{"type": "menu", "note": sp.format(2)}], 27, memory="pattern", values=vals([("int", "Int"), ("midi", "Nid", "MIDI In"), ("usb", "USb", "USB MIDI"), ("trg", "trg", "Trigger In")]))
par("seq.key_trigger", "seq", "Key trigger", "enum", "Whether keys start the sequence, and whether they transpose it.", [{"type": "menu", "note": sp.format(3)}], 27, memory="pattern", values=vals([("off", "OFF"), ("on", "On"), ("trn", "trn", "transpose")]))
sg = "Song mode: EDIT and PTN lit, button [{}] + VALUE"
par("song.destination", "seq", "Song destination", "enum", "Where the song plays.", [{"type": "menu", "note": sg.format(1)}], 28, memory="song", values=vals([("int", "Int"), ("ext", "external"), ("both", "bot")]))
par("song.sync", "seq", "Song sync", "enum", "Song clock source.", [{"type": "menu", "note": sg.format(2)}], 28, memory="song", values=vals([("int", "Int"), ("midi", "Nid"), ("usb", "USb"), ("trg", "trg")]))
par("song.tempo", "seq", "Song tempo", "integer", "Song tempo when Sync = Int.", [{"type": "menu", "note": sg.format(3)}], 28, memory="song", range={"min": 40, "max": 300})
par("song.key_trigger", "seq", "Song key trigger", "enum", "Whether keys start the song (trn: by key trigger or note number).", [{"type": "menu", "note": sg.format(4)}], 28, memory="song",
    values=vals([("off", "OFF"), ("on", "On"), ("trn", "trn")]), note="Manual: 'This works only when using the K-25m'. Firmware 1.10 adds MIDI key trigger (system [8]) for external MIDI.")
par("song.loop", "seq", "Song loop", "boolean", "Plays the song as a loop (firmware 1.10).", [{"type": "menu", "note": sg.format(5)}], 28, memory="song")
par("song.repeats", "seq", "Part repetitions", "integer", "Times each part's pattern repeats.", [{"type": "menu", "note": "Song mode: EDIT, PTN blinking, VALUE selects part, number buttons"}], 29, memory="song", range={"min": 1, "max": 100})
# system setup (EXIT at power-on)
sy = "Hold EXIT (COMP) at power-on, button [{}], VALUE, push VALUE to save, power cycle"
menu("sys.midi_channel", "midi", "MIDI channel", "enum", "Receive channel, or omni (transmits on 1).", sy.format(1), 31, memory="global", values=vals(["off"] + [str(i) for i in range(1, 17)] + [("omni", "ONn", "receive all, transmit ch 1")]), default="1", note="Display shows C 1-16.")
menu("sys.chain", "midi", "Chain", "boolean", "Passes surplus notes to further SE-02s over MIDI Out for polyphony.", sy.format(2), 31, memory="global", default=False,
     note="Defaults read from bold values in the manual's system table: MIDI ch 1, chain off, auto off 240 min, saver off, CC out off.")
menu("sys.auto_off", "midi", "Auto off", "enum", "Power-off timer in minutes (not while USB connected).", sy.format(3), 31, memory="global", values=vals(["off", "30", "240"]), default="240")
menu("sys.saver", "midi", "Saver time", "enum", "Minutes until the LED demo.", sy.format(4), 31, memory="global", values=vals(["off", "1", "3", "10"]), default="off")
menu("sys.cc_out", "midi", "CC out", "enum", "Where panel moves are sent as CCs.", sy.format(5), 31, memory="global", values=vals([("off", "OFF"), ("usb", "USb"), ("midi", "Nid"), ("both", "U-N")]), default="off")
menu("sys.pc_out", "midi", "PC out", "enum", "Where program changes are sent (firmware 1.10).", sy.format(6), 31, memory="global", values=vals([("off", "OFF"), ("usb", "USb"), ("midi", "Nid"), ("both", "U-N")]))
menu("sys.sync", "midi", "Sync (system)", "enum", "Clock source; P-S follows the pattern/song setting (firmware 1.10).", sy.format(7), 31, memory="global", values=vals([("ps", "P-S", "pattern/song setting"), ("int", "Int"), ("midi", "Nid"), ("usb", "USb"), ("trg", "trg")]))
menu("sys.midi_key_trigger", "midi", "MIDI key trigger", "boolean", "Lets an external MIDI device control key trigger (firmware 1.10).", sy.format(8), 31, memory="global")
menu("sys.midi_thru", "midi", "MIDI thru", "boolean", "Echoes MIDI IN to MIDI OUT (firmware 1.10).", sy.format(9), 31, memory="global")
cvs = "Patch mode: COMP and PLAY lit, button [{}] + VALUE (no write needed)"
menu("sys.cv_fine", "cvin", "CV fine tune", "integer", "Pitch offset for the CV input.", cvs.format(15), 33, memory="global", range={"min": 0, "max": 255}, note="Firmware 1.04. Set key follow first, then fine tune.")
menu("sys.cv_keyfollow", "cvin", "CV key follow", "integer", "Pitch change per volt for the CV input.", cvs.format(16), 33, memory="global", range={"min": 0, "max": 255}, note="Firmware 1.04.")
ps2 = "Patch mode: COMP and PLAY lit, button [{}] + VALUE (firmware 1.10)"
menu("setup.pwm_lfo_rate", "pwm_lfo", "PWM LFO rate", "integer", "Rate of the dedicated PWM LFO.", ps2.format(7), 30, cc=116, range={"min": 0, "max": 127})
menu("setup.pwm_lfo_depth", "pwm_lfo", "PWM LFO depth", "integer", "Pulse width modulation depth of OSC 1-3 from the PWM LFO.", ps2.format(8), 30, cc=117, range={"min": 0, "max": 127})
par("common.clear", "seq", "Clear patch/pattern/song", "boolean", "Resets the selected patch to defaults, or empties the pattern or song (firmware 1.10).",
    [{"type": "menu", "note": "COMP+PLAY, NOTE+GATE or EDIT+PTN lit, then [9], VALUE twice"}], 31, memory="none")
par("seq.step_input", "seq", "Step note input", "boolean", "Enter notes from the K-25m or a MIDI keyboard from step 1 (firmware 1.10).", [{"type": "gesture", "gesture": "hold PERFORM, press NOTE", "when": "any_time"}], 26, memory="none")
par("seq.rec", "seq", "Real-time recording", "boolean", "Records notes and knob moves in real time with a metronome (OFF, N-1 to N-5 by VALUE) (firmware 1.10).",
    [{"type": "gesture", "gesture": "hold PERFORM, press START/STOP", "when": "any_time"}], 26, memory="none")
par("sys.tune_cal", "osc1", "Tuning calibration", "boolean", "Automatic tuning to correct drift from time or temperature ('Start tuning ?'). The guide advises running it twice.", [{"type": "gesture", "gesture": "patch mode, hold TRANSPOSE and push VALUE, push VALUE again", "when": "any_time"}], 31, memory="none")
par("sys.factory_reset", "seq", "Factory reset", "boolean", "Restores factory state ('rst', MANUAL to execute, 'Fin' when done, then power cycle).", [{"type": "gesture", "gesture": "hold [1] at power-on, press MANUAL", "when": "power_on"}], 10, memory="none")
par("sys.backup", "seq", "Backup / restore / update", "enum", "USB drive modes: backup ([2], buttons green), restore ([3], buttons orange) via PATCH, PATTERN and SONG folders; firmware update ([8], SE02_UPD.BIN; guide only).",
    [{"type": "gesture", "gesture": "hold [2] (backup), [3] (restore) or [8] (update) at power-on with USB connected", "when": "power_on"}], 10, memory="none", values=vals(["backup", "restore", "update"]))
par("out.volume", "out", "Volume", "continuous", "Master output and phones level.", [{"type": "rear_panel", "control": "knob"}], 6, memory="none")
par("sys.power", "out", "Power", "boolean", "Power switch.", [{"type": "rear_panel", "control": "slide_switch"}], 6, memory="none")
D["parameters"] = P

# ------------------------------------------------------------ ports
jack("jack.trig_out", "Trigger Out", "out", "trigger", "seq.trigger_out", "Trigger at the playback timing of each sequencer step. Mono cable.")
jack("jack.trig_in", "Trigger In", "in", "trigger", "seq.clock_in", "Each pulse advances the sequencer one step when Sync = trg. Mono cable.")
jack("jack.cv_in", "CV", "in", "cv", "cvin.cv", "Pitch CV, Oct/V only (Hz/V not supported), up to 10 V. Mono cable.")
jack("jack.gate_in", "Gate", "in", "gate", "cvin.gate", "Note on/off from an external device, 5-12 V (V-trig). Mono cable.", note="A user report says 5 V gates were unreliable and 12 V worked.")
jack("jack.vcf_cv", "VCF CV", "in", "cv", "vcf.cutoff_cv", "Filter cutoff CV, 1 V/oct, up to 10 V. Mono cable.")
jack("jack.ext_in", "Ext Input", "in", "audio", "mixer.ext", "Audio input to apply the filter or delay to another device. Sounds only while a gate is on.")
jack("jack.output", "Output", "out", "audio", "out.main", "Main output, 3.5 mm stereo jack (mono or stereo cable).", note="Roland calls the output stereo; the voice is mono, so both sides carry it (delay may be stereo; not stated).")
jack("jack.phones", "Phones", "out", "audio", "out.phones", "Headphones, 3.5 mm stereo.")
jack("jack.midi_in", "MIDI In", "in", "midi", "midi.din_in", "MIDI input.", connector="5-pin DIN")
jack("jack.midi_out", "MIDI Out", "out", "midi", "seq.midi_out", "MIDI output: notes, CCs (if CC Out set), clock; chain mode overflow notes.", connector="5-pin DIN")
jack("jack.usb", "USB", "in", "midi", "midi.usb_in", "Micro USB (USB 2.0, driver required): MIDI and audio to/from a computer, backup/restore drive, firmware update. Does not power the unit.", connector="micro USB")
J.append({"id": "power", "label": "Power (PSB-1U)", "location": "rear", "direction": "in", "signal": "power", "connector": "DC socket", "node": None, "function": "Supplied AC adaptor (PSB-1U per the rear panel) only; no battery or USB power."})
D["ports"] = J

# ------------------------------------------------------------ connections
con("midi.note", "pitch.note_in", "cv", note="MIDI/USB notes")
con("cvin.pitch", "pitch.note_in", "cv", note="rear CV input")
con("seq.pitch", "pitch.note_in", "cv", {"param": "seq.destination", "not_equals": "ext"}, note="sequencer notes when playing the internal voice")
con("midi.bend", "pitch.bend", "cv", amount="setup.bend_range")
con("pitch.out", "osc1.pitch", "cv", amount="control.glide", note="glide applies to all oscillators (inferred)")
con("pitch.out", "osc2.pitch", "cv", ne("osc2.range", "lo"), amount="control.glide", note="from firmware 1.11, OSC 2 at LO receives no keyboard CV")
con("pitch.out", "osc3.pitch", "cv", eq("osc3.kybd", True), amount="control.glide")
con("pitch.out", "vcf.cutoff_cv", "cv", {"any": [eq("vcf.kt_1_3", True), eq("vcf.kt_2_3", True)]}, note="1/3, 2/3 or full key tracking")
for src in ("midi.gate", "cvin.gate_out", "seq.gate"):
    con(src, "env1.gate", "gate")
    con(src, "env2.gate", "gate", eq("env2.trigger", "gate"))
con("lfo.out", "env2.gate", "gate", eq("env2.trigger", "lfo"), note="LFO retriggers the amp envelope")
con("midi.gate", "lfo.key_reset", "gate", {"param": "lfo.mode", "not_equals": "free"}, note="KEY and 1X modes restart the LFO at note-on")
con("osc1.out", "osc2.sync", "audio", eq("osc.sync", True))
con("env1.out", "osc2.fm", "cv", amount="osc.env1", note="bipolar")
con("osc3.out", "osc2.fm", "audio", amount="xmod.o3_o2")
con("osc3.out", "osc1.pw", "audio", amount="xmod.o3_pw")
con("osc3.out", "osc2.pw", "audio", amount="xmod.o3_pw")
for n in (1, 2, 3):
    con("pwm_lfo.out", f"osc{n}.pw", "cv", amount="setup.pwm_lfo_depth", note="firmware 1.10 PWM LFO; pulse waves only")
con("lfo.out", "osc1.pitch", "cv", amount="lfo.osc")
con("lfo.out", "osc2.pitch", "cv", amount="lfo.osc")
con("lfo.out", "osc3.pitch", "cv", amount="lfo.osc", confidence="inferred", note="whether LFO reaches OSC 3 is not stated")
con("osc1.out", "mixer.osc1", "audio", amount="mixer.osc1")
con("osc2.out", "mixer.osc2", "audio", amount="mixer.osc2")
con("osc3.out", "mixer.osc3", "audio", amount="mixer.osc3")
con("noise.out", "mixer.noise", "audio", amount="mixer.noise")
con("vca.out", "mixer.feedback", "audio", amount="mixer.feedback", note="post-VCA, pre-delay")
con("mixer.out", "vcf.in", "audio")
con("env1.out", "vcf.cutoff_cv", "cv", amount="vcf.contour", note="polarity by vcf.polarity; overall depth by setup.contour_depth")
con("midi.velocity", "vcf.cutoff_cv", "cv", amount="setup.contour_depth", confidence="speculative",
    note="Guide and MusicRadar say velocity controls the filter contour; the MIDI chart says velocity is not recognised")
con("osc2.out", "vcf.cutoff_cv", "audio", amount="xmod.o2_filter")
con("lfo.out", "vcf.cutoff_cv", "cv", amount="lfo.filter")
con("midi.aftertouch", "vcf.cutoff_cv", "cv", amount="setup.vcf_at")
con("midi.modwheel", "modwheel.in", "cv", amount="setup.mod_depth")
con("lfo.out", "osc1.pitch", "cv", amount="setup.lfo_at", note="aftertouch raises LFO depth to the oscillators (depth by setup.lfo_at)")
con("modwheel.lfo", "osc1.pitch", "cv", ne("lfo.mwhl_osc", "off"), amount="control.whl_mix", note="LFO side; depth full or half by MWHL OSC; applies to all oscillators (inferred)")
con("modwheel.lfo", "vcf.cutoff_cv", "cv", ne("lfo.mwhl_fil", "off"), amount="control.whl_mix", note="LFO side; depth full or half by MWHL FIL")
con("modwheel.xmod", "vcf.cutoff_cv", "cv", eq("xmod.to_mw", "a"), amount="control.whl_mix", note="wheel adds OSC 2 to cutoff modulation")
con("modwheel.xmod", "osc2.fm", "cv", eq("xmod.to_mw", "b"), amount="control.whl_mix", note="wheel adds OSC 3 to OSC 2 modulation")
con("modwheel.xmod", "osc1.pw", "cv", eq("xmod.to_mw", "c"), amount="control.whl_mix", note="wheel adds OSC 3 to pulse width modulation (OSC 1 and 2)")
con("vcf.out", "vca.in", "audio")
con("env2.out", "vca.cv", "cv", amount="setup.patch_volume")
con("vca.out", "delay.in", "audio")
con("vca.out", "out.in", "audio", note="dry signal")
con("delay.out", "out.in", "audio", amount="delay.amount")
SQ = {"any": [eq("seq.sync", "midi"), eq("seq.sync", "usb")]}
con("midi.clock", "lfo.clock", "clock", {"all": [{"any": [eq("lfo.sync", "l"), eq("lfo.sync", "ld")]}, SQ]})
con("midi.clock", "delay.clock", "clock", {"all": [{"any": [eq("lfo.sync", "d"), eq("lfo.sync", "ld")]}, SQ]})
con("midi.clock", "seq.clock_in", "clock", {"any": [eq("seq.sync", "midi"), eq("seq.sync", "usb")]})
con("midi.note", "seq.key_in", "cv", ne("seq.key_trigger", "off"), note="keys start (and with trn, transpose) the sequence")
D["connections"] = C

D["indicators"] = [
    {"id": "display", "module": "seq", "label": "3-digit LED display", "kind": "display", "function": "Patch, pattern, tempo and values; dot and blinking show an edited patch."},
    {"id": "gate_led", "module": "env2", "label": "Gate LED", "kind": "led", "function": "Lit while a note or gate is on."},
    {"id": "tempo_led", "module": "seq", "label": "Tempo LED", "kind": "led", "function": "Beside the VALUE knob; blinks with the sequencer tempo."},
    {"id": "button_leds", "module": "seq", "label": "Button LEDs", "kind": "led", "function": "Function, bank and step buttons light or blink to show modes, steps, octave shift, backup (green) and restore (orange) states."},
]
D["behaviours"] = [
    {"id": "b01", "name": "Presets are read-only", "applies_to": ["seq"], "rule": "Banks A, B and C (384 patches) cannot be overwritten; writes go to USER (128)."},
    {"id": "b02", "name": "Pattern belongs to a patch", "applies_to": ["seq"], "rule": "A pattern is saved with the selected patch; song parts set pattern, repeats and patch."},
    {"id": "b03", "name": "Key tracking combinations", "applies_to": ["vcf"], "rule": "1/3 and 2/3 switches add: neither = none, one = 1/3 or 2/3, both = full."},
    {"id": "b04", "name": "Decay as release", "applies_to": ["env1", "env2"], "rule": "There is no release knob; REL sets whether decay also sets release for both envelopes, the amp envelope only, or neither."},
    {"id": "b05", "name": "Pulse width modulation needs pulse waves", "applies_to": ["osc1", "osc2"], "rule": "O3-PW1,2 (and mod wheel XMOD C) only affect OSC 1/2 when they are on square or pulse waves."},
    {"id": "b06", "name": "OSC 3 as modulator", "applies_to": ["osc3"], "rule": "Set OSC 3 to LO and KYBD off for a free modulation source; it is the source for O3-O2 and O3-PW."},
    {"id": "b07", "name": "Feedback excludes delay", "applies_to": ["mixer"], "rule": "Feedback takes the voice before the delay."},
    {"id": "b08", "name": "Edits lost on patch change", "applies_to": ["seq"], "rule": "Unsaved patch or pattern edits are lost on power-off or when another is selected."},
    {"id": "b09", "name": "Pitch calibration", "applies_to": ["osc1", "osc2", "osc3"], "rule": "Pitch can drift with time or temperature; run automatic tuning (TRANSPOSE + VALUE). The guide advises warming up and running it twice."},
    {"id": "b13", "name": "Master tune not saved", "applies_to": ["osc1"], "rule": "TUNE is a master tune for all oscillators and is not stored in patches, so patches recall relative tuning only."},
    {"id": "b15", "name": "Review quirks (SOS)", "applies_to": ["osc2", "osc3", "env1", "env2", "vcf"], "rule": "Before firmware 1.11 OSC 2 always tracked the keyboard; OSC 3's lowest LO rate is too high for slow PWM; fastest attack/release can click; slight oscillator bleed at zero mixer level; audible parameter stepping over MIDI; cutoff floor about 50 Hz.", "confidence": "stated"},
    {"id": "b17", "name": "Ext input needs a gate", "applies_to": ["mixer", "vca"], "rule": "External audio is heard only while a gate is on, because it passes through the VCA (Roland FAQ)."},
    {"id": "b18", "name": "OSC 2 at LO (1.11)", "applies_to": ["osc2"], "rule": "From firmware 1.11, OSC 2 at LO ignores the keyboard and its FINE knob becomes a coarse tune, so it can run as a free modulator. Older LO patches may need retuning."},
    {"id": "b19", "name": "Pure analogue path", "applies_to": ["delay"], "rule": "Everything except the delay is analogue; with delay AMOUNT at 0 the signal stays analogue."},
    {"id": "b16", "name": "One-shot LFO", "applies_to": ["lfo"], "rule": "In 1X mode the LFO runs one cycle per note, starting at the midpoint of its range (SOS)."},
    {"id": "b14", "name": "Clock sync chain", "applies_to": ["lfo", "delay"], "rule": "LFO/delay MIDI sync only works when the sequencer Sync setting is MIDI IN or USB."},
    {"id": "b10", "name": "Chain mode", "applies_to": ["midi"], "rule": "With chain on, notes beyond one pass through MIDI Out to further SE-02s."},
    {"id": "b11", "name": "System settings need power cycle", "applies_to": ["midi"], "rule": "System setup values are saved with VALUE and apply after restarting."},
    {"id": "b12", "name": "Trigger-in stepping", "applies_to": ["seq"], "rule": "With sync = trg each pulse advances one step, so the external trigger pattern sets the rhythm."},
]
D["example_patches"] = [
    {"id": "o2_filter_fm", "name": "OSC 2 to filter", "source": "guide p16", "settings": {"mixer.osc2": 0, "mixer.osc3": 0, "osc2.wave": "triangle", "osc2.range": "lo"},
     "description": "Dark low-pass sound; OSC 2 at LO range sweeps the filter as O2-Filter is raised. Guide says 'sine'; OSC 2 has no sine, so triangle is used.", "confidence": "inferred"},
    {"id": "o3_pwm", "name": "OSC 3 pulse width modulation", "source": "guide p16-17", "settings": {"osc1.wave": "square", "osc3.range": "lo", "osc3.wave": "saw", "osc2.wave": "square"},
     "description": "Square on OSC 1, OSC 3 at LO on a rising saw, raise O3-PW1,2; add OSC 2 square slightly detuned for a chorus-like PWM.", "confidence": "stated"},
    {"id": "sync_sweep", "name": "Oscillator sync", "source": "guide p15", "settings": {"osc1.wave": "saw", "osc2.wave": "saw", "osc.sync": True},
     "description": "Both saws, detune OSC 2, then switch sync on and off to compare.", "confidence": "stated"},
    {"id": "noise_waves", "name": "Noise textures", "source": "guide p17", "settings": {"mixer.osc1": 0, "mixer.osc2": 0, "mixer.osc3": 0, "mixer.noise": 10},
     "description": "Noise only, shaped with filter and slow attack/release for ocean or wind effects.", "confidence": "stated"},
]
D["midi"] = {
    "receives": [{"message": "note_on"}, {"message": "note_off"}, {"message": "pitch_bend"}, {"message": "channel_aftertouch"},
                 {"message": "control_change", "note": "CC 0 bank (0-4: A-D, User), 1 modulation, 7 volume, 64 hold, plus patch CCs"},
                 {"message": "program_change", "note": "0-127"}, {"message": "sysex"}, {"message": "clock"}, {"message": "start"}, {"message": "continue"}, {"message": "stop"},
                 {"message": "all_sound_off"}, {"message": "reset_all_controllers"}, {"message": "all_notes_off"}, {"message": "omni/mono/poly mode", "note": "treated as all notes off"}, {"message": "active_sensing"}],
    "transmits": [{"message": "note_on", "note": "with velocity"}, {"message": "note_off"}, {"message": "control_change", "note": "patch CCs when CC Out is set"}, {"message": "sysex"},
                  {"message": "clock"}, {"message": "continue"}, {"message": "stop"}, {"message": "program_change", "note": "when PC Out is set (firmware 1.10)"}, {"message": "all_sound_off", "note": "when MIDI goes offline"}, {"message": "all_notes_off", "note": "when MIDI goes offline"}, {"message": "active_sensing"}],
    "velocity_received": False, "velocity_note": "MIDI chart (v1.00): note-on velocity transmitted, not recognised. The guide and MusicRadar say velocity controls the filter contour (no velocity to amp).",
    "thru": True, "thru_note": "Soft MIDI thru (system [9]) from firmware 1.10.", "usb": "USB MIDI and USB audio (driver required)", "cc_map": CC,
    "cc_map_note": "From the CC chart in the guide (firmware 1.04). CC 27/28 'OSC FINE 1/2' mapped to the OSC 2/3 fine knobs (inferred). No CC for master tune, sequencer or system settings.",
    "channel_note": "OFF, 1-16 or ONn (receive all, transmit on 1). MIDI Out sends notes and control changes.",
    "mode": "Mode 4 (omni off, mono)",
}
D["specifications"] = {
    "voices": 1, "oscillators": "3 analogue VCOs, 6 waves each, LO/32'-2' ranges, temperature-stabilised, auto-tune", "filter": "24 dB/oct ladder low pass",
    "noise": "white", "envelopes": "2 x ADS (decay as release by switch), about 10 ms to 10 s (panel scale; SOS measured about 14 s maximum)", "lfo": "1 digital LFO, 9 waves, MIDI-syncable; plus triangle PWM LFO (firmware 1.10)",
    "effects": "digital delay, MIDI-syncable, with analogue bypass", "filter_range": "cutoff and self-oscillation bottom out at about 50 Hz (SOS)", "tuning": "analogue VCOs with CV correction: 9-point calibration per oscillator stored in EPROM, interpolated about 500 times a second; no trimmers",
    "delay_time": "about 20 ms to 1.0 s unsynced", "envelope_update": "2 ms control update (designer)", "usb_audio": "24-bit, 44.1/48/88.2/96/192 kHz (channel count not stated)",
    "gate_input": "5-12 V", "cv_input_max": "10 V (CV and VCF CV)",
    "sequencer": "16 steps, 128 patterns, 16 songs of up to 16 parts; tempo 40-300",
    "memory": "512 presets (A-D, firmware 1.10; 384 before) + 128 user patches", "power": "PSB-1U AC adaptor (9 V DC per SOS); current draw 2 A", "dimensions_mm": {"width": 300, "depth": 128, "height": 46},
    "weight_kg": 0.95, "weight_note": "excluding AC adaptor", "connectors": "3.5 mm jacks (mono cables for trigger and CV/gate inputs); 5-pin DIN MIDI in/out; micro USB 2.0",
    "accessories": "AC adaptor, owner's manual, 'Using the unit safely' leaflet", "options": "K-25m keyboard unit, DK-01 Boutique dock", "firmware": "1.11 (latest, June 2018)",
    "cv_input": "Oct/V (Hz/V not supported)", "chain": "up to 3 units reliable (Roland FAQ)",
}
D["omitted_from_source"] = ["essay on MIDI history", "Commodore VIC-20 note", "author's philosophy and experiment prose", "Sound Synthesis Memo blank panel sheets"]
D["not_in_source"] = ["master tune and fine ranges in cents or semitones (not found online)", "LFO square 1 width (assumed 50%)",
                      "LFO rate range in Hz (not found online)",
                      "ext input and output levels", "whether glide and LFO reach OSC 3 when KYBD is off",
                      "list of preset patch names", "USB audio channel count", "sysex map", "trigger in/out voltage and pulse length", "LFO sync divisions and delay sync divisions"]
D["source_inconsistencies"] = [
    "OSC 1 tuning: owner's manual says TUNE is a master tune for OSC 1-3, not stored in patches; the guide says it 'tunes Oscillator 1's pitch'.",
    "OSC fine: owner's manual gives FINE knobs on OSC 2 and 3 only; the CC chart names 'OSC FINE 1' (CC 27) and 'OSC FINE 2' (CC 28).",
    "Waveforms: owner's manual lists triangle, triangle+saw (OSC 1/2), reverse saw (OSC 3), saw, pulse 1 (square), pulse 2 (wider), pulse 3 (narrower); the guide calls the second wave 'narrow triangle' and treats square, pulse 1 (wide) and pulse 2 (narrow) as three separate items.",
    "LFO waves: owner's manual lists nine (adds triangle and saw); the guide lists seven, while its introduction says nine.",
    "Contour depth (patch setup [5]): owner's manual says 'depth of the CONTOUR knob's effect'; the guide says velocity is routed to filter contour by default. The MIDI chart says velocity is not received.",
    "Velocity: MIDI chart marks note-on velocity as transmitted but not recognised.",
    "REL switch: panel has 2, 1,2 and OFF; the owner's manual describes only 1,2 and 2.",
    "Height: owner's manual 46 mm (1-13/16 in); guide 45 mm (1-3/4 in).",
    "Cutoff: guide says clockwise lowers the cutoff; the owner's manual does not say, and the usual direction (clockwise opens) is assumed.",
    "O3-O2: both sources say OSC 3 modulates 'the OSC 2 waveform'; the XMOD section calls these routes frequency modulation. The guide's body text also calls it 'O3-FILTER'.",
    "Song key trigger: the owner's manual note 'This works only when using the K-25m' is placed beside it without saying which value it applies to.",
    "Firmware: MIDI chart (firmware 1.04) shows CCs transmitted; the guide says Boutique CC transmission arrived with firmware 1.10.",
    "Guide: 'two SE-02 modules ... a single synth with 8 notes of polyphony'; two monophonic units give two notes.",
    "Guide: headphone note mentions a speaker output; the SE-02 has none.",
    "Guide: 'Sustain is the time the envelope takes...'; sustain is a level. Amp envelope attack/decay text in the guide copies the filter wording; the owner's manual uses 'volume'.",
    "Guide: performance table heads the scale row [1]-[16]; the owner's manual says [1]-[6].",
    "Velocity: MIDI chart says note-on velocity is not recognised; the guide and MusicRadar say velocity controls the filter contour.",
    "Envelope range: panel scale and MusicRadar give about 10 s maximum; Sound On Sound measured about 14 s for attack, decay and release.",
    "Price: CDM gives US$/EUR 499 at announcement; MusicRadar EUR 595 at review; SOS and MusicRadar GBP 509.",
    "Power: owner's manual says AC adaptor; SOS says a 9 V DC supply (the PSB-1U is an AC adaptor with DC output).",
    "Owner's manual and launch material list 384 presets; firmware 1.10 adds bank D (512). CC 0 values: 0-3 (A, B, C, User) in the v1.00 chart, 0-4 (A-D, User) in the 1.11 chart.",
    "Velocity: the 1.11 MIDI chart still marks velocity as not recognised, while the v1.11 guide still says velocity drives the filter contour.",
    "OSC 2 and keyboard: SOS says OSC 2 cannot be disconnected from the keyboard; from firmware 1.11 OSC 2 at LO gets no keyboard CV.",
    "Roland's FAQ mentions a built-in mono speaker active when no output is used, and says there are no ties; the SE-02 manual and specs list no speaker, and firmware 1.10 added ties. The FAQ appears to mix in other Boutique answers or predate 1.10.",
    "Gate input: Roland gives 5-12 V; a user report says 5 V gates did not work reliably and 12 V did.",
    "MusicRadar: key transpose works only with the K-25m, not over MIDI; firmware 1.10 added MIDI key trigger.",
    "Guide: LFO MWHL described as one switch; the panel has two (OSC and FIL), matching CCs 106 and 107. The owner's manual describes it as one [MWHL] switch too.",
]
D["modelling_gaps"] = [
    {"topic": "Sources", "detail": "Owner's manual is primary, with Roland's v1.10 addendum and MIDI chart; the guide fills the CC list; reviews add measured behaviour."},
    {"topic": "Firmware", "detail": "Modelled at 1.11 with the 1.10 additions (PWM LFO, song loop, system [6]-[9], clear, recording, tie, bank D)."},
    {"topic": "Mod wheel routing", "detail": "Wheel LFO depth shown as a connection to OSC 1 pitch and cutoff only; it presumably reaches all oscillators. XMOD C shown to OSC 1 PW only."},
    {"topic": "Velocity", "detail": "Velocity to contour modelled as speculative because the MIDI chart and reviews disagree."},
    {"topic": "Aftertouch to LFO", "detail": "Modelled as a second LFO-to-pitch connection with setup.lfo_at as the amount (shown to OSC 1 only)."},
    {"topic": "Glide", "detail": "Glide modelled as the amount on pitch-to-oscillator connections; sequencer step glide is separate."},
    {"topic": "Envelope release", "detail": "REL 'off' assumed to give an instant release."},
    {"topic": "Sequencer note path", "detail": "Sequencer feeds the internal voice unless destination is external; external output goes via MIDI Out."},
    {"topic": "Panel counts", "detail": "Counted from small panel figures; check against the hardware."},
]

with open("/mnt/user-data/outputs/roland-se-02_synth.json", "w", encoding="utf-8") as fh:
    json.dump({k: D[k] for k in ORDER}, fh, indent=2, ensure_ascii=False)
    fh.write("\n")
print("written", len(M), "modules", len(P), "parameters", len(J), "ports", len(C), "connections", len(CC), "CCs")
