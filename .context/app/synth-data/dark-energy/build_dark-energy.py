#!/usr/bin/env python3
"""Assemble the Doepfer Dark Energy, Dark Energy II and Dark Energy III device files (schema 0.13.0).

One analogue voice (VCO > VCF > VCA, ADSR, two LFOs) with a built-in USB/MIDI-to-CV interface,
arpeggiator and patch points. The three versions share the panel layout, the MIDI interface and most ids:

  Dark Energy (2009):   triangle-core VCO (saw/off/triangle + square), 24 dB/oct low pass with XM (unipolar)
                        and LM (linear FM from the VCO triangle); VCA A input normalled; LFO1 and envelope outputs.
  Dark Energy II (2012): saw-core VCO (saw/off/clipped inverted saw + square), 12 dB multimode filter
                        (LP > notch > HP > BP crossfade, MODE knob), XFM bipolar, no LM; VCA A input adds.
  Dark Energy III (2018): as II but waveform switch saw/off/triangle, linear VCA, and LFO1/LFO2 RESET inputs
                        in place of the LFO1 and envelope outputs.

Sources: Doepfer user manuals (©2009, ©2012, ©2018), plus Doepfer product pages, FAQ and II/III technical
documents, and launch news and reviews (listed in device.sources). manual_ref values are printed page numbers,
which match across the three manuals (contents tables agree).
"""
import json

U10 = {"min": 0, "max": 10, "note": "printed 0-10 scale"}
BI = {"min": -5, "max": 5, "note": "printed -5 to +5 scale; centre = 0"}
ORDER = ["schema_version", "device", "architecture", "modules", "parameters", "ports", "connections", "indicators", "behaviours", "example_patches", "midi",
         "specifications", "omitted_from_source", "not_in_source", "source_inconsistencies", "modelling_gaps"]


WEB_COMMON = [
    {"id": "doepfer_faq", "title": "Doepfer: Dark Energy FAQ", "kind": "other", "url": "https://doepfer.de/faq/Dark_Energy_faq.htm",
     "note": "Glide kit (1M log pot on interface JP4, CV1 only, same for all versions); AC only, 400 mA (I, III) / 800 mA (II); reset note range 36-96; Mode pot not screwed to the panel."},
]
WEB = {
    "de1": [{"id": "doepfer_page", "title": "Doepfer: Dark Energy product page", "kind": "other", "url": "https://doepfer.de/Dark_Energy_e.htm",
             "note": "185 x 145 x 75 mm, 1.2 kg; EUR 428; triangle core 10 Hz-12 kHz; VCA exp -20 to -80/90 dB, linear -20 to 0 dB; envelope out 0 to +6 V; inverted LFO1 out -2.5 to +2.5 V; stand-alone version of the A-111-5."},
            {"id": "sos_2010", "title": "Sound On Sound: Doepfer Dark Energy review (January 2010)", "kind": "review", "url": "https://www.soundonsound.com/reviews/doepfer-dark-energy",
             "note": "GBP 349 / USD 625; CEM3394 filter; tune about +/-5 semitones; LFO high range about 5 kHz, slowest about a minute; attack up to almost a minute; glide option GBP 20."},
            {"id": "gearjunkies_2009", "title": "Gearjunkies: Doepfer will introduce Dark Energy at the Musikmesse (23 March 2009)", "kind": "news", "url": "https://www.gearjunkies.com/2009/03/doepfer-will-introduce-dark-energy-at-the-musikmesse",
             "note": "Planned EUR 400, release June 2009; A-111-5 module version with gate normalled to the A-100 bus by jumpers."},
            {"id": "bonedo_de1", "title": "Bonedo: Doepfer Dark Energy test", "kind": "review", "url": "https://www.bonedo.de/artikel/doepfer-dark-energy/3",
             "note": "LFOs far below 1 Hz up into audio; fast envelope; no glide as standard."}] + WEB_COMMON,
    "de2": [{"id": "doepfer_page", "title": "Doepfer: Dark Energy II product page", "kind": "other", "url": "https://doepfer.de/Dark_Energy_II_e.htm",
             "note": "185 x 145 x 75 mm, 1.2 kg; EUR 449 (later list); VCO about 32 Hz (C0) to 4.2 kHz (C8); warm-up up to 30 minutes; envelope out 0 to +6 V; 12-15 V AC min. 800 mA; first series wrongly labelled 15V AC/400mA."},
            {"id": "tech_info", "title": "Doepfer: Dark Energy II technical information (jumpers and trimmers)", "kind": "service_manual", "url": "https://doepfer.de/pdf/Dark_Energy_II_technical_information.pdf",
             "note": "Voice board JP1-JP18, interface board JP1-JP15, trimmers P17-P22 and P1."},
            {"id": "synthtopia_2012", "title": "Synthtopia: Dark Energy 2 synthesizer (18 October 2012)", "kind": "news", "url": "https://synthtopia.com/?p=43575",
             "note": "EUR 428; first series pre-ordered; replaced the Dark Energy because the CEM3394 was no longer available."},
            {"id": "musicradar_2012", "title": "MusicRadar: Doepfer Dark Energy II now available (5 December 2012)", "kind": "news", "url": "https://www.musicradar.com/news/tech/doepfer-dark-energy-ii-now-available-568117", "note": "EUR 428."},
            {"id": "juno_review", "title": "Juno Daily: Doepfer Dark Energy II review", "kind": "review", "url": "https://www.juno.co.uk/junodaily/?p=61203",
             "note": "Louder than the original; XFM bipolar where the original was positive only."}] + WEB_COMMON,
    "de3": [{"id": "doepfer_page", "title": "Doepfer: Dark Energy III product page", "kind": "other", "url": "https://doepfer.de/Dark_Energy_III_e.htm",
             "note": "185 x 145 x 75 mm, 1.2 kg; EUR 479 (line mislabelled 'Dark Energy II'); VCO about 32 Hz-4.2 kHz, no warm-up, tracks over at least 8 octaves; linear VCA; LFO1 out and Envelope out removed."},
            {"id": "tech_info", "title": "Doepfer: Dark Energy III technische Hinweise (jumpers and trimmers, German)", "kind": "service_manual", "url": "https://www.doepfer.de/pdf/Dark_Energy_III_technische_Hinweise.pdf",
             "note": "Voice board JP1-JP21, interface board JP1-JP15, trimmers P17-P22 and P1; no newer firmware available."},
            {"id": "synthtopia_2018", "title": "Synthtopia: Doepfer Dark Energy III now available (5 July 2018)", "kind": "news", "url": "https://www.synthtopia.com/content/2018/07/05/doepfer-dark-energy-iii-analog-synthesizer-now-available/",
             "note": "EUR 479; says a triangle waveform is central to the VCO core; no warm-up; linear VCA."},
            {"id": "gearnews_namm2018", "title": "Gearnews: NAMM 2018 Doepfer Dark Energy III", "kind": "news", "url": "https://www.gearnews.com/namm-2018-doepfer-dark-energy-iii-updates-original-semi-modular-desktop-synth", "note": "Announced January 2018."}] + WEB_COMMON,
}
HIST = {
    "de1": [{"version": "Dark Energy", "date": "announced Musikmesse 2009 (planned June 2009); reviewed January 2010", "note": "Triangle-core VCO, CEM3394-based 24 dB low pass. Discontinued when the CEM3394 ran out.", "confidence": "stated"}],
    "de2": [{"version": "Dark Energy II", "date": "announced October 2012, shipping December 2012", "note": "Redesign after the CEM3394 ran out: saw-core VCO, 12 dB multimode filter, exponential VCA, more pin headers.", "confidence": "stated"}],
    "de3": [{"version": "Dark Energy III", "date": "announced NAMM January 2018, available July 2018", "note": "Linear VCA, no VCO warm-up, LFO reset inputs in place of LFO1 and Envelope outputs, more rewirable pin headers. Now discontinued.", "confidence": "stated"}],
}
LAUNCH = {"de1": {"price_eur": 428, "price_eur_planned": 400, "price_gbp": 349, "price_usd": 625, "confidence": "stated"},
          "de2": {"price_eur": 428, "price_eur_later": 449, "confidence": "stated"},
          "de3": {"price_eur": 479, "confidence": "stated"}}


def build(v):
    one, two, three = v == "de1", v == "de2", v == "de3"
    multi = not one  # II and III share the multimode filter
    name = {"de1": "Dark Energy", "de2": "Dark Energy II", "de3": "Dark Energy III"}[v]
    dev_id = {"de1": "doepfer-dark-energy", "de2": "doepfer-dark-energy-ii", "de3": "doepfer-dark-energy-iii"}[v]
    D = {"schema_version": "0.13.0"}
    M, P, J, C, CC = [], [], [], [], {}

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

    def knob(id, module, label, fn, ref, **kw):
        kw.setdefault("panel_scale", U10)
        par(id, module, label, "continuous", fn, [{"type": "panel", "control": "knob"}], ref, **kw)

    def switch(id, module, label, fn, ref, values, **kw):
        par(id, module, label, "enum", fn, [{"type": "panel", "control": "toggle_switch"}], ref, values=values, **kw)

    def learn(id, module, label, fn, values, pcs, default, ref=21, kind="enum", **kw):
        msg = "; ".join(f"{val}: Program Change #{n}" for val, n in pcs)
        par(id, module, label, kind, fn, [{"type": "midi", "message": f"Program Change in learn mode ({msg}; numbering 1-128)"}], ref, memory="global",
            values=values, default=default, **kw)

    def vals(xs):
        return [{"value": x} if isinstance(x, str) else {"value": x[0], "label": x[1], **({"meaning": x[2]} if len(x) > 2 else {})} for x in xs]

    def jack(id, label, loc, d, sig, node, fn, connector="3.5 mm", **kw):
        j = {"id": id, "label": label, "location": loc, "direction": d, "signal": sig, "connector": connector, "node": node, "function": fn}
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

    def eq(p, val):
        return {"param": p, "equals": val}

    # ------------------------------------------------------------ device / architecture
    src_file = {"de1": "Dark_Energy_Manual.pdf", "de2": "Dark_Energy_II_Manual.pdf", "de3": "Dark_Energy_III_Manual.pdf"}[v]
    year = {"de1": "2009", "de2": "2012", "de3": "2018"}[v]
    D["device"] = {
        "id": dev_id, "manufacturer": "Doepfer Musikelektronik GmbH (Gräfelfing, Germany)", "model": name,
        "category": "Compact analogue monophonic desktop synthesiser with USB/MIDI-to-CV interface and patch points",
        "based_on": "Doepfer A-100 modular circuits in a desktop case. "
                    + ("First version." if one else "Successor to the Dark Energy; same panel layout and MIDI interface, new VCO core and multimode filter." if two
                       else "Third version; same panel and MIDI interface as Dark Energy II, with LFO reset inputs replacing two outputs and a linear VCA."),
        "sources": [{"id": "manual", "title": f"Doepfer {name} user manual (English)", "kind": "user_manual", "file": src_file,
                     "note": f"©{year}. Panel figure, rear panel figure and full signal-path diagram read as extracted text."}] + WEB[v],
        "history": HIST[v],
        "launch": LAUNCH[v],
        "family": [{"model": "Dark Energy", "manual_date": "2009", "relation": "first version" if not one else "this file"},
                   {"model": "Dark Energy II", "manual_date": "2012", "relation": "this file" if two else "sibling"},
                   {"model": "Dark Energy III", "manual_date": "2018", "relation": "this file" if three else "sibling"}],
        "sibling_files": [x for x in ("doepfer-dark-energy", "doepfer-dark-energy-ii", "doepfer-dark-energy-iii") if x != dev_id],
    }
    D["architecture"] = {
        "synthesis": "subtractive",
        "synthesis_note": ("One VCO (square with variable width plus saw or triangle) into a 24 dB/oct low pass, then VCA. ADSR and two LFOs reach VCO pitch, pulse width, cutoff and VCA through source switches."
                           if one else "One VCO (square with variable width plus one of two "
                           + ("saw shapes" if two else "saw or triangle")
                           + ") into a 12 dB/oct multimode filter (LP/notch/HP/BP crossfade), then VCA. ADSR and two LFOs reach VCO pitch, pulse width, cutoff and VCA through source switches."),
        "signal_path": "analogue", "signal_path_note": "Analogue VCO, VCF, VCA, ADSR and LFOs; digital USB/MIDI-to-CV interface and arpeggiator.",
        "voices": 1, "polyphony_mode": "monophonic", "patch_memory": False,
        "patch_memory_note": "No sound memory. Learn-mode settings (channel, reference note, velocity, retrigger, key assign, arpeggiator mode and sync, CV4 controller) are stored in non-volatile memory.",
        "semi_modular": True, "semi_modular_note": "Normalled internally with CV1 to the VCO and the MIDI gate to the ADSR; patch points add CVs (VCO F adds, it does not replace). Rear CV1-CV4 and gate outputs let it drive other gear.",
        "panel_counts": {"knobs": 16, "switches": 12, "buttons": 1, "leds": 4, "front_jacks": 9, "rear_jacks": 7},
        "panel_counts_note": ("Knobs: Tune, FM, PW, PWM, Freq, XM, LM, Res, Amp, AM, LFO1 Frequ, LFO2 Frequ, Attack, Decay, Sustain, Release; "
                              if one else "Knobs: Tune, FM, PW, PWM, Freq, XFM, Mode, Res, Amp, AM, LFO1 Frequ, LFO2 Frequ, Attack, Decay, Sustain, Release; ")
        + "switches: VCO Range, FM Source, PWM Source, Waveform, "
        + ("XM Source" if one else "XFM Source")
        + ", Track, AM Source, LFO1 Range, LFO1 Shape, LFO2 Range, LFO2 Shape, ADSR Range; button: Learn (rear); LEDs: ADSR (blue), LFO1 and LFO2 (yellow/red), Gate (rear). "
        + "Front jacks: VCO F, VCO PW, VCF F, VCA A, Gate, Ext. Audio, "
        + ("LFO1 out, Envelope out, Audio out. " if not three else "Reset LFO1, Reset LFO2, Audio Out. ")
        + "Rear: CV4, CV3, CV2, CV1, Gate out (3.5 mm), MIDI In, USB, power.",
        "summary": "MIDI/USB note > CV1 > VCO (+VCO F, FM from LFO1 or ADSR; PW from knob, VCO PW, PWM from LFO2 or ADSR) + Ext. Audio > "
                   + ("24 dB low pass (XM from LFO2 or ADSR, LM from VCO triangle, tracking, VCF F)" if one else "12 dB multimode filter (XFM from LFO2 or ADSR, tracking, VCF F, MODE crossfade)")
                   + " > VCA (Amp + AM from LFO1 or ADSR, VCA A) > Audio out.",
    }
    # ------------------------------------------------------------ modules
    mod("midi", "midi_to_cv", "USB/MIDI-to-CV interface", "rear", "Converts MIDI (DIN or USB, class compliant) to CV1 note (1 V/oct, 0-5 V, internally to the VCO), CV2 pitch bend, CV3 volume (CC 7, optionally x velocity), "
        "CV4 learned controller (default CC 1, optionally x velocity) and gate (internally to the ADSR, also on the rear Gate socket). Settings by learn mode.",
        ["midi.din_in", "midi.usb_in"], ["midi.cv1", "midi.cv2", "midi.cv3", "midi.cv4", "midi.gate"], {"cv1_range_v": [0, 5], "note_range_octaves": 5})
    mod("arp", "arpeggiator", "Arpeggiator", "none (MIDI)", "Note, hold or overwrite modes, up to 6 notes, order as played, internal tempo (mod wheel) or MIDI clock; gate length and octave span by CC. Plays through CV1 and the gate.",
        [], [], {"max_notes": 6, "direction": "as played"})
    mod("vco", "oscillator", "VCO", "vco",
        ("Triangle-core VCO, about 10 Hz-12 kHz. Square with variable width summed with saw or triangle (Waveform switch)." if one else
         "Saw-core VCO, about 10 Hz-12 kHz. Square with variable width summed with " + ("saw or clipped inverted saw" if two else "saw or triangle") + " (Waveform switch)."),
        ["vco.pitch_cv", "vco.pw_cv"], ["vco.out"] + (["vco.triangle"] if one else []),
        {"core": "triangle" if one else "sawtooth", "range_hz": [10, 12000], "waveforms": ["pulse", "sawtooth", "triangle" if not two else "clipped inverted sawtooth"]})
    if one:
        mod("vcf", "filter", "VCF", "vcf", "24 dB/oct low pass, about 12 octaves, self-oscillating. Exponential FM (XM) from LFO2 or ADSR, linear FM (LM) from the VCO triangle, tracking half/off/full, VCF F 1 V/oct input.",
            ["vcf.in", "vcf.cutoff_cv", "vcf.lin_fm"], ["vcf.out"], {"mode": "lowpass", "slope_db_oct": 24, "self_oscillation": True, "range_octaves": 12})
    else:
        mod("vcf", "filter", "VCF", "vcf", "12 dB/oct multimode filter, about 12 octaves; MODE crossfades low pass > notch > high pass (about centre) > band pass (near fully right). Self-oscillates depending on mode. "
            "Exponential FM (XFM, bipolar) from LFO2 or ADSR, tracking half/off/full, VCF F 1 V/oct input.",
            ["vcf.in", "vcf.cutoff_cv"], ["vcf.out"], {"mode": "multimode", "modes": ["lowpass", "notch", "highpass", "bandpass"], "slope_db_oct": 12, "self_oscillation": True, "range_octaves": 12})
    mod("vca", "vca", "VCA", "vca",
        ("VCA with exponential response from about -90 to -20 dB and linear from -20 to 0 dB. Amp sets a static level; AM adds LFO1 or ADSR." if one else
         "VCA with " + ("exponential" if two else "linear") + " response. Amp sets a static level; AM adds LFO1 or ADSR."),
        ["vca.in", "vca.cv"], ["vca.out"], {"response": "exponential/linear" if one else "exponential" if two else "linear"})
    mod("adsr", "envelope", "ADSR", "envelope", "ADSR, about +8 V peak, three time ranges (long/short/medium). Triggered by the MIDI gate or the front Gate input (0/+5 to +12 V).",
        ["adsr.gate"], ["adsr.out"], {"stages": "ADSR", "peak_v": 8})
    for n, dst in ((1, "VCO pitch (FM) and VCA (AM)"), (2, "VCO pulse width (PWM) and VCF (" + ("XM" if one else "XFM") + ")")):
        ins = [f"lfo{n}.reset"] if three else []
        outs = [f"lfo{n}.out"] + ([f"lfo{n}.inverted"] if n == 1 and not three else [])
        mod(f"lfo{n}", "lfo", f"LFO{n}", f"lfo{n}", f"Triangle or square (or off), ranges low (up to about a minute per cycle), medium and audio. Feeds {dst}."
            + (" Front RESET input restarts the wave from zero on a rising gate of +5 V or more." if three else "")
            + (" Inverted copy on the front LFO1 socket." if n == 1 and not three else ""),
            ins, outs, {"waveforms": ["triangle", "square"]})
    mod("out", "output", "Audio output", "front", "Mono audio output, about 1 Vpp.", ["out.in"], [])
    D["modules"] = M

    # ------------------------------------------------------------ parameters
    knob("vco.tune", "vco", "Tune", "Fine tuning, about +/-0.5 octave (internal jumper JP4: about +/-2.5 octaves). Technical documents say about +/-6 semitones.", 12, panel_scale=BI, physical={"min": -0.5, "max": 0.5, "unit": "octaves", "note": "default jumper"})
    switch("vco.range", "vco", "Range (Octave)", "Octave range of the VCO.", 12, vals([("-1", "down", "-1 octave"), ("0", "0"), ("+1", "up", "+1 octave")]))
    knob("vco.fm", "vco", "FM", "Pitch modulation depth from the FM Source; exponential pot law for finer low settings.", 12)
    switch("vco.fm_source", "vco", "FM Source", "Pitch modulation source.", 12, vals([("lfo1", "LFO1"), ("off", "off"), ("adsr", "ADSR")]))
    knob("vco.pw", "vco", "PW", "Pulse width. Centre = square; turning either way narrows the pulse until it stops at the extremes (no pulse output).", 12, panel_scale=BI)
    knob("vco.pwm", "vco", "PWM", "Pulse width modulation depth from the PWM Source. High depth or narrow PW gives drop-outs (gate-like effect).", 13)
    switch("vco.pwm_source", "vco", "PWM Source", "Pulse width modulation source.", 13, vals([("lfo2", "LFO2"), ("off", "off"), ("adsr", "ADSR")]))
    wave = [("saw", "saw"), ("off", "off"), ("triangle", "triangle")] if not two else [("saw", "saw"), ("off", "off"), ("clipped_inverted_saw", "clipped and inverted saw")]
    switch("vco.wave", "vco", "Waveform", "Wave summed with the square before the filter. To hear it alone, set PW to an extreme and PWM to zero.", 13, vals(wave),
           **({"note": "Dark Energy II overview page lists saw/off/triangle; module text and sound-basics section say two saw shapes."} if two else {}))
    knob("vcf.freq", "vcf", "Freq.", "Cutoff (or centre) frequency, about 12 octaves." + ("" if one else " Effect depends on MODE: LP closes fully left, HP the reverse; notch and band pass shift."), 14)
    if one:
        knob("vcf.xfm", "vcf", "XM", "Exponential cutoff modulation depth from the XM Source; fully left = none. Exponential pot law.", 14,
             note="Text and panel call it XM; the example-sound panel figures print XFM.")
        switch("vcf.xfm_source", "vcf", "XM Source", "Exponential cutoff modulation source.", 15, vals([("lfo2", "LFO2"), ("off", "off"), ("adsr", "ADSR")]))
        knob("vcf.lm", "vcf", "LM", "Linear FM depth of the cutoff; source is always the VCO triangle. Tonal results when cutoff and VCO are in simple ratios; works with the self-oscillating filter.", 15,
             note="Panel legend prints LFM.")
    else:
        knob("vcf.xfm", "vcf", "XFM", "Exponential cutoff modulation depth from the XFM Source; centre = none, right positive, left negative. Exponential pot law.", 14, panel_scale=BI)
        switch("vcf.xfm_source", "vcf", "XFM Source", "Exponential cutoff modulation source.", 15, vals([("lfo2", "LFO2"), ("off", "off"), ("adsr", "ADSR")]))
        knob("vcf.mode", "vcf", "Mode", "Continuous crossfade: fully left 12 dB low pass, then notch, 12 dB high pass about centre, band pass near fully right.", 15,
             **({"note": "The only pot not fixed to the chassis (technical reasons)."} if three else {}))
    knob("vcf.res", "vcf", "Res", "Resonance; self-oscillates (near sine) at high settings." + (" Strongest with Freq. between 1 and 5." if one else " Depends on cutoff and mode."), 15)
    switch("vcf.track", "vcf", "Track", "Keyboard tracking of cutoff from CV1. Full gives chromatic playing of the self-oscillating filter.", 15,
           vals([("half", "half"), ("off", "off"), ("full", "full")]))
    knob("vca.amp", "vca", "Amp", "Static VCA level, independent of ADSR/LFO1. Turned up alone gives a constant tone.", 16)
    knob("vca.am", "vca", "AM", "Amplitude modulation depth from the AM Source, added to Amp. Above centre the depth falls again because the sum clips at unity (compressed, trapezoid with LFO1 above 7-8).", 16)
    switch("vca.am_source", "vca", "AM Source", "Amplitude modulation source.", 16, vals([("lfo1", "LFO1"), ("off", "off"), ("adsr", "ADSR")]))
    for st, fn in (("attack", "Rise time to maximum."), ("decay", "Fall time to sustain."), ("sustain", "Level while the gate is high."), ("release", "Fall time to 0 V after gate off.")):
        knob(f"adsr.{st}", "adsr", st.capitalize(), fn, 17, **({"note": "Sound On Sound: maximum attack almost a minute (long range)."} if one and st == "attack" else {}))
    switch("adsr.range", "adsr", "Range (ADSR)", "Time range for attack, decay and release.", 17, vals([("long", "long"), ("short", "short"), ("medium", "medium")]),
           note="Panel order as printed: long / short / medium.")
    for n in (1, 2):
        knob(f"lfo{n}.freq", f"lfo{n}", f"LFO{n} Frequ.", "LFO rate within the selected range.", 18)
        switch(f"lfo{n}.range", f"lfo{n}", f"LFO{n} Range", "Rate range: low (up to about a minute per cycle), audio, medium (several seconds to some tens of Hz).", 18,
               vals([("low", "low"), ("audio", "audio", "audio rate; 'up to 5 kHz' on the overview, 'above 5 kHz' in the text"), ("medium", "medium")]),
               note="Panel legend prints low / high / medium.")
        switch(f"lfo{n}.shape", f"lfo{n}", f"LFO{n} Shape", "Waveform or off.", 18, vals([("triangle", "triangle"), ("off", "off"), ("square", "square")]))
    # MIDI and learn mode
    par("midi.learn", "midi", "Learn", "boolean", "Hold more than 1 s to enter learn mode (Gate LED flashes); the next learnable MIDI message sets a parameter and exits. Press again to quit.",
        [{"type": "rear_panel", "control": "push_button"}], 19)
    par("midi.channel", "midi", "MIDI channel", "integer", "Receive channel, set by the note sent in learn mode.", [{"type": "gesture", "gesture": "learn mode, then play a note on the wanted channel", "when": "any_time"}], 21,
        memory="global", range={"min": 1, "max": 16}, default=1)
    par("midi.ref_note", "midi", "Reference note", "integer", "MIDI note that gives CV1 = 0 V; notes below it or more than 5 octaves above are ignored. Set by the same learn-mode note as the channel.",
        [{"type": "gesture", "gesture": "learn mode, then play the note that should give 0 V", "when": "any_time"}], 21, memory="global", range={"min": 0, "max": 127}, default=36)
    learn("midi.cv3_velocity", "midi", "CV3 velocity", "CV3 = volume (CC 7), or volume x velocity.", vals([("off", "off", "CV3 = CC 7"), ("on", "on", "CV3 = CC 7 x velocity")]), [("off", 1), ("on", 2)], "off",
          confidence="inferred", note="Default not listed in the reset defaults; off assumed.")
    learn("midi.cv4_velocity", "midi", "CV4 velocity", "CV4 = learned controller, or controller x velocity.", vals([("off", "off"), ("on", "on")]), [("off", 3), ("on", 4)], "off",
          confidence="inferred", note="Default not listed in the reset defaults; off assumed." + (" Table prints #3 for both off and on; #4 assumed for on." if one else ""))
    learn("midi.retrigger", "midi", "Retrigger", "New gate on legato notes (on) or held gate (off). CC 64 sustain and CC 68 legato also act on the gate.", vals([("off", "off"), ("on", "on")]), [("off", 5), ("on", 6)], "on",
          note="Reset list says on; note (3) says the factory default is off.")
    learn("midi.key_assign", "midi", "Key assign (CV1 priority)", "Note priority for CV1.", vals([("highest", "highest note"), ("last", "last note"), ("reference", "reference note only", "only the reference note is accepted; for several units on one channel"),
                                                                                                  ("stack", "stack note", "takes one note and passes the rest to the internal link (needs the link hardware mod)")]),
          [("highest", 15), ("last", 16), ("reference", 17), ("stack", 18)], "highest", ref=22)
    learn("arp.mode", "arp", "Arpeggiator mode", "Off, or note (held keys only), hold (released notes keep playing; playing a note again removes it), overwrite (collects up to 6 notes, then restarts). "
          "Selecting highest-note key assign (PC #15) stops the arpeggiator.", vals([("off", "off"), ("note", "note"), ("hold", "hold"), ("overwrite", "overwrite")]),
          [("note", 19), ("hold", 20), ("overwrite", 21), ("off", 15)], "off", ref=22, note="There is no separate stop message; PC #15 (highest note) is the off switch.")
    learn("arp.sync", "arp", "Arpeggiator sync", "Internal clock (tempo by mod wheel) or MIDI clock (Start, Stop, Continue, Clock).", vals([("internal", "internal"), ("external", "external", "MIDI clock")]),
          [("internal", 22), ("external", 23)], "internal", ref=23)
    par("midi.cv4_cc", "midi", "CV4 controller", "integer", "Controller number that drives CV4; set by sending that CC in learn mode. CC 0 and 32 cannot be learned.",
        [{"type": "gesture", "gesture": "learn mode, then send the wanted CC", "when": "any_time"}], 24, memory="global", range={"min": 1, "max": 127}, default=1)
    par("arp.tempo", "arp", "Arpeggiator tempo", "integer", "Internal tempo; value 0 stops the arpeggiator. Not stored.", [{"type": "midi", "message": "CC 1"}], 23, range={"min": 0, "max": 127},
        default=None, note="Reset default about 120 BPM; CC value not given.")
    par("arp.gate_length", "arp", "Arpeggiator gate length", "integer", "Note length as a division of the clock (divider 1/96). Not stored.", [{"type": "midi", "message": "CC 0"}], 23, range={"min": 0, "max": 127}, default=6)
    par("arp.octave", "arp", "Arpeggiator octave", "integer", "Octave span; the pattern transposes up to 7 octaves; notes beyond the 5-octave CV1 range become rests. Not stored.",
        [{"type": "midi", "message": "CC 0" if one else "CC 2"}], 23, range={"min": 0, "max": 6}, default=1,
        **({"note": "Manual gives CC 0, the same as gate length; Dark Energy II/III manuals give CC 2."} if one else {}))
    CC.update({"0": "arp.gate_length", "1": "arp.tempo"})
    if not one:
        CC["2"] = "arp.octave"
    par("midi.factory_reset", "midi", "Factory reset", "boolean", "Restores channel 1, reference note 36, retrigger on, CV3 = CC 7, CV4 = CC 1, highest note, arpeggiator tempo about 120 BPM, gate length 6, octave 1, sync internal.",
        [{"type": "gesture", "gesture": "hold Learn while switching on", "when": "power_on"}], 24)
    D["parameters"] = P

    # ------------------------------------------------------------ ports
    jack("jack.vco_f", "VCO F", "patch_in", "in", "cv", "vco.pitch_cv", "External pitch CV, 1 V/oct. Not normalled: adds to CV1, so it can transpose MIDI notes.", panel_number=1)
    jack("jack.vco_pw", "VCO PW", "patch_in", "in", "cv", "vco.pw_cv", "Pulse width CV; 5 V covers the full range.", panel_number=2)
    jack("jack.vcf_f", "VCF F", "patch_in", "in", "cv", "vcf.cutoff_cv", "Cutoff CV or audio, 1 V/oct (approximate), added to Freq., tracking and " + ("XM" if one else "XFM") + ".", panel_number=3)
    jack("jack.vca_a", "VCA A", "patch_in", "in", "cv", "vca.cv", ("Normalled: a plug replaces the ADSR/LFO1 source and AM sets its depth. 0 to +5 V." if one else
                                                                  "Adds to the AM-scaled LFO1/ADSR (after the AM knob). 0 to +5 V." if two else
                                                                  "VCA CV input, 0 to +5 V (socket 4, linked to the VCA CV by JP10; rewirable). Manual gives no detail; assumed as Dark Energy II: adds after the AM knob."),
         panel_number=4, **({"confidence": "inferred"} if three else {}))
    jack("jack.gate_in", "Gate", "patch_in", "in", "gate", "adsr.gate", "External gate for the ADSR, 0/+5 to +12 V. Normalled from the MIDI gate: a plug disconnects it.", panel_number=5,
         note="Panel figure places Gate among the front inputs; the ADSR text calls it 'Gate Input socket (back panel)'.")
    jack("jack.ext_audio", "Ext. Audio", "patch_in", "in", "audio", "vcf.in", "Mono audio into the filter, up to 1 Vpp without distortion; mixed with the VCO.", panel_number=6)
    if three:
        jack("jack.lfo1_reset", "Reset LFO1", "patch_in", "in", "gate", "lfo1.reset", "Rising gate of +5 V or more sets LFO1 to zero and restarts it rising. Internal jumpers can turn it into an output (see modelling gaps).", panel_number=7)
        jack("jack.lfo2_reset", "Reset LFO2", "patch_in", "in", "gate", "lfo2.reset", "Rising gate of +5 V or more sets LFO2 to zero and restarts it rising. Internal jumpers can turn it into an output.", panel_number=8)
    else:
        jack("jack.lfo1_out", "LFO1", "patch_out", "out", "cv", "lfo1.inverted", "Inverted LFO1. Internal jumper: non-inverted LFO1 or ADSR.", panel_number=7)
        jack("jack.env_out", "Envelope", "patch_out", "out", "cv", "adsr.out", "ADSR output, about +8 V peak.", panel_number=8)
    jack("jack.audio_out", "Audio" if not three else "Audio Out", "patch_out", "out", "audio", "vca.out", "Mono audio output, line level, about 1 Vpp. Use a mono cable.", panel_number=9,
         note="CV4 can be jumpered as a second audio output.")
    jack("jack.cv1", "CV1", "rear", "out", "cv", "midi.cv1", "MIDI note, 1 V/oct, 0 to +5 V; also internally to the VCO.")
    jack("jack.cv2", "CV2", "rear", "out", "cv", "midi.cv2", "Pitch bend, about -2.5 to +2.5 V or 0 to +5 V (internal jumper). No internal connection.")
    jack("jack.cv3", "CV3", "rear", "out", "cv", "midi.cv3", "Volume (CC 7) or volume x velocity, 0 to +5 V. No internal connection.")
    jack("jack.cv4", "CV4", "rear", "out", "cv", "midi.cv4", "Learned controller (default CC 1, mod wheel) or controller x velocity, 0 to +5 V. No internal connection."
         + " Jumper option (interface JP10): second audio output.")
    jack("jack.gate_out", "Gate", "rear", "out", "gate", "midi.gate", "MIDI gate, 0/+5 V, with LED (also flashes in learn mode).")
    jack("jack.midi_in", "MIDI In", "rear", "in", "midi", "midi.din_in", "MIDI input. Do not use with USB at the same time.", connector="5-pin DIN")
    jack("jack.usb", "USB", "rear", "in", "midi", "midi.usb_in", "USB MIDI, class compliant (no driver); firmware updates.", connector="USB")
    J.append({"id": "power", "label": {"de1": "15V AC 400mA", "de2": "12V AC 800mA", "de3": "12-15VAC 500mA"}[v], "location": "rear", "direction": "in", "signal": "power", "connector": "AC adaptor socket",
              "node": None, "function": {"de1": "12-15 V AC, min. 400 mA wall wart (supplied).", "de2": "12 V AC, 800 mA wall wart (supplied).", "de3": "12-15 V AC, min. 500 mA wall wart (supplied)."}[v]})
    D["ports"] = J

    # ------------------------------------------------------------ connections
    con("midi.cv1", "vco.pitch_cv", "cv", note="internal; VCO F adds to it")
    con("midi.gate", "adsr.gate", "gate", broken_by="jack.gate_in",
        note="MIDI gate is wired to the switching contact of the front Gate socket (interface JP2 + voice JP3/JP11), so a plug replaces it",
        **({"confidence": "inferred"} if one else {}))
    con("lfo1.out", "vco.pitch_cv", "cv", eq("vco.fm_source", "lfo1"), amount="vco.fm")
    con("adsr.out", "vco.pitch_cv", "cv", eq("vco.fm_source", "adsr"), amount="vco.fm")
    con("lfo2.out", "vco.pw_cv", "cv", eq("vco.pwm_source", "lfo2"), amount="vco.pwm")
    con("adsr.out", "vco.pw_cv", "cv", eq("vco.pwm_source", "adsr"), amount="vco.pwm")
    con("vco.out", "vcf.in", "audio", note="square (width by PW) plus the Waveform switch selection")
    con("lfo2.out", "vcf.cutoff_cv", "cv", eq("vcf.xfm_source", "lfo2"), amount="vcf.xfm", note="exponential")
    con("adsr.out", "vcf.cutoff_cv", "cv", eq("vcf.xfm_source", "adsr"), amount="vcf.xfm", note="exponential")
    if one:
        con("vco.triangle", "vcf.lin_fm", "audio", amount="vcf.lm", note="linear FM, always from the VCO triangle")
    con("midi.cv1", "vcf.cutoff_cv", "cv", {"param": "vcf.track", "not_equals": "off"}, amount="vcf.track", note="half or full tracking")
    con("vcf.out", "vca.in", "audio")
    if one:
        con("lfo1.out", "vca.cv", "cv", eq("vca.am_source", "lfo1"), broken_by="jack.vca_a", amount="vca.am")
        con("adsr.out", "vca.cv", "cv", eq("vca.am_source", "adsr"), broken_by="jack.vca_a", amount="vca.am")
    else:
        con("lfo1.out", "vca.cv", "cv", eq("vca.am_source", "lfo1"), amount="vca.am")
        con("adsr.out", "vca.cv", "cv", eq("vca.am_source", "adsr"), amount="vca.am")
    con("vca.out", "out.in", "audio", amount="vca.amp", note="Amp sets a static level added to AM")
    D["connections"] = C

    D["indicators"] = [
        {"id": "adsr_led", "module": "adsr", "label": "ADSR LED (blue)", "kind": "led", "function": "Envelope level."},
        {"id": "lfo1_led", "module": "lfo1", "label": "LFO1 LED (yellow/red)", "kind": "led", "function": "Yellow positive, red negative half; orange above about 30 Hz."},
        {"id": "lfo2_led", "module": "lfo2", "label": "LFO2 LED (yellow/red)", "kind": "led", "function": "Yellow positive, red negative half; orange above about 30 Hz."},
        {"id": "gate_led", "module": "midi", "label": "Gate LED (rear)", "kind": "led", "function": "MIDI gate; flashes while in learn mode." + ("" if one else " Text also says it turns off briefly on each MIDI note and is on in normal mode, which conflicts with a gate display.")},
    ]
    B = [
        {"id": "b01", "name": "Silence the VCO", "applies_to": ["vco"], "rule": "Waveform off, PW fully left or right, PWM fully left: the VCO is silent (use for Ext. Audio or the filter as an oscillator)."},
        {"id": "b02", "name": "Pulse-width drop-outs", "applies_to": ["vco"], "rule": "Narrow PW or deep PWM pushes the width past its limit and the pulse drops out; usable as a gate effect."},
        {"id": "b03", "name": "Freq. limits modulation", "applies_to": ["vcf"], "rule": "Freq. plus " + ("XM" if one else "XFM") + " and VCF F cannot exceed the cutoff range, so a high Freq. setting reduces the audible modulation."},
        {"id": "b04", "name": "AM knob above centre", "applies_to": ["vca"], "rule": "Amp + AM clip at unity gain, so AM above centre reduces dynamics; with LFO1 above 7-8 the contour becomes a trapezoid. Amp near centre gives symmetrical LFO tremolo."},
        {"id": "b05", "name": "Filter as oscillator", "applies_to": ["vcf"], "rule": "High Res self-oscillates (near sine); with Track full it plays (almost) chromatically; LFO2 adds exponential FM." + (" LM adds linear FM from the VCO." if one else "")},
        {"id": "b06", "name": "VCO F adds to MIDI", "applies_to": ["vco", "midi"], "rule": "VCO F is not normalled; its CV adds to CV1, e.g. to transpose an A-155 sequence from a MIDI keyboard."},
        {"id": "b07", "name": "Arpeggiator stop", "applies_to": ["arp"], "rule": "CC 1 value 0 stops the internal-clock arpeggiator; Program Change #15 (highest note) switches it off. In external sync it only runs with MIDI clock."},
        {"id": "b08", "name": "Learn-mode storage", "applies_to": ["midi"], "rule": "Settings made in learn mode are stored and reloaded at power-on; arpeggiator tempo, gate length and octave are not stored."},
        {"id": "b09", "name": "CC 1 does two jobs", "applies_to": ["midi", "arp"], "rule": "With the default CV4 controller (CC 1), the mod wheel drives CV4 and the internal arpeggiator tempo at once (inferred from both defaults)."},
    ]
    if two:
        B.append({"id": "b10", "name": "Warm-up", "applies_to": ["vco"], "rule": "The VCO needs at least 20-30 minutes to settle in tuning."})
    if three:
        B.append({"id": "b11", "name": "No warm-up", "applies_to": ["vco"], "rule": "Doepfer says the III VCO needs no warm-up and tracks 1 V/oct over at least 8 octaves."})
        B.append({"id": "b10", "name": "LFO reset", "applies_to": ["lfo1", "lfo2"], "rule": "A rising gate of +5 V or more at RESET sets the LFO to zero and restarts it rising, e.g. from the MIDI gate for key sync."})
    if one:
        B.append({"id": "b11", "name": "VCA A replaces internal AM", "applies_to": ["vca"], "rule": "A plug in VCA A disconnects ADSR/LFO1 from the VCA; AM then scales the external CV."})
    D["behaviours"] = B

    # ------------------------------------------------------------ examples
    if one:
        cv4 = [["jack.cv4", "jack.vcf_f"]]
        D["example_patches"] = [
            {"id": "start_up", "name": "Start Up", "source": "manual p30", "settings": {"vco.wave": "saw", "vco.pwm_source": "lfo2", "vcf.xfm_source": "adsr", "vca.am_source": "adsr"},
             "cords": cv4, "description": "Saw plus square with slight PWM from LFO2; ADSR on filter and VCA. Optional CV4 > VCF F for mod-wheel cutoff.", "confidence": "stated"},
            {"id": "basic_bass", "name": "Basic Bass", "source": "manual p31", "settings": {"vco.wave": "saw", "vco.pwm_source": "lfo2", "vcf.xfm_source": "adsr", "vca.am_source": "adsr"},
             "cords": cv4, "description": "Saw plus square with slight PWM; short decay. Raise cutoff and resonance and turn LM up for a sharper sound. Very short decay at low cutoff may click.", "confidence": "stated"},
            {"id": "energy_pad", "name": "Energy Pad", "source": "manual p32", "settings": {"vco.wave": "saw", "vco.pwm_source": "lfo2", "vcf.xfm_source": "adsr", "vca.am_source": "adsr", "adsr.range": "long"},
             "cords": cv4, "description": "Slow envelope on VCA and cutoff, saw plus square with slight PWM. ADSR range long assumed.", "confidence": "inferred"},
            {"id": "metallic_lacquer", "name": "Metallic Lacquer", "source": "manual p33", "settings": {"vco.fm_source": "lfo1", "lfo1.range": "audio"},
             "cords": cv4, "description": "Self-oscillating filter, its pitch modulated by LM from the VCO, which LFO1 modulates at audio rate: a three-operator FM. Partly tonal, metallic percussion.", "confidence": "stated"},
            {"id": "r2d2_on_acid", "name": "R2D2 On Acid", "source": "manual p34", "settings": {"vco.wave": "off", "vco.pwm_source": "lfo2", "lfo2.shape": "square", "vcf.xfm_source": "lfo2", "vco.fm_source": "lfo1"},
             "cords": [], "description": "Pulse only, heavily modulated by LFO2 square (drop-outs) which also steps the filter; LFO1 moves the pitch in octaves. Try LFO1 > VCF F.", "confidence": "stated"},
            {"id": "almost_sync", "name": "Almost Sync", "source": "manual p35", "settings": {"vco.pwm_source": "lfo2", "lfo2.range": "audio", "vcf.xfm_source": "adsr", "vca.am_source": "adsr"},
             "cords": cv4, "description": "Audio-rate PWM from LFO2 gives a sync-like tone; percussive envelope on filter and VCA. Triangle instead of saw is softer.", "confidence": "stated"},
            {"id": "perco_bass", "name": "Perco Bass", "source": "manual p36", "settings": {"vco.pwm_source": "lfo2", "adsr.range": "short"},
             "cords": cv4, "description": "Variant of Almost Sync with a very short envelope range; PWM and a little filter modulation from LFO2.", "confidence": "stated"},
            {"id": "popcorn", "name": "Popcorn", "source": "manual p37", "settings": {"vco.wave": "off", "vcf.track": "full"},
             "description": "Self-oscillating filter played in semitones (Track full), VCO unused, very short envelope. Adding XM or LM loses the pitch.", "confidence": "stated"},
            {"id": "disco_drum", "name": "Disco Drum", "source": "manual p38", "settings": {"vco.fm_source": "adsr", "vcf.xfm_source": "adsr", "vcf.track": "off"},
             "cords": [], "description": "Envelope on pitch and cutoff, a little LM for noise, no tracking: a 'piuuh' or soft bass drum depending on cutoff.", "confidence": "stated"},
            {"id": "bright_energy", "name": "Bright Energy", "source": "manual p39", "settings": {"vco.pwm_source": "adsr"},
             "cords": cv4, "description": "Step-sequencer sound; filter settings and decay matter most; envelope PWM; AM fully up for slight saturation.", "confidence": "stated"},
            {"id": "ext_audio", "name": "Processing external audio", "source": "manual p40", "settings": {"vco.wave": "off"},
             "cords": [], "description": "Drum loop into Ext. Audio, Amp turned up so the VCA is open; Freq. and LM shape it; or play notes to gate it with the envelope.", "confidence": "stated"},
        ]
    else:
        D["example_patches"] = [
            {"id": "check_it_out", "name": "Check it out", "source": "manual p6-7", "settings": {"vcf.xfm_source": "lfo2", "vco.fm_source": "adsr", "vcf.mode": 0},
             "description": "Manual walk-through: start from a raw " + ("square" if two else "square plus saw") + ", add LFO2 to the filter, then switch sources to ADSR. Values illustrative.", "confidence": "inferred"},
            {"id": "filter_sine", "name": "Filter sine", "source": "manual p15", "settings": {"vco.wave": "off", "vcf.res": 10, "vcf.track": "full", "vcf.mode": 0},
             "description": "VCO off (Waveform off, PW at an extreme), high resonance, Track full: the filter plays as a sine oscillator; LFO2 can add exponential FM.", "confidence": "stated"},
        ]

    # ------------------------------------------------------------ midi / specs
    D["midi"] = {
        "receives": [{"message": "note_on"}, {"message": "note_off"}, {"message": "velocity", "note": "CV3/CV4 multiplier when enabled"}, {"message": "pitch_bend", "note": "CV2 (not internally routed)"},
                     {"message": "control_change", "note": "CC 7 to CV3; learned CC to CV4 (default 1); CC 0/1" + ("" if one else "/2") + " arpeggiator; CC 64 sustain and CC 68 legato act on the gate"},
                     {"message": "program_change", "note": "only in learn mode, to set functions"}, {"message": "clock", "note": "Start, Stop, Continue, Clock for arpeggiator external sync"}],
        "transmits": [], "thru": False, "usb": "class compliant USB MIDI", "cc_map": CC,
        "cc_map_note": "CC 1 also drives CV4 by default and CC 7 drives CV3; these are CV outputs, not parameters." + (" Octave is also CC 0 in this manual (clash with gate length)." if one else ""),
        "channel_note": "One channel, default 1; set in learn mode with the reference note.",
        "note": "Program change numbers are 1-128; subtract 1 for devices that count 0-127. Use either DIN or USB, not both.",
    }
    S = {
        "vco": ("about 10 Hz-12 kHz; " if one else "about 10 Hz-12 kHz (manual) or about 32 Hz (C0) to 4.2 kHz (C8) (product page); ") + ("triangle core; square + saw/triangle" if one else "saw core; square + " + ("saw/clipped inverted saw" if two else "saw/triangle")),
        "vcf": "24 dB/oct low pass, self-oscillating, XM + LM" if one else "12 dB/oct multimode LP/notch/HP/BP crossfade, self-oscillating, XFM",
        "vca": "exponential -90 to -20 dB, linear -20 to 0 dB" if one else "exponential" if two else "linear",
        "envelope": "ADSR, about +8 V (manual) or 0 to +6 V (product page), 3 ranges" + ("; attack up to almost a minute (SOS)" if one else ""), "lfos": "2 x triangle/square, 3 ranges incl. audio", "audio_out": "about 1 Vpp mono", "ext_audio_in": "up to 1 Vpp",
        "cv_inputs": "VCO F and VCF F 1 V/oct; VCO PW 5 V full range; VCA A 0 to +5 V; Gate 0/+5 to +12 V" + ("; LFO resets +5 V or more" if three else ""),
        "cv_outputs": "CV1 0-5 V 1 V/oct; CV2 +/-2.5 V or 0-5 V; CV3, CV4 0-5 V; Gate 0/+5 V",
        "power": {"de1": "12-15 V AC, min. 400 mA", "de2": "12-15 V AC, min. 800 mA (12 V AC 800 mA supplied)", "de3": "12-15 V AC, min. 500 mA"}[v] + "; AC only (DC runs only the MIDI interface); 5.5/2.1 mm plug; not USB powered",
        "connectors": "3.5 mm jacks" + (" (manual figure: 3.5/6 mm cable to amp)" if three else "; supplied cable 3.5 mm to 1/4 inch"),
        "arpeggiator": "6 notes, note/hold/overwrite, internal or MIDI clock",
        "internal_options": ("Tune range +/-2.5 oct; LFO1 socket normal or inverted; CV2 bipolar or unipolar; CV4 as second audio out; six pin headers for LFO1/LFO2, ADSR and inverter signals to the LFO1 socket; link connector (stack mode); glide option connector." if one else
                             "Voice board: JP2 CV1 to VCO; JP3 MIDI gate to Gate socket switch; JP4 tune range; JP5 audio to bus (for CV4 audio); JP6 VCF LP/BP/HP outputs; JP7/JP8 LFO1 via inverter to /LFO1 socket; JP9 ADSR out; JP10/JP11 LFO1/LFO2 triangle, reset, direction, rectangle; JP13 tracking source; JP14 saw out; JP15 square out; JP16 hard sync in; JP17 linear FM in; JP18 VCO heater. "
                             "Interface board: JP4 glide; JP5/JP6 MIDI out/in (link); JP7/JP8 firmware; JP10 CV4 or audio; JP12A/B CV2 range; JP13-JP15 gate, +/-12 V (20 mA) and CV2/CV3 for expansions." if two else
                             "Voice board: JP2 CV1 to VCO; JP3 tracking source; JP4 tune range; JP5 audio to bus; JP6 VCF LP/HP/BP outputs; JP7/JP8 sockets 7/8 to LFO1/LFO2 reset; JP9 socket 2 to PWM; JP10 socket 4 to VCA CV; JP11 MIDI gate to Gate socket switch; JP13-JP16 LFO triangle/square pads; JP17 ADSR pad; JP18 linear FM in, triangle out, soft sync in; JP19 saw out, hard sync in, square out; JP20/JP21 two inverters. "
                             "Interface board: JP4 glide; JP5/JP6 MIDI out/in (link); JP7/JP8 firmware; JP10 CV4 or audio; JP12A/B CV2 range; JP13-JP15 gate, +/-12 V (20 mA) and CV2/CV3 for expansions. Sockets 2, 4, 7 and 8 can be rewired (relabel the panel)."),
        "firmware": "update over USB (interface jumpers JP7/JP8 moved); no versions published" + ("; III technical notes say no newer firmware exists" if three else ""), "manual_date": year,
        "dimensions_mm": {"width": 185, "depth": 145, "height": 75, "note": "with side plates and knobs; metal case about 145 x 135 x 55"}, "weight_kg": 1.2,
        "knob_spacing_mm": 25, "knob_diameter_mm": 16, "case": "1 mm steel, black, wooden side plates (removable to join units)",
        "calibration": "trimmers: VCO scale and offset (64 Hz at centre), VCO octave +/-, VCF scale and offset (about 10 Hz), CV1 scale",
        "glide_option": "kit, 1M log pot on interface JP4, CV1 only; EUR 10",
        "chip": "Curtis CEM3394 voice chip (filter)" if one else "discrete redesign (CEM3394 no longer available)",
    }
    D["specifications"] = S
    D["omitted_from_source"] = ["German declarations and disposal text", "safety information", "'Nuts and bolts of sound generation' tutorial section", "warranty terms"]
    D["not_in_source"] = ["ADSR time ranges per range setting (not found online" + ("; SOS gives attack up to almost a minute)" if one else ")"),
                          "LFO rate limits per range in Hz (online: low up to about a minute per cycle, audio up to about 5 kHz)",
                          "whether the front Gate input also appears at the rear Gate output (rear Gate is the MIDI interface output, so probably not)",
                          "firmware versions (none published)"] + (["first-version jumper list (technical document not found; product page summary used)"] if one else [])
    D["not_in_source"] += (["example sound knob positions (shown only in panel figures)"] if one else ["example sounds (none in this manual)"])
    I = []
    if one:
        I += [
            "LFO audio range: 'up to 5 kHz' in the overview, 'above 5 kHz' in the LFO section.",
            "Program change table: CV4 velocity on is printed as #3, the same as velocity off; #4 assumed.",
            "Program change notes (4) and (5) are missing from the notes list.",
            "Arpeggiator: gate length and octave are both given as MIDI controller 0.",
            "Retrigger: reset defaults say on; note (3) says the factory default is off.",
            "VCA A: described as normalled (a plug disconnects ADSR/LFO1), then 'again, this CV is added to the internal CV provided by the AM knob'.",
            "Cutoff modulation knob: 'XM' in the module text, 'XFM' on the example-sound panel figures; linear FM knob 'LM' in the text, 'LFM' on the panel legend.",
            "Example sound 'Perco Bass' calls LFO2 cutoff modulation 'linear frequency modulation of the filter cutoff (XM)'; XM is exponential.",
            "Power: rear figure prints '15V AC 400mA'; text gives 12-15 V AC, min. 400 mA.",
            "Signal-flow figure labels both LFOs 'Oszillator 2'; the text says the LFOs can reach 'both oscillators' though there is one VCO.",
            "ADSR figure shows the gate as +3 to +12 V; the text gives 0/+5 to +12 V.",
            "Gate: front-panel figure lists Gate among the inputs; the ADSR text says 'Gate Input socket (back panel)'. The rear Gate socket is described as a gate output.",
            "Typos: 'Overiew', 'Dark Enery', 'Dark Eneryg', 'CV2 (Ctr./Vel.)' in the diagram legend for CV4.",
        ]
    else:
        I += [
            "LFO audio range: 'up to 5 kHz' on the overview page, 'above 5 kHz' in the LFO section.",
            "Retrigger: reset defaults say on; note (3) says the factory default is off.",
            "Program change notes (4) and (5) are missing from the notes list.",
            "Panel legend prints the LFO range as low / high / medium; the text calls the high position 'audio'.",
            "Gate: front-panel figure lists Gate among the inputs; the ADSR text says 'Gate Input socket (back panel)'. The rear Gate socket is described as a gate output.",
            "ADSR figure shows the gate as +3 to +12 V; the text gives 0/+5 to +12 V.",
            "Overview CV3 note says 'controlled by MIDI velocity data'; the MIDI section says volume (CC 7) or volume x velocity.",
            "Typo: 'Dark Enery'; the diagram legend labels CV4 'CV2 (Ctr./Vel.)'.",
            "Arpeggiator octave example (octave 2: A3, C4, F4, G4, A4, F5, G5) omits C5.",
            "Learn LED: on quitting learn mode 'the LED will turn on' (Dark Energy manual: 'turn off'); the LED is also said to turn off briefly on each MIDI note, though it is the gate LED.",
        ]
    if two:
        I += [
            "VCO waveform switch: overview page says saw / off / triangle; module text and the sound-basics section say saw / off / clipped and inverted saw.",
            "'Check it out' says the VCO gives 'a simple square wave', but the Waveform switch sums a saw with the square unless set to off.",
            "Power: set-up text says 'the 12-15V AC socket'; the parts list and rear figure say 12 V AC, 800 mA.",
        ]
    if three:
        I += [
            "Text says 'Dark Energy II run at +/-12V' (copied from the II manual).",
            "VCA A input: listed on the panel but its module paragraph was dropped from this manual; the II manual says it adds after the AM knob.",
            "LFO1/2 reset text: 'restarts LFO 1 resp. LFO 2 in zero-crossings' (overview) vs 'sets the corresponding LFO waveshape to zero and the LFO restarts with a rising ramp' (module text).",
            "Overview front-panel figure is printed twice in the set-up pages.",
            "Modifications section says it covers 'CV input sockets' where the II manual says 'CV output sockets'.",
            "Manual still mentions 'Dark Energy II' in places and uses 'Sequenzer' (German) in the set-up figure.",
        ]
    # online sources
    I += ["Tune range: manual says about +/-0.5 octave; technical documents about +/-6 semitones" + ("; Sound On Sound about +/-5 semitones." if one else "."),
          "Envelope output: manual about +8 V; Doepfer product page about 0 to +6 V."]
    if one:
        I += ["VCA: manual says exponential from -90 to -20 dB; product page says -20 dB to -80/90 dB.",
              "Bonedo describes the LFO waves as rectangle or sawtooth; manual and panel say triangle or square.",
              "Release: announced for June 2009 at EUR 400; MusicRadar and Juno say first released in 2010; list price EUR 428."]
    else:
        I += ["VCO range: manual about 10 Hz-12 kHz (copied from the first version); product page about 32 Hz (C0) to 4.2 kHz (C8)."]
    if two:
        I += ["Power: manual and supplied adaptor 12 V AC 800 mA; product page 12-15 V AC min. 800 mA; first-series rear label '15V AC/400mA', which Doepfer says is wrong.",
              "Price: EUR 428 at launch (Synthtopia, MusicRadar); EUR 449 on the current product page."]
    if three:
        I += ["VCO core: manual says saw-based; Synthtopia's launch article says a triangle waveform is central to the VCO core.",
              "Power: manual and product page min. 500 mA; Doepfer FAQ says 400 mA for I and III.",
              "Product page price line reads 'Dark Energy II incl. power supply and cables: Euro 479,00' on the III page.",
              "VCO tracking: product page says 1 V/oct over at least 8 octaves and a 10-octave range, but gives a 32 Hz-4.2 kHz (7-octave) frequency range."]
    D["source_inconsistencies"] = I
    G = [
        {"topic": "Front Gate input", "detail": "Normalled from the MIDI gate (switching contact), per the II/III technical documents." + (" Assumed the same for the first version (its diagram shows Gate/JP3)." if one else "")},
        {"topic": "Amp knob", "detail": "Amp is a static level added to the AM CV inside the VCA; modelled as the amount on vca.out > out.in for simplicity."},
        {"topic": "Waveform mix", "detail": "Square and the switched wave are one vco.out node; PW extremes silence the square (described in parameters, not as nodes)."},
        {"topic": "Track", "detail": "Tracking comes from the internal CV1 bus, not from VCO F (factory jumper " + ("position assumed" if one else "JP13 lower" if two else "JP3 lower") + "; the other position tracks VCO F)."},
        {"topic": "Glide option", "detail": "Optional kit: 1M log pot on interface JP4 in place of the jumper, CV1 only (not VCO F). Not modelled as a parameter because it is not fitted as standard."},
        {"topic": "Learn-mode settings", "detail": "Program-change functions are enum parameters with a midi access note; arp.mode uses PC #15 as 'off' because that is the only stop message."},
        {"topic": "Internal jumpers", "detail": "Jumper options are listed under specifications.internal_options, not as parameters."},
        {"topic": "Id alignment", "detail": "All three Dark Energy files share module, parameter and port ids; LM (vcf.lm) exists only on the first version, Mode (vcf.mode) only on II/III."},
    ]
    if three:
        G.append({"topic": "VCA A on III", "detail": "Behaviour copied from the II manual (adds after AM); III manual has no description."})
    D["modelling_gaps"] = G

    path = f"/mnt/user-data/outputs/{dev_id}_synth.json"
    # tidy None notes
    for p in P:
        if p.get("note") is None:
            p.pop("note", None)
        if "default" in p and p["default"] is None:
            p.pop("default")
    with open(path, "w", encoding="utf-8") as fh:
        json.dump({k: D[k] for k in ORDER}, fh, indent=2, ensure_ascii=False)
        fh.write("\n")
    print("written", path, len(M), "modules", len(P), "parameters", len(J), "ports", len(C), "connections")


for variant in ("de1", "de2", "de3"):
    build(variant)
