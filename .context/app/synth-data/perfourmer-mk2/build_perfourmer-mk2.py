#!/usr/bin/env python3
"""Assemble the Vermona PERfourMER MKII device file (schema 0.13.0).

Four complete analogue synth channels (VCO, VCF, VCA, ADSR, LFO, gate envelope) in one case, each with
its own panel controls, joined by a MIDI voice manager (six playmodes) and chained left to right
(channel n-1 can sync, FM and LFO-sync channel n). Ids follow the ch1..ch4 pattern used in the CS-80
and Deckard's Dream files.

Source: PERfourMER MKII User Guide (English section, pages 27-50, HDB electronic, 2020).
manual_ref values are the printed page numbers. Panel figures read from page images.
"""
import json

D = {"schema_version": "0.13.0"}
M, P, J, C = [], [], [], []
CH = (1, 2, 3, 4)


def mod(id, type, name, section, desc, inputs, outputs, props=None):
    m = {"id": id, "type": type, "name": name, "panel_section": section, "description": desc}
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


U10 = {"min": 0, "max": 10, "note": "unnumbered tick scale; 0-10 used as a relative scale"}
BI = {"min": -5, "max": 5, "note": "unnumbered tick scale; centre = off"}


def knob(id, module, label, fn, ref, **kw):
    kw.setdefault("panel_scale", U10)
    par(id, module, label, "continuous", fn, [{"type": "panel", "control": "knob"}], ref, **kw)


def switch(id, module, label, fn, ref, values, control="slide_switch", **kw):
    par(id, module, label, "enum", fn, [{"type": "panel", "control": control}], ref, values=values, **kw)


def edit(n, id, module, label, fn, ref, scope="channel", **kw):
    how = f"EDIT, SELECT/SEQ to {n}, then " + ("the channel's TRIG button toggles it (red TRIG LED = on)" if scope == "channel" else "any TRIG button toggles it")
    par(id, module, label, "boolean", fn, [{"type": "panel", "control": "push_button", "note": how}], ref, memory="global", **kw)


def vals(xs):
    return [{"value": x} if isinstance(x, str) else {"value": x[0], "label": x[1], **({"meaning": x[2]} if len(x) > 2 else {})} for x in xs]


def jack(id, label, loc, d, sig, node, fn, connector="6.35 mm", **kw):
    j = {"id": id, "label": label, "location": loc, "direction": d, "signal": sig, "connector": connector, "node": node, "function": fn}
    j.update(kw)
    J.append(j)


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


# ---------------------------------------------------------------- device / architecture
D["device"] = {
    "id": "vermona-perfourmer-mk2", "manufacturer": "Vermona (HDB electronic GmbH, Erlbach, Germany)", "model": "PERfourMER MKII",
    "category": "Four-channel analogue synthesiser: four independent mono synths with individual panels, combinable as mono, duo or four-voice poly",
    "based_on": "Successor to the original PERfourMER. Each 'synthesizer channel' is a classic VCO-VCF-VCA voice with its own controls; channels 2-4 can be synced, frequency modulated and LFO-synced by the channel to their left.",
    "sources": [{"id": "manual", "title": "PERfourMER MKII User Guide (German/English)", "kind": "user_manual", "file": "Vermona_Perfourmer.pdf", "pages": "27-50 (English)",
                 "note": "Author Thomas Haller, July 2020. Figures of one channel strip, VCO, VCF, VCA, LFO, EG, jacks and programmer section read from page images; a full panel image is not included."},
                {"id": "sos", "title": "Sound On Sound review: Vermona Perfourmer 2", "kind": "other", "url": "https://www.soundonsound.com/node/4904671",
                 "note": "7U case, recessed rear panel, quarter-inch CV/gate jacks, LED behaviour, MKI to MKII changes, prices."},
                {"id": "greatsynth", "title": "Great Synthesizers test: Vermona PERfourMER MKII (2012)", "kind": "other", "url": "https://greatsynthesizers.com/en/test/vermona-perfourmer-mkii-the-new-four-voice/",
                 "note": "HI/LO reach sub-audio; CV replaces only note pitch/gate; mod wheel PWM range; noise and resonance comments."},
                {"id": "bonedo", "title": "Bonedo test: Vermona PERfourMER MKII (April 2012)", "kind": "other", "url": "https://www.bonedo.de/artikel/vermona-perfourmer-mkii/",
                 "note": "Steel case, 5U to 7U panel, jack use with mono and Y cables, launch price."},
                {"id": "martinpas", "title": "Martin Pas: Vermona PERfourMER MKII", "kind": "other", "url": "https://martinpas.com/products/vermona/perfourmer-mkii", "note": "Dimensions and weight."},
                {"id": "thomann", "title": "Thomann: Vermona PERfourMER MKII CV/Gate", "kind": "other", "url": "https://www.thomann.co.uk/vermona_perfourmer_mkii_cvgate.htm",
                 "note": "Stereo outputs 2 x 6.3 mm; available since February 2012."}],
    "history": [{"version": "PERfourMER (MKI)", "note": "Original four-channel design, 5U panel. Had variable filter tracking, reverse saw LFO, LFO to VCA and an FM LED; no sine or triangle, no oscillator sync, no MIDI clock sync, no envelope to pitch.", "confidence": "stated"},
                {"version": "PERfourMER MKII", "date": "announced 2011-11, on sale 2012-02", "note": "Added sine and triangle waves, PWM via bipolar LFO INT, EG to pitch, VCO/LFO sync between channels, LFO MIDI clock sync with tap tempo, S/H LFO, per-channel velocity to VCA, six playmodes on one switch, 440 Hz tone, larger 7U panel. Tune range reduced to +/-7 semitones; tracking fixed to 0/50/100%.", "confidence": "stated"}],
    "launch": {"price_eur": 1390, "price_eur_cv_gate": 1550, "price_usd": 1850, "price_usd_cv_gate": 2075, "note": "Launch prices from Bonedo (2012) and Sound On Sound.", "confidence": "stated"},
}
D["architecture"] = {
    "synthesis": "subtractive", "synthesis_note": "Per channel: VCO (sine, triangle, square, saw or noise) plus external input into a 24 dB/oct resonant low-pass VCF and VCA, with ADSR, gate envelope and LFO. Cross-channel sync, linear FM and LFO phase sync.",
    "signal_path": "analogue", "signal_path_note": "Analogue voices; digital MIDI voice management, MIDI clock and test sequences; digitally generated 440 Hz reference.",
    "voices": 4, "polyphony_mode": "configurable: 4 x mono, mono unison (M1), mono round-robin (M2), poly (P1, P2), duophonic pairs (D1, D2); channels combined by sharing a MIDI channel",
    "poly_chain_max_units": None, "patch_memory": False,
    "patch_memory_note": "No patch memory: every sound parameter is a panel control. Edit parameters (8 per channel, 2 global) and MIDI channel assignments are kept and restored by factory reset.",
    "semi_modular": False,
    "panel_counts": {"knobs_per_channel": "15 (14 on channel 1)", "switches_per_channel": "6 (5 on channel 1)", "buttons_per_channel": 1, "programmer": "SELECT/SEQ encoder, PLAYMODE rotary, EDIT and MIDI CH buttons, TRIG LOCK/440 Hz switch, MASTER TUNE, MASTER VOLUME"},
    "panel_counts_note": "Per channel from Figure 1 (channel 2): WAVE, OCTAVE (rotary), GLIDE, EG INT, TUNE, LFO INT, CUTOFF, EG INT, RESONANCE, LFO INT, ATTACK, DECAY, SUSTAIN, RELEASE, LFO SPEED/PHASE, PAN, VOLUME, FM; switches TRACK, LFO WAVE, VCA MODE, SYNC. Channel 1 has no SYNC switch or FM control. Figure counts treated as approximate.",
    "summary": "Four identical analogue channels side by side. MIDI notes are shared among channels set to the same MIDI channel according to the PLAYMODE switch. Channel n-1 feeds channel n for oscillator sync, LFO sync (one three-way SYNC switch) and FM of pitch or cutoff (one bipolar FM knob). Each channel has its own TRS jacks (ext in/VCO out, out/insert) and pan into the stereo master.",
}

# ---------------------------------------------------------------- modules
mod("midi", "midi_to_cv", "MIDI input", "rear", "Receives notes, pitch bend, mod wheel (CC1), channel aftertouch, velocity and MIDI clock; passes MIDI to MIDI THRU.",
    ["midi.in"], ["midi.notes", "midi.bend", "midi.modwheel", "midi.aftertouch", "midi.velocity", "midi.clock", "midi.thru"])
mod("voices", "voice_allocator", "Voice management", "programmer", "Assigns incoming notes to the four channels by MIDI channel and PLAYMODE; optional CV/gate inputs override MIDI per channel.",
    ["voices.notes", "voices.test"] + [f"voices.cv{n}" for n in CH] + [f"voices.gate_in{n}" for n in CH],
    [f"voices.pitch{n}" for n in CH] + [f"voices.gate{n}" for n in CH], {"playmodes": ["M1", "M2", "P1", "P2", "D1", "D2"]})
mod("test", "sequencer", "TRIG test notes and sequences", "programmer / TRIG buttons", "Fixed single notes (SELECT/SEQ 1-4, four octaves) and 12 fixed sequences (5-16) started by the TRIG buttons, for playing without MIDI. Not syncable or editable.",
    [], ["test.notes"], {"single_notes": 4, "sequences": 12})
mod("clock", "gate_logic", "MIDI clock", "programmer", "External MIDI clock or internal tap-tempo clock (edit parameters 9 and 10) for LFO sync.", ["clock.midi_in"], ["clock.out"])
mod("ref", "oscillator", "440 Hz reference", "programmer", "Digitally generated 440 Hz tuning tone, on when TRIG LOCK/440 Hz is set to 440 Hz.", [], ["ref.out"], {"frequency_hz": 440})
for n in CH:
    s = f"channel {n}"
    vin = [f"ch{n}_vco.pitch_cv", f"ch{n}_vco.pw_cv"] + ([f"ch{n}_vco.sync_in", f"ch{n}_vco.fm_in"] if n > 1 else [])
    mod(f"ch{n}_vco", "oscillator", f"Channel {n} VCO", f"{s} vco", "Analogue VCO: sine, triangle, square, saw-tooth or white noise (or off); 4', 8', 16', 32' or fixed HI/LO frequency; glide; tune +/-7 semitones."
        + (" Hard sync and linear FM from the previous channel." if n > 1 else ""), vin, [f"ch{n}_vco.out"],
        {"waveforms": ["sine", "triangle", "square", "saw", "noise"], "footages": ["4'", "8'", "16'", "32'"]})
    mod(f"ch{n}_mix", "mixer", f"Channel {n} source sum", f"{s} vco / ext in", "VCO (or noise) and external input summed into the filter; external signal runs in parallel with the internal source.",
        [f"ch{n}_mix.vco", f"ch{n}_mix.ext"], [f"ch{n}_mix.out"])
    mod(f"ch{n}_vcf", "filter", f"Channel {n} VCF", f"{s} vcf", "24 dB/oct resonant low-pass filter; self-oscillates above about 3 o'clock resonance (sine at cutoff, playable over about three octaves); level drops as resonance rises.",
        [f"ch{n}_vcf.in", f"ch{n}_vcf.cutoff_cv"] + ([f"ch{n}_vcf.fm_in"] if n > 1 else []), [f"ch{n}_vcf.out"], {"mode": "lowpass", "slope_db_oct": 24, "self_oscillation": True})
    mod(f"ch{n}_eg", "envelope", f"Channel {n} EG", f"{s} eg", "ADSR; retriggered by every note unless legato is on; modulates VCO, VCF and (in EG mode) the VCA.", [f"ch{n}_eg.gate"], [f"ch{n}_eg.out"], {"stages": "ADSR"})
    mod(f"ch{n}_genv", "envelope", f"Channel {n} gate envelope", f"{s} vca", "Fixed organ-style gate envelope with minimal attack and release to avoid clicks.", [f"ch{n}_genv.gate"], [f"ch{n}_genv.out"], {"stages": "gate"})
    mod(f"ch{n}_vca", "vca", f"Channel {n} VCA", f"{s} vca", "VCA driven by the EG, the gate envelope or held open; VOLUME sets the level to the individual and main outputs. The pre-volume signal is the FM source for the next channel.",
        [f"ch{n}_vca.in", f"ch{n}_vca.cv"], [f"ch{n}_vca.out"] + ([f"ch{n}_vca.fm_send"] if n < 4 else []))
    mod(f"ch{n}_out", "output", f"Channel {n} output and insert", f"{s} out / insert", "Individual output (tip) and insert return (ring) on the OUT/INSERT jack, then PAN into the stereo master. PAN does not affect the individual output.",
        [f"ch{n}_out.in", f"ch{n}_out.ret"], [f"ch{n}_out.send", f"ch{n}_out.main"])
    mod(f"ch{n}_lfo", "lfo", f"Channel {n} LFO", f"{s} lfo", "LFO: saw-tooth (or square), sine or sample and hold; 0.05-250 Hz free, MIDI clock divisions when clock-synced, or phase 0-180 degrees when synced to the previous channel's LFO.",
        [f"ch{n}_lfo.clock_in"] + ([f"ch{n}_lfo.sync_in"] if n > 1 else []), [f"ch{n}_lfo.out"], {"rate_hz": [0.05, 250]})
mod("master", "mixer", "Master mix", "programmer", "Sums the panned channels (and the 440 Hz reference) to the stereo outputs and headphones; MASTER VOLUME does not affect the individual channel outputs.",
    [f"master.ch{n}" for n in CH] + ["master.ref"], ["master.left", "master.right", "master.phones"])
D["modules"] = M

# ---------------------------------------------------------------- parameters
for n in CH:
    v, f, a, e, l, o = (f"ch{n}_{x}" for x in ("vco", "vcf", "vca", "eg", "lfo", "out"))
    c = f"ch{n}"
    switch(f"{c}.wave", v, "WAVE", "VCO waveform or off (off silences the internal source; external input still passes).", 32,
           vals([("sine", "Sine"), ("triangle", "Triangle"), ("square", "Square", "pulse width set by mod wheel (edit 2) and LFO INT ccw"), ("saw", "Saw-tooth"), ("noise", "Noise", "white noise"), ("off", "OFF")]),
           control="rotary_switch")
    switch(f"{c}.octave", v, "OCTAVE", "Base octave, or a fixed frequency that ignores MIDI and CV pitch.", 32,
           vals([("4", "4'"), ("8", "8'"), ("16", "16'"), ("32", "32'"), ("hi", "HI", "free-running, tuned by TUNE; reaches sub-audio"), ("lo", "LO", "free-running, sub-audio; usable as an extra LFO via sync or FM")]), control="rotary_switch",
           note="Position order from the panel figure. The text lists only the four footages and mentions HI and LO separately.")
    knob(f"{c}.glide", v, "GLIDE", "Portamento time; zero = off. Legato-only when auto glide (edit 5) is on.", 32, note="Bonedo describes the maximum glide time as modest; no figure published.")
    knob(f"{c}.vco_eg_int", v, "EG INT (VCO)", "Bipolar EG to pitch; centre off, centre catch.", 32, panel_scale=BI)
    knob(f"{c}.tune", v, "TUNE", "Oscillator tuning.", 33, panel_scale=BI, physical={"min": -700, "max": 700, "unit": "cents", "note": "approx. +/-7 semitones"})
    knob(f"{c}.vco_lfo_int", v, "LFO INT (VCO)", "Clockwise from centre: LFO to pitch (FRQ). Anticlockwise: LFO to pulse width (PWM, square only); past 3 o'clock equivalent depth the oscillator mutes periodically. No centre catch.", 33,
         panel_scale={"min": -5, "max": 5, "note": "left PWM, right FRQ, centre off"})
    knob(f"{c}.cutoff", f, "CUTOFF", "Filter cutoff.", 35)
    knob(f"{c}.resonance", f, "RESONANCE", "Resonance; self-oscillation above about 3 o'clock.", 35)
    knob(f"{c}.vcf_eg_int", f, "EG INT (VCF)", "Bipolar EG to cutoff; centre off, centre catch.", 35, panel_scale=BI)
    knob(f"{c}.vcf_lfo_int", f, "LFO INT (VCF)", "LFO to cutoff amount.", 36, note="The manual does not say whether this is bipolar; the panel figure shows unipolar markings.", confidence="inferred")
    switch(f"{c}.track", f, "TRACK", "Keyboard tracking of cutoff.", 36, vals([("0", "0", "off"), ("50", "50", "half"), ("100", "100", "full")]))
    switch(f"{c}.vca_mode", a, "MODE", "VCA control source.", 36, vals([("on", "ON", "VCA fully open"), ("gate", "Gate", "fixed gate envelope"), ("eg", "EG", "ADSR")]))
    knob(f"{c}.volume", a, "VOLUME", "Channel level to the individual output and the main mix.", 37)
    knob(f"{c}.pan", o, "PAN", "Stereo position in the main mix; centre catch. No effect on the individual output.", 37, panel_scale={"min": -5, "max": 5, "note": "L to R"})
    for st, fn in (("attack", "Rise time; starts on note on, TRIG or gate."), ("decay", "Fall to sustain while the note is held."), ("sustain", "Level while the note is held."), ("release", "Fall to zero after note off.")):
        knob(f"{c}.{st}", e, st.upper(), fn, 40 if st == "attack" else 41)
    switch(f"{c}.lfo_wave", l, "WAVE (LFO)", "LFO waveform.", 37, vals([("saw_square", "Saw-tooth / square", "descending saw, or square when edit 7 is on"), ("sine", "Sine"), ("sh", "S/H", "sample and hold")]))
    knob(f"{c}.lfo_speed", l, "SPEED / PHASE", "Free: rate 0.05-250 Hz. MIDI clock sync: division (outer legend). LFO sync (channels 2-4): phase 0-180 degrees.", 37,
         physical={"min": 0.05, "max": 250, "unit": "Hz", "note": "free running"},
         note="Clock divisions left to right: 1/1, 1/2, 1/4, 1/4T, 1/8, 1/8T, 1/16, 1/32. Division changes take effect after the current cycle.")
    if n > 1:
        switch(f"{c}.sync", v, f"{n - 1} SYNC > {n}", f"Sync from channel {n - 1}: VCO = hard oscillator sync, LFO = LFO frequency sync with SPEED as phase.", 33,
               vals([("vco", "VCO"), ("off", "OFF"), ("lfo", "LFO")]), confidence="inferred",
               note="Panel shows one VCO/OFF/LFO switch; the text describes VCO (left) and LFO (right) positions separately, so the two syncs are mutually exclusive.")
        knob(f"{c}.fm", v, f"{n - 1} FM > {n}", f"Bipolar FM from the whole of channel {n - 1} (pre-volume): left = VCO pitch (linear FM), right = VCF cutoff; centre off.", 34,
             panel_scale={"min": -5, "max": 5, "note": "left VCO, right VCF, centre off"})
    par(f"{c}.trig", "test", "TRIG", "boolean", f"Plays channel {n} (and channels combined with it): holds a test note or starts/stops a test sequence. In MIDI CH and EDIT modes it assigns settings.",
            [{"type": "panel", "control": "push_button"}], 42)
    par(f"{c}.midi_channel", "voices", f"MIDI channel (channel {n})", "integer", "Receive channel; channels sharing a MIDI channel are combined per PLAYMODE.",
        [{"type": "panel", "control": "push_button", "note": "MIDI CH, SELECT/SEQ to 1-16, then this channel's TRIG button; MIDI CH again to confirm"}], 46, memory="global", range={"min": 1, "max": 16})
    edit(1, f"{c}.bend", v, "PITCH BENDER (VCO)", "Pitch bend to this VCO, fixed about +/-5 semitones.", 49)
    edit(2, f"{c}.mw_pwm", v, "MODULATION WHEEL (PWM)", "Mod wheel (CC1) sets the square-wave pulse width.", 49, note="Great Synthesizers: mod wheel PWM does not reach 0% width, unlike LFO PWM.")
    edit(3, f"{c}.at_vcf", f, "AFTER TOUCH (VCF)", "Channel aftertouch to cutoff, fixed depth.", 49)
    edit(4, f"{c}.vel_vca", a, "VELOCITY (VCA EG)", "Velocity scales the EG's effect on the VCA.", 49)
    edit(5, f"{c}.auto_glide", v, "AUTO GLIDE", "Glide only on overlapping (legato) notes.", 49)
    edit(6, f"{c}.legato", e, "LEGATO", "Overlapping notes do not retrigger the EG.", 49)
    edit(7, f"{c}.lfo_square", l, "LFO WAVE 1: SQUARE", "First LFO waveform becomes square instead of saw-tooth.", 49, default=False)
    edit(8, f"{c}.lfo_midi_sync", l, "LFO MIDI CLOCK SYNC", "LFO follows MIDI (or internal) clock; with no clock the LFO stops at a fixed value.", 49)
edit(9, "clock.internal", "clock", "INTERNAL MIDI CLOCK", "Replaces external MIDI clock with the internal clock (global).", 49, scope="global")
par("clock.tap", "clock", "MIDI CLOCK TEMPO (TAP)", "continuous", "Internal clock tempo, tapped on any TRIG button (set after four taps; TRIG LEDs blink at the tempo).",
    [{"type": "panel", "control": "push_button", "note": "EDIT, SELECT/SEQ to 10, tap a TRIG button four times"}], 50, memory="global", physical={"unit": "BPM", "note": "range not stated"})
switch("global.playmode", "voices", "PLAYMODE", "How combined channels respond to notes.", 46,
       vals([("M1", "M1", "mono unison; also used by any uncombined channel"), ("M2", "M2", "mono, notes rotate through the channels"), ("P1", "P1", "poly, oldest voice stolen; remembers held notes and reassigns freed voices"),
             ("P2", "P2", "poly without held-note memory"), ("D1", "D1", "duo: channels 1+2 and 3+4 as two-oscillator voices, mono alternating; on channel 1's MIDI channel"), ("D2", "D2", "duo: the two pairs played duophonically")]),
       control="rotary_switch")
par("global.select", "test", "SELECT / SEQ", "integer", "Normal mode: 1-4 single notes in different octaves, 5-16 sequences. MIDI CH mode: MIDI channel. EDIT mode: edit parameter.",
    [{"type": "panel", "control": "encoder", "note": "16-position selector"}], 43, range={"min": 1, "max": 16})
switch("global.trig_lock", "test", "TRIG LOCK / 440 Hz", "Left locks all TRIG buttons (live use); right outputs a 440 Hz reference.", 43,
       vals([("lock", "TRIG LOCK"), ("normal", "Centre", "TRIG active"), ("440", "440 Hz")]), confidence="inferred", note="Centre position implied, not described.")
knob("global.master_tune", "voices", "MASTER TUNE", "Tunes all four channels.", 43, panel_scale=BI, physical={"min": -100, "max": 100, "unit": "cents"})
knob("global.master_volume", "master", "MASTER VOLUME", "Stereo outputs and headphones; not the individual outputs.", 43)
par("global.edit", "voices", "EDIT", "boolean", "Enters/leaves edit mode.", [{"type": "panel", "control": "push_button"}], 48)
par("global.midi_ch", "voices", "MIDI CH", "boolean", "Enters/leaves MIDI channel assignment.", [{"type": "panel", "control": "push_button"}], 46)
par("global.power", "master", "POWER", "boolean", "Mains on/off.", [{"type": "rear_panel", "control": "push_button"}], 43)
par("global.factory_reset", "voices", "factory reset", "boolean", "Resets edit parameters and MIDI channel settings.",
    [{"type": "gesture", "gesture": "switch on while holding EDIT and MIDI CH until the LEDs light", "when": "power_on"}], 50)
D["parameters"] = P

# ---------------------------------------------------------------- ports
for n in CH:
    jack(f"jack.ch{n}_ext_in", f"EXT IN / VCO OUT {n} (tip)", "front", "in", "audio", f"ch{n}_mix.ext", "External audio into the channel, in parallel with the VCO.", connector="6.35 mm TRS",
         confidence="inferred", note="Jack size and location (on each channel strip) taken from the figure; size not stated.")
    jack(f"jack.ch{n}_vco_out", f"EXT IN / VCO OUT {n} (ring)", "front", "out", "audio", f"ch{n}_vco.out", "Raw VCO signal before VCF and VCA (insert cable ring).", connector="6.35 mm TRS", confidence="inferred")
    jack(f"jack.ch{n}_out", f"OUT / INSERT {n} (tip)", "front", "out", "audio", f"ch{n}_out.send", "Individual channel output (post VOLUME, pre PAN); insert send with an insert cable.", connector="6.35 mm TRS", confidence="inferred")
    jack(f"jack.ch{n}_insert_ret", f"OUT / INSERT {n} (ring)", "front", "in", "audio", f"ch{n}_out.ret", "Insert return to the main mix.", connector="6.35 mm TRS", confidence="inferred",
         note="Tip/ring roles inferred from the manual (tip = individual output); insert point in the chain not stated.")
    jack(f"jack.cv{n}", f"1V/OCTAVE CV INPUT {n}", "rear", "in", "cv", f"voices.cv{n}", "Optional: 1 V/oct pitch for channel n, up to 5 V; replaces MIDI note pitch and gate for that channel only (other MIDI functions still work).", connector="6.35 mm", confidence="inferred",
         note="Optional retrofit; jack location and size not stated.")
    jack(f"jack.gate{n}", f"GATE INPUT {n}", "rear", "in", "gate", f"voices.gate_in{n}", "Optional: gate 2.5-10 V, rising edge, triggers the EG and gate envelope.", connector="6.35 mm", confidence="inferred", note="Optional factory fit; quarter-inch jacks per Sound On Sound; panel position not stated.")
jack("jack.out_l", "OUTPUT L", "rear", "out", "audio", "master.left", "Stereo mix left, unbalanced; rear panel is recessed (right-angled plugs may be needed in a rack).")
jack("jack.out_r", "OUTPUT R", "rear", "out", "audio", "master.right", "Stereo mix right, unbalanced.")
jack("jack.phones", "HEADPHONES", "front", "out", "audio", "master.phones", "Headphones, level by MASTER VOLUME.", connector="6.35 mm TRS", confidence="inferred", note="Location and size not stated in any source found.")
jack("jack.midi_in", "MIDI IN", "rear", "in", "midi", "midi.in", "MIDI input.", connector="5-pin DIN")
jack("jack.midi_thru", "MIDI THRU", "rear", "out", "midi", "midi.thru", "Copy of MIDI IN.", connector="5-pin DIN")
J.append({"id": "mains", "label": "MAINS IN", "location": "rear", "direction": "in", "signal": "power", "connector": "IEC mains inlet", "node": None,
          "function": "Internal switching supply, 90-240 V AC, 50/60 Hz.", "confidence": "inferred", "note": "IEC inlet type inferred from the supplied power cord."})
D["ports"] = J

# ---------------------------------------------------------------- connections
con("midi.notes", "voices.notes", "notes")
con("test.notes", "voices.test", "notes", {"not_equals": "lock", "param": "global.trig_lock"}, note="TRIG buttons inactive in edit and MIDI CH modes.")
con("midi.clock", "clock.midi_in", "clock", {"param": "clock.internal", "equals": False})
con("ref.out", "master.ref", "audio", eq("global.trig_lock", "440"))
for n in CH:
    c, v, f, a, e, g, l, o, x = f"ch{n}", *(f"ch{n}_{k}" for k in ("vco", "vcf", "vca", "eg", "genv", "lfo", "out", "mix"))
    con(f"voices.pitch{n}", f"{v}.pitch_cv", "cv", note="Includes glide, MASTER TUNE and TUNE; ignored when OCTAVE is HI or LO.")
    con("midi.bend", f"{v}.pitch_cv", "cv", eq(f"{c}.bend", True), note="about +/-5 semitones")
    con(f"{e}.out", f"{v}.pitch_cv", "cv", amount=f"{c}.vco_eg_int")
    con(f"{l}.out", f"{v}.pitch_cv", "cv", amount=f"{c}.vco_lfo_int", note="clockwise half of LFO INT")
    con(f"{l}.out", f"{v}.pw_cv", "cv", amount=f"{c}.vco_lfo_int", note="anticlockwise half of LFO INT; square wave only")
    con("midi.modwheel", f"{v}.pw_cv", "cv", eq(f"{c}.mw_pwm", True), note="manual pulse width; no panel control")
    con(f"{v}.out", f"{x}.vco", "audio", {"param": f"{c}.wave", "not_equals": "off"})
    con(f"{x}.out", f"{f}.in", "audio")
    con(f"{e}.out", f"{f}.cutoff_cv", "cv", amount=f"{c}.vcf_eg_int")
    con(f"{l}.out", f"{f}.cutoff_cv", "cv", amount=f"{c}.vcf_lfo_int")
    con(f"voices.pitch{n}", f"{f}.cutoff_cv", "cv", {"param": f"{c}.track", "not_equals": "0"}, amount=f"{c}.track")
    con("midi.aftertouch", f"{f}.cutoff_cv", "cv", eq(f"{c}.at_vcf", True), note="fixed depth")
    con(f"{f}.out", f"{a}.in", "audio")
    con(f"voices.gate{n}", f"{e}.gate", "gate", note="retriggers per note unless LEGATO is on")
    con(f"voices.gate{n}", f"{g}.gate", "gate")
    con(f"{e}.out", f"{a}.cv", "cv", eq(f"{c}.vca_mode", "eg"))
    con("midi.velocity", f"{a}.cv", "cv", {"all": [eq(f"{c}.vca_mode", "eg"), eq(f"{c}.vel_vca", True)]}, note="scales the EG amount")
    con(f"{g}.out", f"{a}.cv", "cv", eq(f"{c}.vca_mode", "gate"), note="ON mode holds the VCA open (no connection)")
    con(f"{a}.out", f"{o}.in", "audio")
    con(f"{a}.out", f"{o}.ret", "audio", broken_by=f"jack.ch{n}_insert_ret", confidence="inferred")
    con(f"{o}.main", f"master.ch{n}", "audio", amount=f"{c}.pan")
    con("clock.out", f"{l}.clock_in", "clock", eq(f"{c}.lfo_midi_sync", True), note="channel-to-channel LFO sync takes priority")
    if n > 1:
        p = f"ch{n - 1}"
        con(f"{p}_vco.out", f"{v}.sync_in", "sync", eq(f"{c}.sync", "vco"), note="hard sync")
        con(f"{p}_lfo.out", f"{l}.sync_in", "sync", eq(f"{c}.sync", "lfo"), note="SPEED becomes phase 0-180 degrees")
        con(f"{p}_vca.fm_send", f"{v}.fm_in", "audio", amount=f"{c}.fm", note="left half of FM knob; linear FM; whole previous channel (VCO, VCF, VCA, EG, LFO) pre-volume")
        con(f"{p}_vca.fm_send", f"{f}.fm_in", "audio", amount=f"{c}.fm", note="right half of FM knob")
D["connections"] = C

D["indicators"] = ([{"id": f"ch{n}_trig_led", "module": "test", "label": f"TRIG {n} LED (red)", "kind": "led", "function": "Lights when the channel is triggered; in EDIT/MIDI CH modes shows the channel's setting; blinks with tap tempo."} for n in CH]
                   + [{"id": f"ch{n}_eg_led", "module": f"ch{n}_eg", "label": f"EG {n} LED (green)", "kind": "led", "function": "Brightness follows the envelope output (Sound On Sound)."} for n in CH]
                   + [{"id": f"ch{n}_lfo_led", "module": f"ch{n}_lfo", "label": f"LFO {n} LED (green)", "kind": "led", "function": "Brightness follows the LFO output (Sound On Sound)."} for n in CH]
                   + [{"id": "edit_led", "module": "voices", "label": "EDIT LED (green)", "kind": "led", "function": "Edit mode active; lights at factory reset."},
                      {"id": "midi_ch_led", "module": "voices", "label": "MIDI CH LED (green)", "kind": "led", "function": "MIDI channel mode; blinks with received clock when any LFO is clock-synced."},
                      {"id": "power_led", "module": "master", "label": "status LED (red)", "kind": "led", "function": "Power on; above MASTER TUNE."}])
D["behaviours"] = [
    {"id": "b01", "name": "Combining channels", "applies_to": ["voices"], "rule": "Channels set to the same MIDI channel are combined and played per PLAYMODE; an uncombined channel always behaves as M1. D1/D2 always pair 1+2 and 3+4 on channel 1's MIDI channel."},
    {"id": "b02", "name": "Voice stealing", "applies_to": ["voices"], "rule": "In P1/P2 a fifth note replaces the oldest voice; P1 remembers held notes and gives a freed voice back to a held note, P2 does not."},
    {"id": "b03", "name": "Chained channels", "applies_to": [f"ch{n}_vco" for n in (2, 3, 4)], "rule": "Channel n-1 is the source for channel n's sync and FM. Its whole voice (VCO, VCF, VCA, EG, LFO) is the FM modulator, independent of its VOLUME; set its VCA to ON for static FM or EG for dynamic FM."},
    {"id": "b04", "name": "LFO sync priority", "applies_to": [f"ch{n}_lfo" for n in CH], "rule": "Channel-to-channel LFO sync overrides MIDI clock sync. A clock-synced LFO with no clock stops at a fixed value; division changes take effect after the current cycle."},
    {"id": "b05", "name": "PWM via LFO INT", "applies_to": [f"ch{n}_vco" for n in CH], "rule": "Anticlockwise LFO INT modulates pulse width (square only); deep settings mute the oscillator in time with the LFO, useful with square or S/H LFO for rhythmic breakups. Sine LFO gives a detune-like thickening."},
    {"id": "b06", "name": "Fixed-frequency octave", "applies_to": [f"ch{n}_vco" for n in CH], "rule": "OCTAVE HI or LO ignores MIDI and CV pitch; the VCO runs at a fixed frequency."},
    {"id": "b07", "name": "CV/gate option", "applies_to": ["voices"], "rule": "With the option fitted, each channel is addressed directly and playmodes do not apply; a plug in a CV input removes MIDI pitch control for that channel."},
    {"id": "b08", "name": "Test sequences", "applies_to": ["test"], "rule": "TRIG holds a test note (SELECT 1-4) or starts/stops a sequence (5-16); moving SELECT stops it. Combined channels trigger together per playmode. Sequences cannot sync to MIDI clock."},
    {"id": "b09", "name": "Resonance level", "applies_to": [f"ch{n}_vcf" for n in CH], "rule": "The manual says output level falls as resonance rises; Great Synthesizers reports it rises, as a deliberate Vermona choice (see inconsistencies). Reviewers note audible noise at high resonance with low cutoff."},
    {"id": "b10", "name": "Mono plug in OUT/INSERT", "applies_to": [f"ch{n}_out" for n in CH], "rule": "A mono plug grounds the insert return, so the channel leaves the main mix; use a stereo (TRS) cable or insert cable to take the individual output and keep it in the mix (inferred from the insert wiring and a Great Synthesizers note)."},
]
D["example_patches"] = [
    {"id": "stack", "name": "Four-layer stack (M1)", "source": "manual", "settings": {"global.playmode": "M1", "ch1.wave": "saw", "ch2.wave": "square", "ch2.resonance": 8, "ch3.wave": "square", "ch4.sync": "vco", "ch4.wave": "square", "ch4.decay": 2, "ch1.pan": -4, "ch2.pan": 4},
     "description": "All four channels on one MIDI channel: 1 a heavily filtered saw foundation, 2 a PWM square with high resonance, 3 and 4 a short sync sound for attack; spread in stereo. Values illustrative.", "confidence": "inferred"},
    {"id": "round_robin", "name": "Rotating sequence (M2)", "source": "manual", "settings": {"global.playmode": "M2", "ch1.pan": -5, "ch2.pan": -2, "ch3.pan": 2, "ch4.pan": 5},
     "description": "Same notes cycle through four differently set and panned channels, so a sequence sounds like several interleaved lines. Switch between M1 and M2 while it plays.", "confidence": "stated"},
    {"id": "sync_lead", "name": "Classic sync", "source": "manual", "settings": {"ch2.sync": "vco", "ch2.wave": "square", "ch2.octave": "4", "ch1.octave": "16", "ch2.vco_eg_int": 4},
     "description": "Channel 2 synced to channel 1 at least two octaves higher, or swept by the EG; square wave recommended.", "confidence": "stated"},
    {"id": "static_fm", "name": "Static FM", "source": "manual", "settings": {"ch1.wave": "sine", "ch1.vca_mode": "on", "ch2.wave": "sine", "ch2.fm": -3},
     "description": "Sine carrier and modulator; modulator VCA set to ON for constant FM (use EG for dynamic FM).", "confidence": "stated"},
    {"id": "pwm_breakup", "name": "Rhythmic PWM breakup", "source": "manual", "settings": {"ch1.wave": "square", "ch1.lfo_wave": "sh", "ch1.vco_lfo_int": -4},
     "description": "Deep anticlockwise LFO INT with S/H or square LFO mutes the oscillator rhythmically.", "confidence": "stated"},
    {"id": "filter_osc", "name": "Playable self-oscillating filter", "source": "manual", "settings": {"ch1.wave": "off", "ch1.resonance": 9, "ch1.track": "100", "ch1.vcf_eg_int": 0},
     "description": "Resonance past 3 o'clock, full tracking, EG to cutoff off: sine at cutoff playable over about three octaves.", "confidence": "stated"},
]
D["midi"] = {
    "receives": [{"message": "note_on"}, {"message": "note_off"}, {"message": "velocity", "note": "to VCA EG amount if edit 4 is on"}, {"message": "pitch_bend", "note": "+/-5 semitones if edit 1 is on"},
                 {"message": "control_change", "note": "CC1 mod wheel to pulse width if edit 2 is on"}, {"message": "channel_pressure", "note": "to cutoff if edit 3 is on"}, {"message": "clock"}],
    "transmits": [], "thru": True,
    "cc_map": {"1": "modulation wheel: pulse width of channels with edit 2 on"},
    "channel_note": "Each synth channel has its own MIDI channel (1-16); D1/D2 use channel 1's.",
    "note": "No other CCs, program change or MIDI out mentioned in the manual.",
}
D["specifications"] = {
    "voices": 4, "vco": {"waveforms": "sine, triangle, square, saw-tooth, white noise", "footages": "4', 8', 16', 32', HI, LO", "tune": "+/-7 semitones (approx.)", "fm": "linear, from previous channel"},
    "vcf": "24 dB/oct resonant low-pass, self-oscillating, tracking 0/50/100%", "lfo": "0.05-250 Hz; 8 MIDI clock divisions; phase 0-180 degrees when synced", "master_tune": "+/-1 semitone",
    "pitch_bend": "+/-5 semitones (fixed)", "outputs": "stereo main (unbalanced), headphones, 4 individual out/insert, 4 ext in/VCO out", "midi": "IN, THRU (5-pin DIN)",
    "cv_gate_option": "4 x 1 V/oct (up to 5 V), 4 x gate (2.5-10 V)", "power": "internal switching supply 90-240 V AC 50/60 Hz", "manual_date": "2020-07",
    "dimensions_mm": {"width": 435, "depth": 315, "height": 105}, "weight_kg": 3.7, "dimensions_source": "Martin Pas (approx.)",
    "rack": "19-inch, 7U panel; rack ears sold separately", "case": "steel", "note_range": "VCO 4'-32' footages plus free-running HI/LO; CV input up to 5 V (5 octaves)",
}
D["omitted_from_source"] = ["German section (pages 1-26)", "safety and installation instructions", "general explanations of sync, FM and filtering"]
D["not_in_source"] = ["envelope and glide time ranges (not found online)", "HI/LO frequency ranges (reviews say both reach sub-audio)", "internal clock tempo range (not found online)",
                      "contents of the 12 test sequences (not found online)", "CV/gate jack positions (not found online)", "headphone jack position (not found online)"]
D["source_inconsistencies"] = [
    "Oscillator sync: 'The same is true for synthesizer channels 2 to 3, and synthesizer channels 3 to 2'; the second should be 3 to 4.",
    "OCTAVE: the text lists 4', 8', 16' and 32' as the positions, then refers to HI and LO settings without introducing them; the panel figure shows six positions.",
    "The FM control is called 'FM switches' in the VCF section and 'FM controls' in the VCO section; the figure shows a knob.",
    "Oscillator sync and LFO sync are described as 'the SYNC switch' set left (VCO) or right (LFO), implying one three-way switch; never stated outright.",
    "D1 is described as 'monophonic alternating voice-fetching, similar to M1 playmode', but M1 is unison and M2 is the alternating mode.",
    "MASTER VOLUME 'doesn't affect the individual synthesizer channel outputs (see EXT IN/VCO OUT on page 42)'; the individual output is OUT/INSERT.",
    "Edit parameter 10 says tempo is set 'using the TAP-button'; there is no TAP button, the TRIG buttons are tapped.",
    "Getting Started says 'Press the POWER button'; later the POWER switch is described as on the rear.",
    "Edit parameters 1-4 are headed 'Edit Mode n' and 5-10 'Edit Parameter n'.",
    "Edit 9 is global, but enabling it is described as lighting 'the corresponding red LEDs above the TRIG buttons'.",
    "Typos: 'User Gude' in every footer; 'audio-glide' for auto glide; LFO section heading 'SPEED Respectively SPEED/PHASE' while the panel reads 'PHASE / SPEED'.",
    "Resonance: the manual says 'With increasing resonance, the volume decreases'; Great Synthesizers says volume rises with resonance as a deliberate Vermona design choice.",
    "D1/D2: the manual has D1 alternating and D2 duophonic, as do Sound On Sound and Great Synthesizers; Martin Pas lists D1 as unison and D2 as rotating.",
    "Edit timing: the manual says edit 7 changes are 'audible immediately'; Sound On Sound says edits go live only when edit mode is exited.",
    "LFO waveforms: Bonedo lists saw, triangle and S/H; the manual and panel give saw (or square), sine and S/H.",
    "Rack height: Sound On Sound and Bonedo give 7U; a Perfect Circuit listing gives 5U (the MKI size).",
    "LFO WAVE is described as offering 'Sample & Hold, sine, descending saw-tooth and square', but the switch has three positions; square replaces saw only via edit 7.",
]
D["modelling_gaps"] = [
    {"topic": "Bipolar controls", "detail": "LFO INT (VCO) and FM split into two targets by knob direction; modelled as two connections sharing one amount parameter, with notes saying which half drives which."},
    {"topic": "Insert", "detail": "Insert return modelled as a normalled input after the VCA, before PAN; position inferred."},
    {"topic": "Velocity", "detail": "Velocity scales the EG amount on the VCA; modelled as a switched CV connection into the VCA."},
    {"topic": "Edit parameters", "detail": "Set with EDIT + SELECT/SEQ + TRIG; modelled as boolean parameters with access notes and memory 'global'."},
    {"topic": "Optional CV/gate", "detail": "Factory/retrofit option; ports included with confidence speculative; panel location unknown."},
    {"topic": "Tracking amount", "detail": "TRACK is an enum used as a connection amount (0 disables the connection)."},
]
order = ["schema_version", "device", "architecture", "modules", "parameters", "ports", "connections", "indicators", "behaviours", "example_patches", "midi", "specifications",
         "omitted_from_source", "not_in_source", "source_inconsistencies", "modelling_gaps"]
path = "/mnt/user-data/outputs/vermona-perfourmer-mk2_synth.json"
with open(path, "w", encoding="utf-8") as fh:
    json.dump({k: D[k] for k in order}, fh, indent=2, ensure_ascii=False)
    fh.write("\n")
print("written", path, len(M), "modules", len(P), "parameters", len(J), "ports", len(C), "connections")
