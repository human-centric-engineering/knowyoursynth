#!/usr/bin/env python3
"""Assemble the Moog Mother-32 and Behringer Crave device files (schema 0.13.0).

The Crave is Behringer's take on the Mother-32 layout: same voice (1 VCO saw/pulse, noise/ext mixer,
24 dB ladder LP/HP filter, AD(S) envelope, VCA ON/EG, square/triangle LFO, VC mixer, mult, assignable
output), 13-key pad keyboard and 32-step / 64-pattern sequencer. Both files use the same module, node,
parameter and jack ids so they can be compared directly; differences are listed in each file.

  Mother-32: Moog Mother-32 User Manual Version 2 (2020, firmware 2.0 features).
  Crave:     Behringer CRAVE Quick Start Guide V 4.0 (2023); 3340 VCO, sustain level knob, arpeggiator,
             MIDI out/thru, USB MIDI, poly chain, SysEx. The QSG does not describe the patchbay normals,
             so Mother-32 normals are applied to the Crave and marked inferred.

build(kind) writes one file per kind. manual_ref values are printed page numbers (Crave: QSG page,
English text; panel numbers in brackets).
"""
import json

U10 = {"min": 0, "max": 10, "note": "unnumbered tick scale; 0-10 used as a relative scale"}
BI = {"min": -5, "max": 5, "note": "unnumbered tick scale; centre detent position"}
ASSIGN = [("accent", "Accent", "0 to +5 V filtered pulse on accented steps"), ("clock", "Sequencer clock", "0 to +5 V, one pulse per step"), ("clock2", "Clock / 2"), ("clock4", "Clock / 4"),
          ("step_ramp", "Step ramp", "-5 to +5 V rising across the pattern"), ("step_saw", "Step saw", "-5 to +5 V falling across the pattern"),
          ("step_tri", "Step triangle", "alternates rising and falling each pattern run"), ("step_random", "Step random", "random -5 to +5 V per step"), ("step1_trig", "Step 1 trigger"),
          ("velocity", "MIDI velocity", "-5 to +5 V"), ("pressure", "MIDI channel pressure", "-5 to +5 V"), ("bend", "MIDI pitch bend", "-5 to +5 V"), ("cc1", "MIDI CC 1"), ("cc2", "MIDI CC 2"),
          ("cc4", "MIDI CC 4"), ("cc7", "MIDI CC 7")]


def build(kind):
    MG = kind == "m32"
    D = {"schema_version": "0.13.0"}
    M, P, J, C = [], [], [], []
    CC = {}

    def mod(id, type, name, section, desc, inputs, outputs, props=None):
        m = {"id": id, "type": type, "name": name, "panel_section": section, "description": desc}
        if props:
            m["properties"] = props
        m.update({"inputs": inputs, "outputs": outputs})
        M.append(m)

    def par(id, module, label, kind_, fn, access, ref, memory="none", **kw):
        p = {"id": id, "module": module, "label": label, "kind": kind_, "manual_ref": ref}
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

    def knob(id, module, label, fn, ref, **kw):
        kw.setdefault("panel_scale", U10)
        par(id, module, label, "continuous", fn, [{"type": "panel", "control": "knob"}], ref, **kw)

    def switch(id, module, label, fn, ref, values, **kw):
        par(id, module, label, "enum", fn, [{"type": "panel", "control": "toggle_switch"}], ref, values=values, **kw)

    def btn(id, module, label, fn, ref, how=None, kind_="boolean", **kw):
        a = {"type": "panel", "control": "push_button"}
        if how:
            a["note"] = how
        par(id, module, label, kind_, fn, [a], ref, **kw)

    def setup(id, module, label, kind_, fn, how, ref, **kw):
        par(id, module, label, kind_, fn, [{"type": "panel", "control": "push_button", "note": how}], ref, memory="global", **kw)

    def vals(xs):
        return [{"value": x} if isinstance(x, str) else {"value": x[0], "label": x[1], **({"meaning": x[2]} if len(x) > 2 else {})} for x in xs]

    def jin(id, label, sig, node, fn, num=None, **kw):
        j = {"id": id, "label": label, "location": "patch_in", "direction": "in", "signal": sig, "connector": "3.5 mm", "node": node, "function": fn}
        if num:
            j["panel_number"] = num
        j.update(kw)
        J.append(j)

    def jout(id, label, sig, node, fn, num=None, **kw):
        j = {"id": id, "label": label, "location": "patch_out", "direction": "out", "signal": sig, "connector": "3.5 mm", "node": node, "function": fn}
        if num:
            j["panel_number"] = num
        j.update(kw)
        J.append(j)

    def con(frm, to, sig, when=None, broken_by=None, **kw):
        c = {"id": f"c{len(C) + 1:02d}", "from": frm, "to": to, "signal": sig}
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

    R = (lambda m, c: m) if MG else (lambda m, c: c)   # page reference chooser
    INF = {} if MG else {"confidence": "inferred"}

    # ---------------------------------------------------------------- device
    if MG:
        D["device"] = {"id": "moog-mother-32", "manufacturer": "Moog Music Inc. (Asheville, NC, USA)", "model": "Mother-32",
                       "category": "Semi-modular analogue monosynth with 32-step sequencer, 60 HP Eurorack format, 32-point patchbay",
                       "based_on": "Moog original (2015), the first of the Moog Eurorack-format semi-modulars; classic Moog ladder filter. Copied in layout and function by the Behringer Crave.",
                       "sources": [{"id": "manual", "title": "Mother-32 User Manual Version 2", "kind": "user_manual", "file": "Mother_32_Users_Manual.pdf", "pages": 73,
                                    "note": "©2020; covers firmware 2.0 features (Step Address CV, analog clock PPQN). Panel overview read from page images; preset patch sheets (pages 64-66) are graphics and not transcribed."},
                                   {"id": "sos", "title": "Sound On Sound: Moog Mother-32 review (Gordon Reid, January 2016)", "kind": "other", "url": "https://www.soundonsound.com/reviews/moog-mother-32",
                                    "note": "Moog's nominal EG times (attack 1.25-3000 ms, decay/release 1.25-7000 ms); early-unit LFO leak; prices."}],
                       "launch": {"announced": "2015 (shown at AES New York)", "price_gbp": 499, "price_usd": 599, "confidence": "stated"}}
    else:
        D["device"] = {"id": "behringer-crave", "manufacturer": "Behringer (Music Tribe)", "model": "CRAVE",
                       "category": "Semi-modular analogue monosynth with 3340 VCO, ladder filter, 32-step sequencer, arpeggiator and 16-voice poly chain; 33-point patchbay",
                       "based_on": "Mother-32 style layout and feature set (see moog-mother-32): same VCO, mixer, filter, envelope, VCA, LFO, VC mixer, mult and assignable output; adds a 3340-based VCO, sustain level control, arpeggiator, MIDI out/thru, USB MIDI and poly chaining.",
                       "sources": [{"id": "manual", "title": "Behringer CRAVE Quick Start Guide V 4.0", "kind": "user_manual", "file": "BEHRINGER_CRAVE_MANUAL.pdf", "pages": 40,
                                    "note": "©2023, multilingual; English controls (pp. 18-21), getting started (42-43), sequencer (60-62), poly chain and SysEx (64-67) and specifications (70-73). Panel graphic, DIP switch chart and default patch sheet read from page images."},
                                   {"id": "qsg_cn", "title": "Behringer CRAVE Quick Start Guide (Chinese edition, via manuals.plus)", "kind": "other", "url": "https://manuals.plus/m/e9064af64cefa6882668eac98d37bf604b8a0bc51f645a52f85a6a5cb7987191",
                                    "note": "Includes a MIDI implementation table not in V 4.0: CC 5 glide time, 12 tempo, 50/51/52 attack/decay/sustain, 65 glide on/off, 123 all notes off, aftertouch, clock/start/stop/continue (data bytes in hex)."},
                                   {"id": "release_notes", "title": "Release Notes BE P0DPX CRAVE v1.1.3 (14 Oct 2021)", "kind": "other",
                                    "url": "https://cdn.mediavalet.com/aunsw/musictribe/GzH-LPbT2kKFDAIeA9UyCA/BfbCRAtf_0Gn1dxwtZGaBA/Original/Release-Notes_BE_P0DPX_CRAVE_v.1.1.3.pdf", "note": "Fixes only."},
                                   {"id": "gearnews", "title": "Gearnews: Behringer Crave new videos and sound demo (April 2019)", "kind": "other", "url": "https://www.gearnews.com/behringer-crave-new-videos-and-sound-demo/",
                                    "note": "Same sequencer as the MS-101 and Odyssey; patchbay layout matches the Mother-32; 3340 VCO and Model D-style ladder filter."},
                                   {"id": "musicradar", "title": "MusicRadar: NAMM 2019 Behringer Crave", "kind": "other", "url": "https://www.musicradar.com/news/namm-2019-video-behringers-crave-is-a-dollar199-semi-modular-synth-that-could-could-redefine-the-budget-market",
                                    "note": "Announced January 2019 at a $199 target price."}],
                       "firmware_history": [{"version": "1.1.3", "date": "2021-10-14", "note": "Fixes: stored pattern did not refresh immediately while playing; random step voltages missing for 9, 17 or 25-step sequences.", "confidence": "stated"}],
                       "launch": {"announced": "2019-01 (NAMM)", "price_usd": 199, "confidence": "stated"}}
    D["architecture"] = {
        "synthesis": "subtractive", "synthesis_note": "One VCO (saw or pulse) mixed with noise or external audio, 24 dB/oct ladder filter (low or high pass), VCA with envelope or ON, plus LFO and patchable utilities.",
        "signal_path": "analogue", "signal_path_note": "Analogue VCO, mixer, VCF, EG, VCA and LFO; digital keyboard, sequencer, MIDI-to-CV and assignable output.",
        "voices": 1, "polyphony_mode": "monophonic" if MG else "monophonic; up to 16 units poly-chained",
        "poly_chain_max_units": None if MG else 16, "patch_memory": False,
        "patch_memory_note": "No sound memory. 64 sequencer patterns (8 banks x 8)" + (" with per-pattern swing and timing; setup settings remembered at power down." if MG else "; configuration via SynthTool, SysEx or the setting mode."),
        "semi_modular": True,
        "panel_counts": ({"knobs": 14, "switches": 9, "buttons": 21, "patch_points": 32, "patch_in": 18, "patch_out": 14} if MG else
                         {"knobs": 15, "switches": 10, "buttons": 21, "patch_points": 33, "patch_in": 18, "patch_out": 15}),
        "panel_counts_note": ("Knobs: FREQUENCY, PULSE WIDTH, MIX, CUTOFF, RESONANCE, GLIDE, VCO MOD AMOUNT, TEMPO/GATE LENGTH, LFO RATE, VCF MOD AMOUNT, ATTACK, DECAY, VC MIX, VOLUME (14) plus calibration trimmers; switches VCO WAVE, VCO MOD SOURCE, VCO MOD DEST, LFO WAVE, VCF MODE, VCF MOD SOURCE, VCF MOD POLARITY, SUSTAIN, VCA MODE; 13 pads, KB/STEP arrows, HOLD/REST, RESET/ACCENT, SHIFT, PATTERN, RUN/STOP. Counts from the panel overview; treat as approximate."
                              if MG else "From the numbered panel graphic: knobs 1, 2, 4, 6, 8, 10, 12, 14, 16, 17, 18, 20, 22, 23, 24 (15) ; switches 3, 5, 7, 9, 11, 13, 15, 19, 21 plus rear POWER; buttons 25-28, 31-36 and 13 keys (30); patch points 40-72. Treat as approximate."),
        "summary": "VCO (saw or pulse) and noise (or EXT AUDIO) -> MIX -> ladder VCF (LP or HP) -> VCA (EG or ON) -> VOLUME -> output. Keyboard/sequencer/MIDI pitch and gate drive the VCO and EG; LFO or EG modulate VCO pitch or pulse width and VCF cutoff. Patchbay utilities: VC mixer, mult, assignable output.",
    }

    # ---------------------------------------------------------------- modules
    mod("midi", "midi_to_cv", "MIDI input", "midi in" + ("" if MG else " / rear"), ("5-pin DIN MIDI in: notes, pitch bend, velocity, channel pressure, CC 1/2/4/5/7/64/65, program change, clock and start/stop/continue." if MG else
        "5-pin DIN MIDI in and out/thru plus class-compliant USB MIDI: notes, pitch bend (0-12 semitones), velocity (accent threshold), channel pressure, CC 1/2/4/7, clock, SysEx."),
        ["midi.din_in"] + ([] if MG else ["midi.usb_in"]), ["midi.notes", "midi.bend", "midi.velocity", "midi.pressure", "midi.cc", "midi.clock"] + ([] if MG else ["midi.out"]))
    mod("seq", "sequencer", "Keyboard and sequencer", "sequencer", "13-pad one-octave keyboard (8 octaves) and 32-step monophonic sequencer with 64 pattern locations (8 banks x 8): per-step note, gate length, rest, accent, glide, ratchet (1-4); swing; KB and STEP modes; playback order"
        + (" forward, reverse, pendulum or random." if MG else " forward or reverse; arpeggiator with 8 orders."), ["seq.notes", "seq.clock", "seq.run", "seq.reset", "seq.hold"],
        ["seq.pitch", "seq.gate", "seq.accent", "seq.step_cv"], {"steps": 32, "patterns": 64, "banks": 8})
    mod("glide", "slew_limiter", "Glide", "glide" if MG else "utility", "Portamento on keyboard, MIDI and sequencer notes (per-step glide on/off in patterns).", ["glide.in"], ["glide.out"])
    mod("clock", "gate_logic", "Clock / tempo", "tempo", "Internal clock (TEMPO knob" + (", 20-300 BPM)" if MG else ")") + ", MIDI clock or analog clock at the TEMPO input; clock division in 24 values (dotted, triplet, straight).",
        ["clock.tempo_in", "clock.midi"], ["clock.out"])
    mod("vco", "oscillator", "VCO", "oscillator (vco)", ("Moog VCO: sawtooth or pulse (PW 2-98%), FREQUENCY +/-1 octave; 1V/oct input sweeps 8 Hz-8 kHz; linear FM input." if MG else
        "3340-based VCO: reverse sawtooth or pulse (PW 5-95%), FREQUENCY +/-1 octave; 8.176 Hz-8.372 kHz; 1V/oct and FM inputs."),
        ["vco.pitch", "vco.ext_1voct", "vco.lin_fm", "vco.pw_mod", "vco.freq_mod"], ["vco.saw", "vco.pulse", "vco.wave"], {"waveforms": ["sawtooth" if MG else "reverse sawtooth", "pulse"], "chip": None if MG else "3340"})
    mod("vcomod", "attenuator", "VCO modulation", "vco mod" if MG else "oscillator (vco)", "VCO MOD SOURCE selects EG (normalled; replaced by the VCO MOD input) or LFO; VCO MOD AMOUNT scales it; VCO MOD DEST sends it to pulse width or frequency.",
        ["vcomod.eg", "vcomod.lfo"], ["vcomod.out"])
    mod("noise", "noise", "Noise", "mix", "White noise generator, normalled to the clockwise side of the MIX control.", [], ["noise.out"], {"colour": "white"})
    mod("mix", "mixer", "Mixer", "mix" if MG else "oscillator (vco)", "AC-coupled voltage-controlled crossfade between the selected VCO wave and noise or EXT AUDIO; MIX CV input summed with the knob.", ["mix.vco", "mix.ext", "mix.cv"], ["mix.out"])
    mod("vcf", "filter", "VCF", "vcf" if MG else "filter (vcf)", "Moog-style 24 dB/oct ladder filter: resonant low pass or non-resonant high pass; cutoff 20 Hz-20 kHz; self-oscillates above about 3 o'clock" + (" (LP)." if MG else "."),
        ["vcf.in", "vcf.cutoff_cv", "vcf.res_cv", "vcf.mod"], ["vcf.out"], {"modes": ["lowpass", "highpass"], "slope_db_oct": 24, "self_oscillation": True, "range_hz": [20, 20000]})
    mod("eg", "envelope", "EG", "eg" if MG else "envelope", ("Attack/decay envelope with SUSTAIN switch (holds at maximum while the gate is high); output 0 to +7.5 V." if MG else
        "Attack, decay and sustain level with SUSTAIN on/off switch; A 2 ms-3 s, D 2 ms-5 s; output 0 to +8 V."), ["eg.gate"], ["eg.out"], {"stages": "AD with sustain switch" if MG else "ADS with sustain switch"})
    mod("vca", "vca", "VCA", "vca" if MG else "output (vca)", "VCA driven by the EG or held ON; VCA CV input summed; VOLUME after the VCA feeds the VCA output and the main/headphone output.", ["vca.in", "vca.cv"], ["vca.out"])
    mod("lfo", "lfo", "LFO", "lfo" if MG else "modulation", ("Triangle and square LFO, about 0.1-350 Hz (to 600 Hz with CV); selected wave goes to the VCO and VCF mod source switches." if MG else
        "Triangle and square LFO, 0.1-350 Hz; LED shows the rate; selected wave goes to the VCO and VCF mod source switches."), ["lfo.rate_cv"], ["lfo.tri", "lfo.sq", "lfo.wave"], {"rate_hz": [0.1, 350]})
    mod("vcmix", "mixer", "VC mixer", "vc mix" if MG else "utility", "DC-coupled voltage-controlled mixer/attenuator, not connected to the synth voice: MIX 1 (normalled to 0 V) and MIX 2 (normalled to +5 V) crossfaded by the VC MIX knob plus VC MIX CTRL CV. Works as a voltage source (0 to +5 V), attenuator, VCA or mixer.",
        ["vcmix.in1", "vcmix.in2", "vcmix.ctrl"], ["vcmix.out"], {"in1_normal_v": 0, "in2_normal_v": 5})
    mod("mult", "mult", "Multiple", "patchbay", "Buffered splitter: MULT input to two outputs (CV splitter, not a mixer).", ["mult.in"], ["mult.out1", "mult.out2"])
    mod("assign", "modulation_bus", "Assignable output", "patchbay", "One of 16 sources (accent, clocks, step CVs, step 1 trigger, MIDI velocity, pressure, bend, CC 1/2/4/7).", ["assign.clock", "assign.seq", "assign.midi"], ["assign.out"])
    mod("out", "output", "Output", "rear" if MG else "patchbay", ("1/4 inch AUDIO OUT / headphone jack (mono signal on both ears)." if MG else "3.5 mm VCA/LINE output (max +8 dBu) and 3.5 mm TRS PHONES output."), ["out.in"], ["out.line"] + ([] if MG else ["out.phones"]))
    if not MG:
        mod("arp", "arpeggiator", "Arpeggiator", "sequencer", "Arpeggiates held keyboard or MIDI notes at the TEMPO rate; 8 orders; hold mode; gate length with SHIFT + TEMPO.", ["arp.notes", "arp.clock"], ["arp.notes_out"], {"orders": 8})
    D["modules"] = M

    # ---------------------------------------------------------------- parameters
    knob("vco.freq", "vco", "FREQUENCY", "VCO tuning about +/-1 octave from centre (calibrated slightly over).", R(11, "20 (1)"), panel_scale=BI, physical={"min": -12, "max": 12, "unit": "semitones", "note": "approx."})
    switch("vco.wave", "vco", "VCO WAVE" if MG else "SHAPE (VCO)", "Waveform sent to the MIX control (both waves also on the patchbay).", R(11, "20 (3)"), vals([("pulse", "Pulse"), ("saw", "Saw" if MG else "Reverse saw")]))
    knob("vco.pw", "vco", "PULSE WIDTH", "Pulse width; centre = square.", R(11, "20 (2)"), physical={"min": 2, "max": 98, "unit": "%"} if MG else {"min": 5, "max": 95, "unit": "%"})
    switch("vcomod.source", "vcomod", "VCO MOD SOURCE", "EG (or the VCO MOD input when patched) or LFO.", R(12, "20 (5)"), vals([("eg", "EG / VCO MOD" if MG else "ENV / OSC MOD"), ("lfo", "LFO")]))
    knob("vcomod.amount", "vcomod", "VCO MOD AMOUNT" if MG else "OSC MOD", "Modulation depth to the selected destination.", R(12, "20 (4)"))
    switch("vcomod.dest", "vcomod", "VCO MOD DEST", "Pulse width or frequency.", R(12, "20 (7)"), vals([("pw", "Pulse width"), ("freq", "Frequency")]))
    knob("mix.mix", "mix", "MIX", "VCO (counterclockwise) to noise or EXT AUDIO (clockwise).", R(13, "20 (6)"), panel_scale=BI)
    knob("vcf.cutoff", "vcf", "CUTOFF", "Cutoff 20 Hz-20 kHz.", R(14, "20 (8)"), physical={"min": 20, "max": 20000, "unit": "Hz"})
    switch("vcf.mode", "vcf", "VCF MODE" if MG else "MODE (VCF)", "Low pass (resonant) or high pass (non-resonant).", R(14, "20 (9)"), vals([("lp", "Low pass"), ("hp", "High pass")]))
    knob("vcf.resonance", "vcf", "RESONANCE", "Resonance; self-oscillation above about 3 o'clock. In HP mode any resonance reintroduces bass.", R(14, "20 (10)"))
    switch("vcf.mod_source", "vcf", "VCF MOD SOURCE" if MG else "MOD SOURCE (VCF)", "EG or LFO.", R(15, "20 (11)"), vals([("eg", "EG"), ("lfo", "LFO")]))
    knob("vcf.mod_amount", "vcf", "VCF MOD AMOUNT" if MG else "VCF MOD", "Modulation depth on cutoff.", R(15, "20 (12)"))
    switch("vcf.mod_polarity", "vcf", "VCF MOD POLARITY" if MG else "MOD POLARITY", "Positive or negative cutoff modulation.", R(15, "20 (13)"), vals([("pos", "+"), ("neg", "-")]))
    knob("eg.attack", "eg", "ATTACK", "Rise time.", R(15, "21 (16)"), physical={"min": 0.00125, "max": 3, "unit": "s", "note": "Moog nominal figure via Sound On Sound"} if MG else {"min": 0.002, "max": 3, "unit": "s"})
    knob("eg.decay", "eg", "DECAY", "Fall time to zero (from the current or maximum level).", R(16, "21 (17)"), physical={"min": 0.00125, "max": 7, "unit": "s", "note": "Moog nominal figure via Sound On Sound"} if MG else {"min": 0.002, "max": 5, "unit": "s"})
    if not MG:
        knob("eg.sustain_level", "eg", "SUSTAIN", "Sustain level held after the attack while the key is held (SUSTAIN switch ON).", "21 (18)", physical={"min": 0, "max": 8, "unit": "V"})
    switch("eg.sustain", "eg", "SUSTAIN" if MG else "SUSTAIN ON/OFF", ("ON: holds at maximum while the gate is high and overlapping notes do not retrigger (legato). OFF: decays straight after the attack or at note off; every note retriggers." if MG else
           "ON: sustain level held while the key is held. OFF: decays as soon as the attack ends."), R(16, "21 (19)"), vals([("on", "ON"), ("off", "OFF")]))
    switch("vca.mode", "vca", "VCA MODE", "EG: VCA follows the envelope. ON: held open.", R(16, "20 (15)"), vals([("eg", "EG" if MG else "ENV"), ("on", "ON")]))
    knob("vca.volume", "vca", "VOLUME", "Output level for the VCA jack and the main/headphone output.", R(16, "20 (14)"))
    knob("lfo.rate", "lfo", "LFO RATE", "LFO frequency.", R(13, "21 (20)"), physical={"min": 0.1, "max": 350, "unit": "Hz"})
    switch("lfo.wave", "lfo", "LFO WAVE" if MG else "SHAPE (LFO)", "Wave sent to the mod source switches.", R(13, "21 (21)"), vals([("sq", "Square"), ("tri", "Triangle")]))
    knob("glide.time", "glide", "GLIDE", "Portamento time; in step editing turns glide on/off for the step; SHIFT + GLIDE sets ratchets (1-4); with KB/STEP held sets the swing interval" + ("." if MG else " (Mother-32 behaviour; not described for the Crave)."),
         R(17, "21 (22)"), **({} if MG else {"physical": {"min": 0, "max": 2, "unit": "s"}}))
    knob("vcmix.mix", "vcmix", "VC MIX", "MIX 1 (counterclockwise) to MIX 2 (clockwise); 0 to +5 V source with nothing patched.", R(21, "21 (23)"))
    knob("seq.tempo", "clock", "TEMPO / GATE LENGTH", "Internal tempo (20-300 BPM) or clock division when externally clocked; step gate length when editing; SHIFT + knob = swing amount.", R(18, "21 (24)"),
         **({"physical": {"min": 20, "max": 300, "unit": "BPM"}} if MG else {}))
    btn("seq.hold_rest", "seq", "HOLD / REST", "Running: repeat the current step while held. Editing: toggle rest." + ("" if MG else " ARP: hold on/off. Keyboard: hold keys."), R(19, "21 (25)"))
    btn("seq.reset_accent", "seq", "RESET / ACCENT", "Running: back to step 1. Editing: toggle accent. SHIFT + button: momentary accent.", R(19, "21 (26)"))
    btn("seq.pattern", "seq", "PATTERN (BANK)", "Shows/selects pattern 1-8; with SHIFT shows/selects bank 1-8.", R(18, "21 (28)"), kind_="integer", range={"min": 1, "max": 64})
    btn("seq.run", "seq", "RUN / STOP (REC)" if MG else "PLAY / STOP", "Start/stop playback; SHIFT + button: record (Mother-32) or save (Crave).", R(18, "21 (33)"))
    btn("seq.shift", "seq", "(SHIFT)" if MG else "SHIFT", "Second functions.", R(18, "21 (31)"))
    btn("seq.mode", "seq", "KB / STEP mode", "Sequencer mode: KB (default at power-up) or STEP.", R(39, "21 (35-36)"), how="SHIFT + KB or SHIFT + STEP", kind_="enum", values=vals([("kb", "Keyboard"), ("step", "Step")]))
    btn("seq.octave", "seq", "(KB) / (STEP) arrows", "Keyboard octave 1-8 (red OCTAVE/LOCATION LEDs).", R(17, "21 (35-36)"), kind_="integer", range={"min": 1, "max": 8})
    btn("seq.keys", "seq", "13 pads", "Play notes, transpose a running pattern, enter step notes; step buttons 1-8 and pages.", R(17, "21 (30)"), kind_="integer", range={"min": 0, "max": 12})
    btn("seq.direction", "seq", "playback order", "Pattern playback order.", R(40, 61), how=("hold KB + STEP and press step 1-4" if MG else "SHIFT + PLAY/STOP for reverse"), kind_="enum", memory="none",
        values=vals(["forward", "reverse", "pendulum", "random"] if MG else ["forward", "reverse"]))
    btn("seq.save", "seq", "save pattern", "Save the current pattern to a bank/pattern location.", R(38, 61), how=("hold SHIFT + RUN/STOP about 1 s, choose location, SHIFT + RUN/STOP again" if MG else
                                                                                                                  "hold SHIFT + PLAY/STOP 2 s, choose pattern (STEP 1-8) and bank (PATTERN + STEP), then SHIFT + REC"))
    btn("seq.init", "seq", "initialise pattern", "Clears the current pattern.", R(39, 61), how="SHIFT + RESET + PATTERN")
    if not MG:
        btn("seq.rec", "seq", "REC", "Starts/stops pattern recording (also used with SHIFT when saving).", "21 (34)")
        btn("seq.page", "seq", "PAGE", "Shows pages 1-4 of a 32-step pattern; SHIFT + PAGE returns to automatic page turning.", "21 (32)")
        btn("arp.on", "arp", "ARP (SET END)", "Arpeggiator on (press once: plays while keys are held; twice or HOLD + ARP: latched). SHIFT + SET END + step: pattern end.", "21 (27)")
        btn("arp.order", "arp", "arpeggio order", "Note order, changed with <KYBD or STEP> while the arpeggiator plays.", 43, how="<KYBD / STEP> while playing", kind_="enum",
            values=vals(["up", "down", "down_and_up", "random", "up_plus_1oct", "down_plus_1oct", "up_minus_1oct", "down_minus_1oct"]))
        par("glide.on", "glide", "glide on/off", "boolean", "Glide on/off by MIDI (Chinese QSG MIDI table).", [], "QSG (CN)", confidence="inferred")
        ids = [p["id"] for p in P]
        for cc, pid in ((5, "glide.time"), (12, "seq.tempo"), (65, "glide.on"), (50, "eg.attack"), (51, "eg.decay"), (52, "eg.sustain_level")):
            CC[str(cc)] = pid
            P[ids.index(pid)]["access"].append({"type": "midi", "message": f"CC {cc}", "note": "from the Chinese QSG MIDI table" + ("; effect on an analogue panel control unconfirmed" if cc in (50, 51, 52, 12) else "")})
        btn("global.power", "out", "POWER", "Rear power switch; power LED amber (normal) or red (poly chain).", "21 (75)")
        par("midi.channel", "midi", "MIDI CHANNEL", "integer", "Receive channel by four rear DIP switches (binary chart).", [{"type": "rear_panel", "control": "toggle_switch", "note": "4 DIP switches"}], "21 (73)",
            memory="global", range={"min": 1, "max": 16})
        par("midi.bend_range", "midi", "pitch bend range", "integer", "Pitch bend range in semitones.", [{"type": "app", "note": "SynthTool"}, {"type": "midi", "message": "SysEx 11 D0 00"}], 65, memory="global", range={"min": 0, "max": 12}, default=12)
        par("midi.clock_enable", "clock", "MIDI clock", "boolean", "Follow MIDI clock.", [{"type": "app", "note": "SynthTool"}, {"type": "midi", "message": "SysEx 17"}], 65, memory="global", default=False,
            note="SysEx description only says enable/disable; whether it is receive or send is not stated.")
        par("seq.autoplay", "seq", "sequencer auto play", "boolean", "Sequencer follows MIDI start/stop (probably).", [{"type": "app", "note": "SynthTool"}, {"type": "midi", "message": "SysEx 1D"}], 65, memory="global", default=True,
            confidence="speculative")
        par("seq.accent_threshold", "seq", "accent threshold", "integer", "MIDI velocity above which accent is triggered; 127 disables.", [{"type": "app", "note": "SynthTool"}, {"type": "midi", "message": "SysEx 1C"}], 66,
            memory="global", range={"min": 0, "max": 127}, default=96)
        par("global.polychain", "midi", "poly chain", "boolean", "Poly chain mode (power LED red); set in SynthTool; exit by toggling SUSTAIN more than 4 times while the sequencer LEDs flash after power-up.",
            [{"type": "app", "note": "SynthTool"}, {"type": "gesture", "gesture": "toggle SUSTAIN more than 4 times while the sequencer LEDs flash after power-up (exit only)", "when": "power_on"}], 64, memory="global", default=False)
        par("global.factory_reset", "midi", "restore factory settings", "boolean", "Restores factory configuration.", [{"type": "midi", "message": "SysEx 7D"}], 66)
    # setup mode / setting mode
    how = "Setup mode: SHIFT + RESET + SET END + STEP 8, then KB/STEP for the page" if MG else "Setting mode: SHIFT + HOLD/REST + 8, then <KYBD/STEP> for the page"
    setup("assign.mode", "assign", "ASSIGN output", "enum", "Assignable output source.", how + (" 1" if MG else " 2"), R(58, 62), values=vals(ASSIGN), default="clock" if MG else "accent",
          **({} if MG else {"note": "SysEx 1F lists 0x00 = Sequencer Accent as the default."}))
    if MG:
        CC["5"] = "glide.time"
        setup("midi.channel", "midi", "MIDI channel", "integer", "Receive channel.", how + " 2", 59, range={"min": 1, "max": 16}, default=1)
        setup("clock.tempo_mode", "clock", "TEMPO input mode", "enum", "Function of the TEMPO input.", how + " 3", 59,
              values=vals([("cv", "Tempo CV", "summed with the TEMPO knob, 20-300 BPM"), ("advance", "Single clock advance", "one step per rising edge (default)"), ("analog", "Analog clock", "PPQN from page 4; overrides MIDI"),
                           ("step_address", "Step address CV", "CV selects the step directly")]), default="advance")
        setup("clock.in_ppqn", "clock", "Clock input PPQN", "enum", "Pulses per quarter note at the TEMPO input (analog clock mode).", how + " 4", 59, values=vals([str(i) for i in range(1, 15)] + ["24", "48"]), default="4")
        setup("clock.out_ppqn", "clock", "Clock output PPQN", "enum", "Pulses per quarter note at the ASSIGN clock output.", how + " 5", 60, values=vals([str(i) for i in range(1, 15)] + ["24", "48"]), default="4")
        setup("seq.save_mode", "seq", "Save mode", "enum", "Pattern save behaviour.", how + " 6", 60, values=vals([("manual", "Manual save"), ("auto", "Auto save"), ("protect", "Write protect")]), default="manual")
        for i, (k, lab, fn, d) in enumerate((("follow_clock", "Follow MIDI clock", "Sync to incoming MIDI clock.", True), ("follow_startstop", "Follow MIDI start/stop", "Respond to MIDI start, stop, continue.", True),
                                             ("clock_swing", "Clock output swing", "Swing applied to the clock output.", True), ("accent_cv_only", "Accent out CV only", "Internal accent disabled when ASSIGN = Accent.", False),
                                             ("tempo_range", "Tempo input range 0-5 V", "TEMPO input range 0 to +5 V instead of -5 to +5 V.", False), ("delay_change", "Delay pattern change", "Finish the current pattern before switching.", True),
                                             ("load_timing", "Load saved timing", "Restore clock division, swing interval and amount with a pattern.", True)), start=1):
            setup(f"setup.{k}", "clock" if i in (1, 2, 3, 5) else "seq", lab, "boolean", fn, how + f" 8, option {i}", 60, default=d,
                  **({"note": "Not in the global defaults list; page 37 says it is normally on."} if k == "delay_change" else {}))
        setup("seq.swing_interval", "seq", "swing interval", "enum", "Note value over which on/offbeats alternate (stored per pattern).", "hold KB (dotted), STEP (triplet) or both (straight) and turn GLIDE", 20,
              values=vals(["2 wholes", "whole", "half", "quarter", "eighth", "sixteenth", "32nd", "64th"]))
        setup("seq.clock_div", "clock", "clock division", "enum", "Step length relative to the clock (24 values: dotted, triplet, straight).", "hold KB (dotted), STEP (triplet) or both (straight) and turn TEMPO; plain TEMPO when externally clocked", 54,
              values=vals(["2 wholes", "whole", "half", "quarter", "eighth", "sixteenth", "32nd", "64th"]))
        par("midi.bend_range", "midi", "pitch bend depth", "integer", "Pitch bend range, default +/-12 semitones (1 octave).", [{"type": "midi", "message": "RPN 0 (CC101 0, CC100 0, CC6 0-12)"}], 57, memory="global",
            range={"min": 0, "max": 12}, default=12)
        par("glide.on", "glide", "portamento on/off", "boolean", "Portamento on/off by MIDI.", [{"type": "midi", "message": "CC 65"}], 57)
        CC["65"] = "glide.on"
        par("midi.sustain", "midi", "sustain pedal", "boolean", "MIDI sustain (CC 64).", [{"type": "midi", "message": "CC 64"}], 57)
        CC["64"] = "midi.sustain"
        P[[p["id"] for p in P].index("glide.time")]["access"].append({"type": "midi", "message": "CC 5"})
    else:
        setup("clock.tempo_mode", "clock", "tempo input mode", "enum", "Clock type at the TEMPO input.", how + " 1", 62,
              values=vals([("1ppq", "1PPS (1 PPQ)"), ("2ppq", "2PPQ"), ("24ppqn", "24PPQN"), ("48ppqn", "48PPQN"), ("cv", "CV")]), default="1ppq",
              note="Setting-mode page 1 'tempo input mode' uses this list; SysEx calls it 'Clock Type' (1A).")
        P[-1]["access"].append({"type": "midi", "message": "SysEx 1A"})
        setup("clock.source", "clock", "clock type mode (source)", "enum", "Clock source.", how + " 3", 62,
              values=vals([("int", "Internal"), ("midi", "MIDI DIN"), ("usb", "MIDI USB"), ("ext", "External trigger"), ("auto", "Auto", "TRIG > USB > DIN > internal")]), default="int",
              note="Setting-mode page 3 'clock type mode' uses this list; SysEx calls it 'Clock Source' (1B).")
        P[-1]["access"].append({"type": "midi", "message": "SysEx 1B"})
        setup("clock.edge", "clock", "clock edge", "enum", "Edge used at the TEMPO input.", how + " 4", 62, values=vals(["fall", "rise"]), default="fall")
        P[-1]["access"].append({"type": "midi", "message": "SysEx 19"})
        P[[p["id"] for p in P].index("assign.mode")]["access"].append({"type": "midi", "message": "SysEx 1F"})
    D["parameters"] = P

    # ---------------------------------------------------------------- ports
    n = (lambda m, c: None) if MG else (lambda m, c: c)
    jin("jack.ext_audio", "EXT. AUDIO" if MG else "EXT AUDIO", "audio", "mix.ext", "External audio to the mixer, replacing noise (Eurorack level, 10 V p-p).", n(0, 50))
    jin("jack.mix_cv", "MIX CV", "cv", "mix.cv", "Summed with MIX; -5 to +5 V crossfades VCO and noise/ext.", n(0, 49))
    jin("jack.vca_cv", "VCA CV", "cv", "vca.cv", "Summed with the ON/EG source (0 to +8 V in EG mode, +/-5 V in ON mode).", n(0, 56))
    jin("jack.vcf_cutoff", "VCF CUTOFF", "cv", "vcf.cutoff_cv", "Summed with CUTOFF and VCF modulation; -5 to +5 V sweeps 20 Hz-20 kHz.", n(0, 43))
    jin("jack.vcf_res", "VCF RES", "cv", "vcf.res_cv", "Summed with RESONANCE.", n(0, 44))
    jin("jack.vco_1voct", "VCO 1V/OCT" if MG else "OSC CV", "cv", "vco.ext_1voct", "1 V/oct, summed with FREQUENCY, keyboard CV and modulation; -5 to +5 V = 8 Hz-8 kHz.", n(0, 40))
    jin("jack.vco_linfm", "VCO LIN FM" if MG else "OSC FM", "cv_or_audio", "vco.lin_fm", "Linear FM, -5 to +5 V.", n(0, 41))
    jin("jack.vco_mod", "VCO MOD" if MG else "OSC MOD", "cv", "vcomod.eg", "Replaces the EG at the EG position of VCO MOD SOURCE; scaled by VCO MOD AMOUNT.", n(0, 42))
    jin("jack.lfo_rate", "LFO RATE", "cv", "lfo.rate_cv", "Summed with LFO RATE; up to about 600 Hz.", n(0, 57))
    jin("jack.mix1", "MIX 1", "cv_or_audio", "vcmix.in1", "VC mixer input 1 (normalled to 0 V).", n(0, 45))
    jin("jack.mix2", "MIX 2", "cv_or_audio", "vcmix.in2", "VC mixer input 2 (normalled to +5 V).", n(0, 46))
    jin("jack.vcmix_ctrl", "VC MIX CTRL" if MG else "VC MIX", "cv", "vcmix.ctrl", "Summed with the VC MIX knob.", n(0, 47))
    jin("jack.mult_in", "MULT" if MG else "MULTIPLE", "cv", "mult.in", "Multiple input.", n(0, 48))
    jin("jack.gate_in", "GATE" if MG else "ENV GATE", "gate", "eg.gate", "Triggers the EG (0 to +5 V; tolerant of 10 V" + ("" if MG else "; above 3.2 V") + ").", n(0, 55))
    jin("jack.tempo", "TEMPO", "cv", "clock.tempo_in", "Tempo CV or clock input (mode set in setup).", n(0, 51))
    jin("jack.run_stop", "RUN/STOP" if MG else "PLAY/STOP", "gate", "seq.run", "High = run, low = stop (about 3.2 V threshold, safe to 15 V).", n(0, 52))
    jin("jack.reset", "RESET", "gate", "seq.reset", "High = return to and hold step 1.", n(0, 53))
    jin("jack.hold", "HOLD", "gate", "seq.hold", "High = repeat the current step." + ("" if MG else " Footswitch works too."), n(0, 54))
    jout("jack.vca_out", "VCA" if MG else "VCA/LINE", "audio", "vca.out" if MG else "out.line", "VCA after VOLUME (+/-5 V)." + ("" if MG else " Line output, 3.5 mm TS, max +8 dBu, 1 kOhm."), n(0, 64))
    jout("jack.noise_out", "NOISE", "audio", "noise.out", "White noise (+/-5 V).", n(0, 63))
    jout("jack.vcf_out", "VCF", "audio", "vcf.out", "Filter output (about +/-5 V max).", n(0, 72))
    jout("jack.saw_out", "VCO SAW" if MG else "OSC SAW", "audio", "vco.saw", "VCO saw (+/-5 V).", n(0, 61))
    jout("jack.pulse_out", "VCO PULSE" if MG else "OSC PULSE", "audio", "vco.pulse", "VCO pulse (+/-5 V).", n(0, 60))
    jout("jack.lfo_tri", "LFO TRI", "cv", "lfo.tri", "LFO triangle (+/-5 V).", n(0, 66))
    jout("jack.lfo_sq", "LFO SQ" if MG else "LFO SQU", "cv", "lfo.sq", "LFO square (+/-5 V).", n(0, 67))
    jout("jack.vcmix_out", "VC MIX", "cv_or_audio", "vcmix.out", "VC mixer output.", n(0, 68))
    jout("jack.mult1", "MULT 1" if MG else "MULTIPLE", "cv", "mult.out1", "Copy of MULT input.", n(0, 58))
    jout("jack.mult2", "MULT 2" if MG else "MULTIPLE", "cv", "mult.out2", "Copy of MULT input.", n(0, 59))
    jout("jack.assign", "ASSIGN", "cv", "assign.out", "Assignable output.", n(0, 69))
    jout("jack.eg_out", "EG" if MG else "ENV", "cv", "eg.out", "Envelope, 0 to +7.5 V." if MG else "Envelope, 0 to +8 V.", n(0, 62))
    jout("jack.kb_out", "KB" if MG else "KB CV", "cv", "glide.out", "Keyboard/sequencer/MIDI pitch CV (-5 to +5 V, with glide and pitch bend).", n(0, 70))
    jout("jack.gate_out", "GATE", "gate", "seq.gate", "Note gate, +5 V.", n(0, 71))
    if MG:
        J.append({"id": "jack.audio_out", "label": "AUDIO OUT / headphones", "location": "rear", "direction": "out", "signal": "audio", "connector": "6.35 mm TS", "node": "out.line",
                  "function": "Main output and headphones (mono to both ears); use a TS cable for line output (TRS causes phase cancellation)."})
        J.append({"id": "jack.midi_in", "label": "MIDI IN", "location": "front", "direction": "in", "signal": "midi", "connector": "5-pin DIN", "node": "midi.din_in", "function": "MIDI in (notes, clock, CC, program change, firmware updates)."})
        J.append({"id": "power", "label": "12VDC", "location": "rear", "direction": "in", "signal": "power", "connector": "DC barrel, centre positive", "node": None,
                  "function": "12 V DC 1000 mA adapter; no power switch. In Eurorack: 230 mA max from +12 V on a 10-pin header (no -12 V use)."})
    else:
        jout("jack.phones", "PHONES", "audio", "out.phones", "Headphones, 3.5 mm TRS, 10 mW into 32 Ohm.", 65, connector="3.5 mm TRS")
        J.append({"id": "jack.midi_in", "label": "MIDI IN", "location": "front", "direction": "in", "signal": "midi", "connector": "5-pin DIN", "node": "midi.din_in", "function": "MIDI in.", "panel_number": 38})
        J.append({"id": "jack.midi_out", "label": "MIDI OUT/THRU", "location": "front", "direction": "out", "signal": "midi", "connector": "5-pin DIN", "node": "midi.out", "function": "MIDI out/thru (also carries poly-chain notes).", "panel_number": 39})
        J.append({"id": "jack.usb", "label": "USB", "location": "rear", "direction": "in", "signal": "midi", "connector": "USB 2.0 Type B", "node": "midi.usb_in", "function": "Class-compliant USB MIDI in/out; SynthTool and firmware.", "panel_number": 74})
        J.append({"id": "power", "label": "DC INPUT", "location": "rear", "direction": "in", "signal": "power", "connector": "DC barrel", "node": None, "function": "12 V DC 1000 mA adapter (3 W max).", "panel_number": 76})
    D["ports"] = J

    # ---------------------------------------------------------------- connections
    if MG:
        con("midi.notes", "seq.notes", "notes")
    else:
        con("midi.notes", "seq.notes", "notes", eq("arp.on", False))
        con("midi.notes", "arp.notes", "notes", eq("arp.on", True))
        con("arp.notes_out", "seq.notes", "notes")
        con("clock.out", "arp.clock", "clock")
    con("midi.clock", "clock.midi", "clock", **({"enabled_when": eq("setup.follow_clock", True), "kind": "switched"} if MG else {"enabled_when": {"any": [eq("clock.source", "midi"), eq("clock.source", "usb"), eq("clock.source", "auto")]}, "kind": "switched"}))
    con("clock.out", "seq.clock", "clock")
    con("seq.pitch", "glide.in", "cv")
    con("midi.bend", "glide.in", "cv", amount="midi.bend_range", note="pitch bend added to the keyboard CV")
    con("glide.out", "vco.pitch", "cv", note="keyboard CV; summed with FREQUENCY and the 1V/OCT input")
    con("seq.gate", "eg.gate", "gate", **INF, note="internal keyboard/sequencer gate; the GATE input also triggers the EG")
    con("eg.out", "vcomod.eg", "cv", broken_by="jack.vco_mod", **INF)
    con("lfo.wave", "vcomod.lfo", "cv")
    con("vcomod.out", "vco.pw_mod", "cv", eq("vcomod.dest", "pw"), amount="vcomod.amount")
    con("vcomod.out", "vco.freq_mod", "cv", eq("vcomod.dest", "freq"), amount="vcomod.amount")
    con("vco.wave", "mix.vco", "audio")
    con("noise.out", "mix.ext", "audio", broken_by="jack.ext_audio", **INF)
    con("mix.out", "vcf.in", "audio")
    con("eg.out", "vcf.mod", "cv", eq("vcf.mod_source", "eg"), amount="vcf.mod_amount", note="polarity from VCF MOD POLARITY")
    con("lfo.wave", "vcf.mod", "cv", eq("vcf.mod_source", "lfo"), amount="vcf.mod_amount")
    con("seq.accent", "vcf.cutoff_cv", "cv", note="accent at a fixed level" + ("" if MG else " (inferred from the Mother-32)"))
    con("seq.accent", "vca.cv", "cv", note="accent at a fixed level")
    con("vcf.out", "vca.in", "audio")
    con("eg.out", "vca.cv", "cv", eq("vca.mode", "eg"), note="ON mode holds the VCA open")
    con("vca.out", "out.in", "audio", amount="vca.volume")
    con("clock.out", "assign.clock", "clock")
    con("seq.step_cv", "assign.seq", "cv")
    con("midi.cc", "assign.midi", "cv", note="velocity, pressure, bend or CC 1/2/4/7 per assign mode")
    con("midi.velocity", "assign.midi", "cv")
    con("midi.pressure", "assign.midi", "cv")
    D["connections"] = C

    D["indicators"] = [
        {"id": "octave_location", "module": "seq", "label": "OCTAVE / LOCATION LEDs (8, multicolour)", "kind": "led", "function": "Octave (red), pattern (green), bank (yellow), page, gate length, ratchets, step flags (LED 5 glide, 6 ratchet, 7 accent, 8 rest), setup pages and values."},
        {"id": "step_leds", "module": "seq", "label": "step LEDs 1-8", "kind": "led", "function": "Active steps and playback position."},
        {"id": "lfo_led", "module": "lfo", "label": "LFO LED", "kind": "led", "function": "Flashes at the LFO rate."},
    ] + ([{"id": "tempo_led", "module": "clock", "label": "Tempo LED (above SHIFT)", "kind": "led", "function": "Blinks with the clock: red internal, green external; yellow in setup or step edit."},
          {"id": "midi_led", "module": "midi", "label": "MIDI IN LED", "kind": "led", "function": "Flashes red on incoming MIDI."},
          {"id": "vco_leds", "module": "vco", "label": "VCO and VCO MOD LEDs", "kind": "led", "function": "From the panel graphic; not described in the text."}] if MG else
         [{"id": "power_led", "module": "out", "label": "POWER LED", "kind": "led", "function": "Amber = normal, red = poly chain mode."}])
    D["behaviours"] = [
        {"id": "b01", "name": "Normalled patch points", "applies_to": ["mix", "vcomod", "vcmix"], "rule": "EXT AUDIO replaces noise in the mixer; VCO MOD input replaces the EG at the EG position of the VCO MOD SOURCE switch; MIX 1 is normalled to 0 V and MIX 2 to +5 V."
         + ("" if MG else " (Mother-32 behaviour; the Crave guide does not describe normals, but text and labels match.)")},
        {"id": "b02", "name": "Summing inputs", "applies_to": ["vco", "vcf", "vca", "lfo", "mix"], "rule": "1V/OCT, VCF CUTOFF, VCF RES, VCA CV, LFO RATE and MIX CV add to their panel controls rather than replacing them."},
        {"id": "b03", "name": "Hi-pass with resonance", "applies_to": ["vcf"], "rule": "HP mode is non-resonant; turning RESONANCE up brings back bass. Patch VCF out to EXT AUDIO and use MIX as HP resonance (RESONANCE at minimum)."},
        {"id": "b04", "name": "Filter as oscillator", "applies_to": ["vcf"], "rule": "LP mode, RESONANCE and MIX at maximum, KB out to VCF CUTOFF and a dead cable in EXT AUDIO: the filter becomes a sine oscillator."},
        {"id": "b05", "name": "Clock priority", "applies_to": ["clock"], "rule": "Analog clock at TEMPO overrides MIDI clock, which overrides the internal clock" + ("." if MG else " (Mother-32); the Crave's AUTO source uses TRIG > USB > DIN > internal.")},
        {"id": "b06", "name": "Accent", "applies_to": ["seq"], "rule": "Accented steps raise VCF and VCA at a fixed level; MIDI velocity of 96 or more sets accent when recording" + ("." if MG else " or, on the Crave, when playing (threshold adjustable).")},
        {"id": "b07", "name": "Pulse-width extremes", "applies_to": ["vco"], "rule": "Modulating pulse width to 0% or 100% silences the oscillator, by design."},
    ]
    if MG:
        D["behaviours"].append({"id": "b08", "name": "Sustain and legato", "applies_to": ["eg"], "rule": "SUSTAIN ON: overlapping notes do not retrigger the EG. SUSTAIN OFF: every note retriggers."})
    else:
        D["behaviours"].append({"id": "b08", "name": "Poly chain", "applies_to": ["midi"], "rule": "Up to 16 units chained via MIDI out/thru; configured in SynthTool; power LED red while active."})
    D["example_patches"] = [
        {"id": "two_waves", "name": "Saw plus pulse", "source": "manual", "settings": {"vco.wave": "saw", "mix.mix": 0}, "description": "Patch VCO PULSE out to EXT AUDIO; MIX then blends saw and pulse (VCO WAVE on saw).", "confidence": "stated" if MG else "inferred"},
        {"id": "hp_resonance", "name": "Resonant high pass", "source": "manual", "settings": {"vcf.mode": "hp", "vcf.resonance": 0, "mix.mix": 3}, "description": "Patch VCF out to EXT AUDIO; MIX acts as HP resonance, up to self-oscillation.", "confidence": "stated" if MG else "inferred"},
        {"id": "filter_sine", "name": "Filter sine oscillator", "source": "manual", "settings": {"vcf.mode": "lp", "vcf.resonance": 10, "mix.mix": 5}, "description": "Patch KB out to VCF CUTOFF and a dead cable into EXT AUDIO; tune with CUTOFF.", "confidence": "stated" if MG else "inferred"},
        {"id": "lfo_track", "name": "Key-tracked LFO", "source": "manual", "settings": {"vcomod.source": "lfo", "vcomod.amount": 2, "vcomod.dest": "freq"}, "description": "Patch KB out to LFO RATE so vibrato speed follows pitch.", "confidence": "stated" if MG else "inferred"},
    ]
    if MG:
        D["example_patches"].append({"id": "factory_presets", "name": "Manual presets", "source": "manual", "settings": {},
                                     "description": "Patch sheets (not transcribed): Octave Bounce Back, Noise Transient, Metal Snare, Sequencer Bass, Resonant High Pass Filter, 8-Bit Percussion, '80s Toms, Short Brass, Filter Kick.", "confidence": "stated"})
    D["midi"] = ({
        "receives": [{"message": "note_on", "note": "note 0 = -5 V, 120 = +5 V; transposes a running pattern; velocity >= 96 sets accent when recording"}, {"message": "note_off"},
                     {"message": "pitch_bend", "note": "default +/-1 octave; RPN 0 sets 0-12 semitones"}, {"message": "control_change", "note": "CC 5 portamento time, 65 portamento on/off, 64 sustain; CC 1/2/4/7 to ASSIGN"},
                     {"message": "channel_pressure", "note": "to ASSIGN"}, {"message": "program_change", "note": "1-64 select pattern; 71-86 select ASSIGN mode"}, {"message": "clock"}, {"message": "start"}, {"message": "stop"}, {"message": "continue"}],
        "transmits": [], "cc_map": CC, "channel_note": "Channel 1-16 set on setup page 2 (default 1).", "note": "MIDI in only (firmware updates also over MIDI)."} if MG else {
        "receives": [{"message": "note_on", "note": "velocity above the accent threshold triggers accent"}, {"message": "note_off"}, {"message": "pitch_bend", "note": "0-12 semitones, default 12"},
                     {"message": "control_change", "note": "CC 1/2/4/7 to ASSIGN"}, {"message": "channel_pressure", "note": "to ASSIGN"}, {"message": "clock"}, {"message": "sysex", "note": "F0 00 20 32 00 01 05 <cmd> ... F7"}],
        "transmits": [{"message": "thru", "note": "MIDI OUT/THRU passes MIDI IN; USB MIDI out"}, {"message": "note_on", "note": "poly chain overflow (inferred)"}],
        "cc_map": CC, "channel_note": "Receive channel 1-16 from rear DIP switches.",
        "sysex": {"header": "F0 00 20 32 00 01 05", "commands": {"11": "pitch bend range", "17": "MIDI clock enable", "19": "clock edge", "1A": "clock type", "1B": "clock source", "1C": "accent threshold", "1D": "sequencer auto play",
                                                                 "1F": "assign mode", "75/76": "get/set configuration", "77/78": "get/set sequencer data (bank, pattern)", "7D": "restore factory settings"}},
        "note": "Program change and CC 64 are not documented. CC map from the Chinese QSG's MIDI table (hex data bytes: 05, 0C, 32-34, 41, 7B); CC 50-52 are listed as attack/decay/sustain although these are panel pots, so their effect is unconfirmed."})
    if MG:
        D["specifications"] = {"vco_range_hz": [8, 8000], "pulse_width_pct": [2, 98], "vcf": "24 dB/oct Moog ladder LP (resonant) / HP (non-resonant), 20 Hz-20 kHz", "lfo_hz": "0.1-350 (600 with CV)",
                               "eg_out_v": [0, 7.5], "tempo_bpm": [20, 300], "sequencer": "32 steps, 64 patterns (8 x 8)", "patch_points": "32 x 3.5 mm (18 in, 14 out)",
                               "power": "12 V DC 1000 mA, 2.8 W typical; Eurorack 230 mA +12 V, 60 HP, 26 mm deep", "dimensions_mm": {"width": 319.3, "depth": 106.9, "height": 133}, "weight_kg": 1.58,
                               "audio_out": "1/4 inch TS instrument/headphone", "manual": "User Manual Version 2 (2020)", "calibration": "4 front-panel trimmers: VCO offset, frequency control gain, external 1V/oct gain, KB CV gain"}
    else:
        D["specifications"] = {"vco_range_hz": [8.176, 8372], "vco_chip": "3340", "pulse_width_pct": [5, 95], "vcf": "24 dB/oct ladder LP/HP, 20 Hz-20 kHz", "lfo_hz": [0.1, 350],
                               "eg": "A 2 ms-3 s, D 2 ms-5 s, S 0-8 V", "glide_s": [0, 2], "sequencer": "32 steps, 64 patterns (8 banks x 8), arpeggiator", "patch_points": "33 x 3.5 mm (18 in, 15 out incl. phones)",
                               "outputs": "VCA/LINE 3.5 mm TS max +8 dBu, 1 kOhm; PHONES 3.5 mm TRS 10 mW/32 Ohm", "power": "12 V DC 1000 mA adapter, 3 W max",
                               "dimensions_mm": {"height": 47, "width": 320, "depth": 164}, "weight_kg": 1.5, "operating_temp_c": [5, 45], "computer": "Windows 7+, macOS 10.6.8+", "manual": "Quick Start Guide V 4.0 (2023)"}
    D["omitted_from_source"] = (["safety and warranty text", "sequencer tutorials (summarised as parameters and behaviours)", "preset patch sheets (graphics)", "calibration procedure detail"] if MG else
                                ["safety, legal and warranty text", "non-English sections", "hook-up diagrams", "SynthTool screenshots", "patch sheet"])
    if MG:
        D["behaviours"].append({"id": "b09", "name": "Early-unit LFO leak", "applies_to": ["vco", "lfo"], "rule": "Some early units leaked a little LFO into the VCO pitch CV; Moog said this was corrected (Sound On Sound)."})
        D["behaviours"].append({"id": "b10", "name": "Filter and LFO tracking", "applies_to": ["vcf", "lfo"], "rule": "Neither the filter nor the LFO tracks 1 V/oct from a direct patch; scale the CV with the VC mixer (attenuator mode) first (Sound On Sound)."})
        D["not_in_source"] = ["glide time range (not found online)", "LFO and VCO LED functions (not found online)", "default sound settings (the calibration section refers to 'default settings on page 9', which has none)", "firmware version history beyond 'Version 2.0'"]
        D["source_inconsistencies"] = [
            "Calibration step 3 says to follow 'the default settings on page 9'; page 9 has no default panel settings.",
            "HI PASS text: 'Rotating the CUTOFF knob counterclockwise will remove low frequency information... Rotating the CUTOFF knob counterclockwise allows low frequency information to pass' (one should be clockwise).",
            "Specifications give the envelope as 'Attack, Decay'; the panel also has a SUSTAIN switch (hold at maximum).",
            "LFO RATE input text says -5 to +5 V sweeps 'roughly .18Hz to 190Hz' while the knob alone covers 0.1-350 Hz and CV reaches 600 Hz.",
            "Assignable output: 'MIDI Pitch Bend values 0 to 127' (pitch bend is 14-bit).",
            "VCA CV input: '0 to +8V in EG mode' while the EG output is 0 to +7.5 V.",
            "Setup defaults call the TEMPO mode 'Step Advance / Trigger'; the mode list calls it 'Single Clock Advance'.",
            "MIDI channel page says the channel is used 'to send and receive MIDI data'; the Mother-32 has no MIDI out.",
            "Live transpose says the default octave is 4; calibration uses octave 5 for 0 V (middle C).",
            "'LFO SQ OUTPUT' and 'LFO TRI OUTPUT' sit under the heading 'VOLTAGE CONTROLLED OSCILLATOR (Continued)'.",
            "Typos: 'whole rotating' for 'while rotating' (swing and clock division), 'conductive' for 'conducive'.",
            "Delay Pattern Change is described as normally on (page 37) but is missing from the setup global defaults list.",
        ]
        D["modelling_gaps"] = [
            {"topic": "Sequencer", "detail": "Step data (note, gate, rest, accent, glide, ratchet) and editing gestures are summarised in the seq module and button parameters rather than modelled per step."},
            {"topic": "VC mixer normals", "detail": "MIX 1 (0 V) and MIX 2 (+5 V) normals are constant voltages, recorded as module properties, not connections."},
            {"topic": "Gate input", "detail": "Whether the GATE input is ORed with or replaces the internal keyboard gate is not stated; both are shown feeding eg.gate."},
            {"topic": "Shared ids", "detail": "Module, node, parameter and jack ids are shared with behringer-crave."},
        ]
    else:
        D["not_in_source"] = ["patchbay normals (EXT AUDIO/noise, OSC MOD/EG, MIX 1/MIX 2): not found online; taken from the Mother-32 and marked inferred", "LFO and VCO LED functions (not found online)",
                              "playback orders other than reverse (not found online)", "swing interval and clock division gestures (not found online)",
                              "program change and CC 64 handling (not in the Chinese MIDI table either)", "what CC 50/51/52 (attack, decay, sustain) do on an analogue envelope with panel knobs", "what 'Sequencer Auto Play' does",
                              "which firmware the V 4.0 guide describes (latest published release notes: 1.1.3)"]
        D["source_inconsistencies"] = [
            "Getting started says the EG has 'attack time, sustain level and decay time' and the specifications say 'ADS, selectable for VCO, VCF, VCA', while the panel also has a SUSTAIN ON/OFF switch.",
            "Setting mode: page 1 is 'tempo input mode' but its list (1PPS, 2PPQ, 24PPQN, 48PPQN, CV) is the SysEx 'Clock Type'; page 3 'clock type mode' lists sources (internal, DIN, USB, trigger, auto), the SysEx 'Clock Source'. '1PPS' probably means 1 PPQ.",
            "Assign output default: SysEx gives 0x00 (Sequencer Accent); the Mother-32 defaults to clock and the Crave text does not say.",
            "MIDI OUT/THRU 'passes through MIDI data received at the MIDI INPUT and sends MIDI data to an application' (mixes up DIN and USB).",
            "Saving: the control list says SHIFT + PLAY/STOP starts saving and REC with SHIFT is used 'during the pattern saving procedure'; the procedure adds holding 2 s and PATTERN + STEP for the bank.",
            "Swing: 'if turned down, only the off-beats will play, and if all the way up, only the on-beats will play' (describes extreme swing as dropping beats).",
            "LFO shape is 'square' on the panel and in the text, 'pulse' in the specifications.",
            "Headphones: 'max. 10 mW@32 Ohm' with an output impedance of 16 Ohm listed separately.",
            "EN controls list orders items out of sequence (VCF (13) followed by VCA (14)/(15) under 'Output (VCA)', input jacks listed after the rear panel).",
            "Typos: 'KYDB' for KYBD, 'hincrease', 'sythesizer', 'STP>' for STEP>, 'reversesawtooth'.",
            "Title says '16-Voice Poly Chain'; the guide only explains entering poly chain via SynthTool and exiting with the SUSTAIN switch.",
            "Warm-up: 15 minutes or more (Mother-32 manual: a few minutes).",
            "The Chinese QSG's MIDI table lists CC 50/51/52 as attack, decay and sustain (and CC 12 tempo) although these are analogue panel controls; the English V 4.0 guide has no MIDI table.",
            "Gearnews (2019) says the sequencer is the same as the MS-101 and Odyssey and that the Crave is not a Mother-32 clone, yet the panel, patchbay labels and manual wording follow the Mother-32 closely.",
        ]
        D["modelling_gaps"] = [
            {"topic": "Normals", "detail": "The Crave guide does not describe internal normals; the Mother-32's are applied (noise to EXT AUDIO, EG to OSC MOD, MIX 1 0 V, MIX 2 +5 V) and the connections are marked inferred."},
            {"topic": "Sequencer", "detail": "Step data and editing gestures summarised as button parameters and behaviours."},
            {"topic": "Shared ids", "detail": "Module, node, parameter and jack ids are shared with moog-mother-32; Crave-only items are arp.*, seq.rec, seq.page, clock.source, clock.edge, eg.sustain_level and the SysEx settings."},
        ]
    order = ["schema_version", "device", "architecture", "modules", "parameters", "ports", "connections", "indicators", "behaviours", "example_patches", "midi", "specifications",
             "omitted_from_source", "not_in_source", "source_inconsistencies", "modelling_gaps"]
    path = f"/mnt/user-data/outputs/{D['device']['id']}_synth.json"
    with open(path, "w", encoding="utf-8") as f:
        json.dump({k: D[k] for k in order}, f, indent=2, ensure_ascii=False)
        f.write("\n")
    print("written", path, len(M), "modules", len(P), "parameters", len(J), "ports", len(C), "connections")


build("m32")
build("crave")
