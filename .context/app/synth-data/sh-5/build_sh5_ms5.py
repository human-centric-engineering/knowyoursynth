#!/usr/bin/env python3
"""Assemble the Roland SH-5 and Behringer MS-5 device files (schema 0.13.0) from one shared build.

Sources:
  SH-5: Roland SH-5 Owner's Guide (English, printed January 1976, 18 pages, scanned images). manual_ref = printed page.
  MS-5: Behringer MS-5 Quick Start Guide (V 0.0, (c) 2023, multilingual). manual_ref = printed page (EN controls p16-17,
        specifications p40). A manuals.plus page ("MS-5 37-key Analog Synthesizer User Manual") was also supplied;
        it is generic and adds nothing technical.
The MS-5 is Behringer's reproduction of the SH-5 circuit, so ids are shared and differences are switched on `kind`.
"""
import json

U10 = {"min": 0, "max": 10, "note": "printed 0-10 scale"}
ORDER = ["schema_version", "device", "architecture", "modules", "parameters", "ports", "connections", "indicators", "behaviours", "example_patches", "midi",
         "specifications", "omitted_from_source", "not_in_source", "source_inconsistencies", "modelling_gaps"]


def build(kind):
    sh, ms = kind == "sh5", kind == "ms5"
    D = {"schema_version": "0.13.0"}
    M, P, J, C = [], [], [], []

    def mod(id, type, nm, section, desc, inputs, outputs, props=None):
        m = {"id": id, "type": type, "name": nm, "panel_section": section, "description": desc}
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
            if k in kw and kw[k] is not None:
                p[k] = kw.pop(k)
            kw.pop(k, None)
        assert not kw, kw
        P.append(p)

    def cont(id, module, label, fn, ref, control="knob", **kw):
        kw.setdefault("panel_scale", U10)
        par(id, module, label, "continuous", fn, [{"type": "panel", "control": control}], ref, **kw)

    def sw(id, module, label, fn, ref, values, control="slide_switch", **kw):
        par(id, module, label, "enum", fn, [{"type": "panel", "control": control}], ref, values=values, **kw)

    def vals(xs):
        return [{"value": x} if isinstance(x, str) else {"value": x[0], "label": x[1], **({"meaning": x[2]} if len(x) > 2 else {})} for x in xs]

    def jack(id, label, d, sig, node, fn, connector="1/4 in", loc="rear", **kw):
        j = {"id": id, "label": label, "location": loc, "direction": d, "signal": sig, "connector": connector, "node": node, "function": fn}
        j.update({k: v for k, v in kw.items() if v is not None})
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
        c.update({k: v for k, v in kw.items() if v is not None})
        C.append(c)

    def eq(p, v):
        return {"param": p, "equals": v}

    def anyof(p, vs):
        return {"any": [eq(p, v) for v in vs]}

    R = lambda a, b: a if sh else b  # SH-5 page vs MS-5 page

    # ------------------------------------------------------------ device
    if sh:
        D["device"] = {"id": "roland-sh-5", "manufacturer": "Roland Corporation", "model": "SH-5",
                       "category": "Analogue monophonic 'combo' synthesiser, 44 keys", "based_on": "Roland's flagship SH-series mono of the mid-1970s: two VCOs, multimode VCF plus a parallel band-pass filter, ring modulator, two envelopes and five-way mixer routing.",
                       "sources": [{"id": "manual", "title": "Roland Synthesizer SH-5 Owner's Guide (English)", "kind": "user_manual", "file": "SH-5_Owners_Manual.pdf",
                                    "note": "Printed in Japan, January 1976 (B-3). 18 pages, scanned images with no text layer; read visually. Includes 15 application examples and 9 sample sounds as panel drawings."}] + [{"id": "service_notes", "title": "Roland SH-5 Service Notes (ManualsLib, scan by Manual Manor)", "kind": "service_manual", "url": "https://www.manualslib.com/manual/821441/Roland-Sh-5.html",
                                    "note": "55 pages, dated 1976-10-30. Contents only readable: boards OP-19 (+/-10 V, phones, LFO-1, LFO-2, S/H, noise), VO-3 (VCO-1), OP-20 (VCO-2, ring mod), OP-23 (mixer, ext amp), OP-21 (VCF, VCA, BPF), OP-22 (AR, ADSR, fixed env, lamps)."},
                                   {"id": "proun", "title": "proun.net: Roland SH-5", "kind": "other", "url": "https://proun.net/gallery/roland_sh5.html", "note": "Original price 260,000 yen; 1976."},
                                   {"id": "amazona_ms5", "title": "Amazona: Test Behringer MS-5 (7 September 2024)", "kind": "review", "url": "https://www.amazona.de/test-behringer-ms-5-synthesizer-nach-roland-sh-5/",
                                    "note": "Describes the SH-5 design via the MS-5: fixed 'preset' envelope is slow with no controls (violin-like); LM1496 ring modulator as in the SH-5 and System-100M M-150."},
                                   {"id": "greatsynths", "title": "Great Synthesizers: Roland SH-5", "kind": "review", "url": "https://greatsynthesizers.com/en/review/roland-sh-5-king-of-the-vintage-sh-series/",
                                    "note": "1976 to about 1981; +10 V trigger hard to meet (a +5 V mod exists); keyboard double-triggering; linear envelopes."},
                                   {"id": "vse", "title": "Vintage Synth Explorer: Roland SH-5", "kind": "other", "url": "https://www.vintagesynth.com/roland/sh-5", "note": "1976-1981."},
                                   {"id": "zoeblade_sh5", "title": "Zoe Blade: SH-5", "kind": "other", "url": "https://notebook.zoeblade.com/SH-5.html", "note": "1 V/oct CV and V-trig gate."}],
                       "history": [{"version": "SH-5", "date": "1976 (manual printed January 1976; service notes October 1976); produced to about 1981", "confidence": "stated"}],
                       "launch": {"price_jpy": 260000, "confidence": "stated", "note": "proun.net; no USD or GBP list price found"},
                       "sibling_files": ["behringer-ms-5"]}
    else:
        D["device"] = {"id": "behringer-ms-5", "manufacturer": "Behringer (Music Tribe)", "model": "MS-5",
                       "category": "Analogue monophonic synthesiser, 37 keys, reproduction of the Roland SH-5", "based_on": "Behringer's reproduction of the Roland SH-5 circuit, with MIDI/USB, auto-tune, a hinged panel and a smaller keyboard.",
                       "sources": [{"id": "manual", "title": "Behringer MS-5 Quick Start Guide (V 0.0)", "kind": "user_manual", "file": "Behringer_MS-5_Manual.pdf",
                                    "note": "(c) Music Tribe 2023. Multilingual QSG; English controls list (1-92) on pp16-17 and specifications on p40. No MIDI implementation chart."},
                                   {"id": "manualsplus", "title": "Behringer MS-5 37-key Analog Synthesizer User Manual (manuals.plus)", "kind": "other", "file": "MS-5_behringer.pdf",
                                    "note": "Generic third-party summary (6 pages); calls the QSG 'this manual'; no technical detail beyond the product page."}] + [{"id": "amazona", "title": "Amazona: Test Behringer MS-5 (7 September 2024, updated 5 November 2024)", "kind": "review", "url": "https://www.amazona.de/test-behringer-ms-5-synthesizer-nach-roland-sh-5/",
                                    "note": "EUR 598; developed with Rob Keeble (AMSynths); no MIDI CC control of the panel; MS-5 ignores incoming velocity; SynthTribe settings listed; 24 dB LP, 1-pole HP and VCA on CA3080 OTAs; LM1496 ring mod; BPF measured 82 Hz-11 kHz; LFOs retrigger on each key; ext input inverted; bugs."},
                                   {"id": "bonedo", "title": "Bonedo: Behringer MS-5 Test (5 November 2024)", "kind": "review", "url": "https://www.bonedo.de/artikel/behringer-ms-5-test/", "note": "OS 1.2.4; EUR 598 street (21 October 2024); slow envelopes; key click."},
                                   {"id": "emp", "title": "Elektronische Musik Produzieren: Behringer MS-5 Test (8 January 2025)", "kind": "review", "url": "https://elektronische-musik-produzieren.de/behringer-ms-5-test/", "note": "About EUR 498; LFOs retrigger with every key."},
                                   {"id": "keyboards_de", "title": "Keyboards: Test Behringer MS-5 (27 November 2024)", "kind": "review", "url": "https://www.keyboards.de/equipment/test-behringer-ms-5-analoger-synthesizer/", "note": "Hinged panel cannot be locked for transport."},
                                   {"id": "synthanatomy", "title": "Synth Anatomy: Behringer MS-5, the $599 Roland SH-5 clone is out now (29 May 2024)", "kind": "news", "url": "https://synthanatomy.com/tag/behringer-ms-5", "note": "USD 599; first announced 2021."},
                                   {"id": "behringer_page", "title": "Behringer: MS-5 product page", "kind": "other", "url": "https://www.behringer.com/en/products/0722-AAR"},
                                   {"id": "gear4music", "title": "Gear4music: Behringer MS-5", "kind": "other", "url": "https://www.gear4music.com/us/en/Keyboards-and-Pianos/Behringer-MS-5-Analog-Synthesizer/5ZC7", "note": "Velocity-sensitive keys."}],
                       "firmware": "OS 1.2.4 (as tested by Bonedo, late 2024); no release notes found",
                       "history": [{"version": "MS-5", "date": "announced 2021; shipping May 2024", "note": "Developed with Rob Keeble (AMSynths).", "confidence": "stated"}],
                       "launch": {"price_usd": 599, "price_eur": 598, "confidence": "stated", "note": "EUR 598 street at review (October 2024); later about EUR 370-500."},
                       "sibling_files": ["roland-sh-5"]}

    keys = 44 if sh else 37
    D["architecture"] = {
        "synthesis": "subtractive", "signal_path": "analogue",
        "signal_path_note": "Fully analogue." if sh else "Analogue audio path; digital MIDI/USB interface and auto-tune.",
        "synthesis_note": "Two VCOs (tri, saw, square, pulse; sync weak/strong), ring modulator, white/pink noise and external input into a five-channel mixer whose sources each route to the VCF, VCF + BPF, BPF or straight to the VCA. Multimode VCF (LPF/BPF/HPF) and a parallel band-pass filter feed a VCA with panning and stereo out. Two LFOs, sample and hold, AR and ADSR envelopes plus a fixed envelope shape.",
        "voices": 1, "polyphony_mode": "monophonic",
        **({"polyphony_note": "Specifications say 'Number of voices: 2 Monophonic'; this appears to mean two oscillators, not duophonic play (see source_inconsistencies)."} if ms else {}),
        "patch_memory": False, "patch_memory_note": "No memory." + ("" if sh else " Settings (MIDI channel, key priority, velocity) are edited in SynthTribe."),
        "semi_modular": False, "semi_modular_note": "No patch bay; rear keyboard CV/trigger in/out, VCF and VCO pedal inputs, VCA insert loop (expression out/in), external trigger and audio in.",
        "panel_counts": {"knobs": 26, "sliders": 21, "switches": 21, "keys": keys, "levers": 1, "buttons": 1 if sh else 2, "leds": 5 if sh else 6},
        "panel_counts_note": "Knobs: VCO-1/2 mod, PW, pitch, waveform, range (wave and range are rotary) (12 incl. rotaries), BPF freq/res/level, VCF mod, kybd follow, sens, VCA mod, hold, panning, out level, tune, portamento time (26 with rotaries). "
                             "Sliders: LFO-1 rate, LFO-2 rate and delay, S/H sample and lag, 5 mixer levels, VCF cutoff and resonance, AR A/R, ADSR A/D/S/R, headphone level (19-21 by version). Switches: reverse, LFO/S&H selectors, noise, mod and PW selectors, sync, VCO-2 follow, ring-mod X/Y/shape, 5 destinations, filter mode, VCF/VCA env, trig x2, transpose, portamento, bender range and VCO/VCF. Counted from figures; approximate.",
        "summary": "Keyboard (or CV in) > portamento > VCO-1, VCO-2 (sync, kybd follow on/off) + ring mod + noise + ext in > mixer (each to VCF, VCF+BPF, BPF or VCA) > VCF (LPF/BPF/HPF) and BPF in parallel > VCA (AR, fixed or ADSR; LFO tremolo; hold) > insert loop > panning > stereo out" + (", mono out" if sh else "") + ".",
    }

    # ------------------------------------------------------------ modules
    mod("kbd", "manual_controller", "Keyboard", "keyboard", f"{keys}-key keyboard" + (" (F-C)" if sh else ", semi-weighted, velocity-sensitive") + ". Produces keyboard voltage and trigger.", [], ["kbd.cv", "kbd.trig"])
    mod("exttrig", "external_input", "External trigger input", "rear", "TRIG input for envelopes set to EXT (e.g. DP-1 pedal or drum machine).", ["exttrig.in"], ["exttrig.out"])
    mod("cvin", "external_input", "Keyboard CV/trigger inputs", "rear", "External keyboard voltage and trigger inputs (" + ("+10 V trigger" if sh else "gate 0/5 V") + ").", ["cvin.cv", "cvin.trig"], ["cvin.cv_out", "cvin.trig_out"])
    if ms:
        mod("midi", "midi_to_cv", "MIDI/USB interface", "rear", "MIDI in/out/thru and class-compliant USB MIDI; channel, key priority and velocity set in SynthTribe. No CC map published.", ["midi.din_in", "midi.usb_in"], ["midi.cv", "midi.gate", "midi.out"])
    mod("ctrl", "pitch_control", "Controllers (tune, transpose, portamento, bender)", "controllers", "Tune (" + ("+/-1.5 semitones" if sh else "+/-2") + "), transpose L/M/H octaves, portamento variable/off/fixed, bender to VCO (semi, whole, fifth) or VCF.",
        ["ctrl.in", "ctrl.pedal"], ["ctrl.out", "ctrl.bend_vcf"])
    mod("lfo1", "lfo", "LFO-1", "lfo1", "Sawtooth or reverse sawtooth, 0.1-20 Hz. Source for VCO/VCF/VCA modulation, S/H and ring mod.", [], ["lfo1.saw"], {"waveforms": ["sawtooth", "reverse sawtooth"], "range_hz": [0.1, 20]})
    mod("lfo2", "lfo", "LFO-2", "lfo2", "Triangle, sine and square, 0.1-20 Hz; delay 0-4 s on the sine; rate lamp.", ["lfo2.gate"], ["lfo2.tri", "lfo2.sine", "lfo2.square"], {"waveforms": ["triangle", "sine", "square"], "range_hz": [0.1, 20], "delay_s": [0, 4]})
    mod("sh", "sample_hold", "Sample and Hold", "sample_hold", "Samples LFO-1 saw, LFO-2 triangle or noise (random) at 2 s to 15 ms; lag smooths steps; its clock can trigger the envelopes.", ["sh.in"], ["sh.out", "sh.clock"])
    mod("noise", "noise", "Noise Generator", "noise", "White or pink noise.", [], ["noise.out"], {"colour": ["white", "pink"]})
    for n in (1, 2):
        mod(f"vco{n}", "oscillator", f"VCO-{n}", f"vco{n}", "Triangle, sawtooth, square, pulse (50-98%); 32'-2'; pitch +/-7 semitones; LFO/" + ("S/H" if n == 1 else "ADSR") + " frequency modulation; PW by " + ("LFO or manual" if n == 1 else "ADSR or manual") + "."
            + (" Sync switch (weak/off/strong) is on VCO-1 and slaves VCO-2." if n == 1 else " Keyboard follow on/off."),
            [f"vco{n}.pitch", f"vco{n}.pw"] + (["vco2.sync"] if n == 2 else []), [f"vco{n}.out"], {"waveforms": ["triangle", "sawtooth", "square", "pulse"], "footages": ["32'", "16'", "8'", "4'", "2'"]})
    mod("ring", "ring_modulator", "Ring Modulator", "ring_mod", "X = EXT IN or VCO-1; Y = VCO-2 or a shape (LFO saw, sine, square or noise).", ["ring.x", "ring.y"], ["ring.out"])
    mod("mixer", "mixer", "Mixer", "mixer", "Five levels (noise, VCO-1, VCO-2, ring mod, ext in), each with a four-way destination switch: VCF, VCF + BPF, BPF, VCA. Signal lamps on VCF, BPF and VCA.",
        ["mixer.noise", "mixer.vco1", "mixer.vco2", "mixer.ring", "mixer.ext"], ["mixer.to_vcf", "mixer.to_bpf", "mixer.to_vca"])
    mod("vcf", "filter", "VCF", "vcf", "Multimode filter: LPF / BPF / HPF; " + ("20 Hz-20 kHz" if sh else "4-pole low pass, 1-pole high pass, 35 Hz-20 kHz") + "; resonance self-oscillates above 8; keyboard follow; envelope (AR, fixed or ADSR) with sensitivity; LFO or S/H modulation; VCF pedal and bender.",
        ["vcf.in", "vcf.cutoff_cv"], ["vcf.out"], {"modes": ["lowpass", "bandpass", "highpass"], "range_hz": [20, 20000] if sh else [35, 20000], "self_oscillation": True,
                                                  **({} if sh else {"slopes": {"lowpass": "4-pole", "highpass": "1-pole"}})})
    mod("bpf", "filter", "Band Pass Filter", "bpf", "Separate band-pass filter, 100 Hz-10 kHz, with resonance (bandwidth) and level; no modulation input.", ["bpf.in"], ["bpf.out"], {"mode": "bandpass", "range_hz": [100, 10000]})
    mod("ar", "envelope", "AR envelope", "env", "Attack 0-" + ("7" if sh else "10") + " s, release 0-15 s; trigger KYBD, S/H, LFO-2 or EXT.", ["ar.trig"], ["ar.out"], {"stages": "AR"})
    mod("adsr", "envelope", "ADSR envelope", "env", "Attack 0-" + ("7" if sh else "10") + " s, decay" + ("" if sh else " 0-15 s") + ", sustain" + ("" if sh else " 0-7 V") + ", release 0-15 s; trigger KYBD, S/H, LFO-2 or EXT. Also modulates VCO-2 pitch and pulse width.",
        ["adsr.trig"], ["adsr.out"], {"stages": "ADSR"})
    mod("fixenv", "envelope", "Fixed envelope", "vcf/vca", "Preset envelope selectable at the VCF and VCA (middle position of their envelope switches); no controls; slow attack and release, roughly violin-like, smaller CV range than the ADSR (Amazona, on the MS-5 reproduction).", ["fixenv.trig"], ["fixenv.out"], {"stages": "fixed"})
    mod("vca", "vca", "VCA", "vca", "Envelope (AR, fixed or ADSR), LFO tremolo (saw, sine, square), HOLD (opens the VCA regardless of envelope), output level.", ["vca.in", "vca.cv"], ["vca.out"])
    mod("pan", "output", "Panning and outputs", "vca", "Insert point (expression out/in) then panning to stereo outputs" + (" and a mono output" if sh else "") + "; output level switch L/M/H; headphones with own level.", ["pan.in"], [])
    D["modules"] = M

    # ------------------------------------------------------------ parameters
    sw("lfo1.reverse", "lfo1", "Reverse", "Normal or reverse sawtooth for LFO-1.", 11, vals([("saw", "sawtooth (ramp down)"), ("rev", "reverse (ramp up)")]))
    cont("lfo1.rate", "lfo1", "Rate (LFO-1)", "LFO-1 speed.", 11, control="slider", physical={"min": 0.1, "max": 20, "unit": "Hz"})
    cont("lfo2.rate", "lfo2", "Rate (LFO-2)", "LFO-2 speed; also the envelope retrigger rate in LFO-2 trigger mode.", 11, control="slider", physical={"min": 0.1, "max": 20, "unit": "Hz"})
    cont("lfo2.delay", "lfo2", "Delay Time", "Delay from key press until the LFO-2 sine starts (sine only).", 11, control="slider", physical={"min": 0, "max": 4, "unit": "s"})
    sw("sh.src", "sh", "S/H source", "Signal sampled.", 11, vals([("saw", "LFO-1 sawtooth (or reverse)"), ("tri", "LFO-2 triangle"), ("random", "RANDOM (noise)")]))
    cont("sh.time", "sh", "Sample Time", "Sampling rate; also clocks S/H envelope triggering.", 11, control="slider", physical={"min": 2, "max": 0.015, "unit": "s", "note": "2 s at 0 to 15 ms at 10"})
    cont("sh.lag", "sh", "Lag Time", "Glide between sampled values.", 11, control="slider", **({} if sh else {"physical": {"min": 0, "max": 0.5, "unit": "s"}}))
    sw("noise.colour", "noise", "White/Pink", "Noise colour.", 7, vals(["white", "pink"]), control="toggle_switch")
    for n in (1, 2):
        modv = [("saw", "LFO-1 saw (or reverse)"), ("sine", "LFO-2 sine (delayable)"), ("square", "LFO-2 square"), ("sh" if n == 1 else "adsr", "S/H" if n == 1 else "ADSR")]
        sw(f"vco{n}.mod_src", f"vco{n}", f"Mod source (VCO-{n})", "Frequency modulation source.", 5 if n == 1 else 7, vals(modv))
        cont(f"vco{n}.mod", f"vco{n}", f"MOD (VCO-{n})", "Frequency modulation depth.", 5 if n == 1 else 7)
        if n == 1:
            pwv = [("saw", "LFO-1 saw"), ("tri", "LFO-2 triangle"), ("square", "LFO-2 square"), ("manual", "MANUAL")] if sh else [("tri", "LFO-2 triangle"), ("square", "LFO-2 square"), ("manual", "MANUAL")]
            sw("vco1.pw_src", "vco1", "PW source (VCO-1)", "Pulse width: fixed by the PW knob (manual) or modulated by the chosen LFO shape with PW as depth.", 5, vals(pwv),
               note=None if sh else "QSG lists triangle/square/manual; the SH-5 also offers LFO-1 saw (see source_inconsistencies).")
        else:
            sw("vco2.pw_src", "vco2", "PW source (VCO-2)", "Pulse width: manual or following the ADSR.", 7, vals([("adsr", "ADSR"), ("manual", "MANUAL")]))
        cont(f"vco{n}.pw", f"vco{n}", f"Pulse Width (VCO-{n})", "Manual width (50% square at 0 to 98% at 10) or modulation depth.", 5 if n == 1 else 7, physical={"min": 50, "max": 98, "unit": "% duty"})
        cont(f"vco{n}.pitch", f"vco{n}", f"Pitch (VCO-{n})", "Fine tune over a perfect fifth either way; centre click stop.", 5 if n == 1 else 7, panel_scale={"min": -7, "max": 7, "note": "printed -/0/+; +/-5 degrees = +/-7 semitones"},
               physical={"min": -7, "max": 7, "unit": "semitones"})
        sw(f"vco{n}.wave", f"vco{n}", f"Wave Form (VCO-{n})", "Waveform.", 5 if n == 1 else 7, vals([("tri", "triangle"), ("saw", "sawtooth"), ("square", "square"), ("pulse", "pulse")]), control="rotary_switch")
        sw(f"vco{n}.range", f"vco{n}", f"Range (VCO-{n})", "Footage.", 5 if n == 1 else 7, vals([("32", "32'"), ("16", "16'"), ("8", "8'"), ("4", "4'"), ("2", "2'")]), control="rotary_switch")
    sw("vco.sync", "vco1", "Sync", "Strong: VCO-2 locks exactly to VCO-1 (no beating at unison/octaves). Weak: VCO-2 can be set to other intervals without beating.", 5,
       vals([("weak", "WEAK"), ("off", "OFF"), ("strong", "STRONG")]), note="Behaviour differs from classic hard sync; see behaviours." if sh else None)
    sw("vco2.kybd", "vco2", "Kybd Follow (VCO-2)", "Off: VCO-2 holds the pitch set by PITCH and RANGE whatever key is played.", 7, vals(["on", "off"]), control="toggle_switch")
    sw("ring.x", "ring", "Ring mod X", "X input.", 7, vals([("ext", "EXT IN"), ("vco1", "VCO-1")]), control="toggle_switch")
    sw("ring.y", "ring", "Ring mod Y", "Y input.", 7, vals([("vco2", "VCO-2"), ("shape", "shape selector")]), control="toggle_switch")
    sw("ring.shape", "ring", "Ring mod shape", "Shape used when Y = shape.", 7, vals([("saw", "LFO-1 saw"), ("sine", "LFO-2 sine"), ("square", "LFO-2 square"), ("noise", "NOISE")]))
    dest = vals([("vcf", "VCF"), ("vcf_bpf", "VCF + BPF"), ("bpf", "BPF"), ("vca", "VCA")])
    for src, lab in (("noise", "Noise"), ("vco1", "VCO-1"), ("vco2", "VCO-2"), ("ring", "Ring Mod"), ("ext", "Ext In")):
        cont(f"mixer.{src}", "mixer", f"{lab} level", f"{lab} level.", 8, control="slider")
        sw(f"mixer.{src}_dest", "mixer", f"{lab} destination", f"Where {lab} goes.", 8, dest)
    cont("bpf.freq", "bpf", "Frequency (BPF)", "Centre frequency.", 9, physical={"min": 100, "max": 10000, "unit": "Hz"})
    cont("bpf.res", "bpf", "Resonance (BPF)", "Narrows the band.", 9)
    cont("bpf.level", "bpf", "Level (BPF)", "BPF output level, to balance against the VCF.", 9)
    sw("vcf.mod_src", "vcf", "VCF mod source", "Cutoff modulation source.", 9, vals([("saw", "LFO-1 saw"), ("sine", "LFO-2 sine (delayable)"), ("square", "LFO-2 square"), ("sh", "S/H")]))
    cont("vcf.mod", "vcf", "MOD (VCF)", "Cutoff modulation depth.", 9)
    sw("vcf.mode", "vcf", "LPF/BPF/HPF", "Filter type.", 8, vals([("lpf", "LPF"), ("bpf", "BPF"), ("hpf", "HPF")]))
    cont("vcf.cutoff", "vcf", "Cutoff Freq.", "Cutoff (LPF: high = open; HPF: low = open).", 8, control="slider", physical={"min": 20 if sh else 35, "max": 20000, "unit": "Hz"})
    cont("vcf.res", "vcf", "Resonance (VCF)", "Emphasis; oscillates above 8.", 8, control="slider")
    cont("vcf.kybd", "vcf", "Kybd Follow (VCF)", "Keyboard tracking of cutoff, none to 1 V/oct (100%).", 8)
    cont("vcf.sens", "vcf", "Sens.", "Envelope depth to cutoff.", 8)
    sw("vcf.env", "vcf", "VCF envelope", "Envelope for the VCF.", 8, vals([("ar", "AR"), ("fixed", "fixed shape"), ("adsr", "ADSR")]), control="toggle_switch")
    sw("vca.mod_src", "vca", "VCA mod source", "Tremolo source.", 10, vals([("saw", "LFO-1 saw"), ("sine", "LFO-2 sine (delayable)"), ("square", "LFO-2 square")]))
    cont("vca.mod", "vca", "MOD (VCA)", "Tremolo depth; weakened as HOLD is raised.", 10)
    cont("vca.hold", "vca", "Hold", "Opens the VCA without a key; at 10 the VCA envelope is bypassed.", 10)
    cont("vca.pan", "pan", "Panning", "Stereo position between L and R outputs.", 10, panel_scale={"min": -5, "max": 5, "note": "L to R"})
    sw("vca.env", "vca", "VCA envelope", "Envelope for the VCA.", 10, vals([("ar", "AR"), ("fixed", "fixed shape"), ("adsr", "ADSR")]), control="toggle_switch")
    cont("vca.out", "vca", "Out Level", "Overall VCA output level.", 10)
    trig = vals([("kybd", "KYBD"), ("sh", "S/H"), ("lfo2", "LFO-2"), ("ext", "EXT")])
    sw("adsr.trig_src", "adsr", "Trig (ADSR)", "ADSR trigger source.", 12, trig)
    sw("ar.trig_src", "ar", "Trig (AR)", "AR trigger source.", 12, trig)
    amax = 7 if sh else 10
    cont("ar.attack", "ar", "Attack (AR)", "Attack time.", 12, control="slider", physical={"min": 0, "max": amax, "unit": "s"})
    cont("ar.release", "ar", "Release (AR)", "Release time; sustain is fixed at maximum.", 12, control="slider", physical={"min": 0, "max": 15, "unit": "s"})
    cont("adsr.attack", "adsr", "Attack (ADSR)", "Attack time.", 12, control="slider", physical={"min": 0, "max": amax, "unit": "s"})
    cont("adsr.decay", "adsr", "Decay (ADSR)", "Decay time.", 12, control="slider", **({} if sh else {"physical": {"min": 0, "max": 15, "unit": "s"}}))
    cont("adsr.sustain", "adsr", "Sustain (ADSR)", "Sustain level.", 12, control="slider", **({} if sh else {"physical": {"min": 0, "max": 7, "unit": "V"}}))
    cont("adsr.release", "adsr", "Release (ADSR)", "Release time.", 12, control="slider", physical={"min": 0, "max": 15, "unit": "s"})
    cont("ctrl.tune", "ctrl", "Tune", "Master tune for both VCOs.", 13, panel_scale={"min": -1.5 if sh else -2, "max": 1.5 if sh else 2, "note": "semitones"})
    sw("ctrl.transpose", "ctrl", "Transpose", "Octave shift for both VCOs (each step +1 octave / +1 V).", 13, vals([("l", "L"), ("m", "M"), ("h", "H")]), control="toggle_switch")
    sw("ctrl.porta_mode", "ctrl", "Portamento", "Variable (time knob), off, or fixed (about 20 s).", 13, vals([("variable", "VARIABLE"), ("off", "OFF"), ("fixed", "FIXED", "about 20 s")]), control="toggle_switch")
    cont("ctrl.porta_time", "ctrl", "Portamento Time", "Glide time 0-6 s.", 13, physical={"min": 0, "max": 6, "unit": "s"})
    sw("ctrl.bend_dest", "ctrl", "Bender VCO/VCF", "Bender destination.", 13, vals(["vco", "vcf"]), note=None if sh else "Specification lists VCO / VCA; controls list says VCO or VCF.")
    sw("ctrl.bend_range", "ctrl", "Bender Range", "Pitch bend amount (VCO only).", 13, vals([("semi", "SEMI"), ("whole", "WHOLE"), ("quint", "QUINT", "perfect fifth")]), control="toggle_switch")
    par("ctrl.bender", "ctrl", "Bender", "continuous", "Lever bend of pitch or cutoff.", [{"type": "panel", "control": "lever"}], 13, panel_scale={"min": -1, "max": 1, "note": "- / 0 / +"})
    cont("out.phones", "pan", "Headphone level" if sh else "Volume (headphones)", "Headphone level.", 13, control="slider" if sh else "knob")
    sw("out.level", "pan", "Output Level", "Output level range.", 3, vals([("l", "L", "" if sh else "-24 dB"), ("m", "M", "" if sh else "-12 dB"), ("h", "H", "unity")]), control="slide_switch")
    sw("ext.level", "pan", "Input Level", "External input gain: H organ/line, M guitar, L microphone.", 3, vals([("h", "H", "line / organ"), ("m", "M", "guitar"), ("l", "L", "microphone")]), control="slide_switch")
    par("sys.power", "pan", "Power", "boolean", "Power switch" + (" (front panel)." if sh else " (rocker)."), [{"type": "panel" if sh else "rear_panel", "control": "push_button" if sh else "toggle_switch"}], 13)
    if ms:
        par("sys.autotune", "vco1", "Auto-Tune", "boolean", "Hold until the power LED flashes; tunes the VCOs in about 2 minutes.", [{"type": "rear_panel", "control": "push_button"}], 17)
        st = [{"type": "app", "note": "Behringer SynthTribe"}]
        for pid, lab, kd, fn, kw in (
                ("midi.rx_channel", "MIDI receive channel", "integer", "Receive channel.", {"range": {"min": 1, "max": 16}}),
                ("midi.tx_channel", "MIDI send channel", "integer", "Transmit channel.", {"range": {"min": 1, "max": 16}}),
                ("midi.priority", "Key priority", "enum", "Note priority.", {"values": vals(["low", "high", "last"])}),
                ("midi.multi_trigger", "Envelope multi-trigger", "boolean", "Envelopes retrigger on every new note when on.", {}),
                ("midi.transpose", "MIDI transpose", "integer", "Independent MIDI transposition.", {}),
                ("midi.bend_range", "MIDI pitch bend range", "integer", "Range for incoming MIDI pitch bend.", {}),
                ("midi.velocity", "Velocity", "enum", "Keyboard velocity sent over MIDI: dynamic or static, set separately for note-on and note-off, with a curve. Applies only to the keyboard's MIDI output; the MS-5 ignores velocity for its own sound.",
                 {"values": vals(["dynamic", "static"])})):
            par(pid, "midi", lab, kd, fn + " Set in SynthTribe.", st, 17, memory="global", confidence="stated", note="From the Amazona review (2024); not in the QSG.", **kw)
    D["parameters"] = P

    # ------------------------------------------------------------ ports
    if sh:
        jack("jack.kv_out", "KYBD VOLT. OUTPUT", "out", "cv", "kbd.cv", "Keyboard voltage out, 1 V/oct (Computer section).")
        jack("jack.kv_in", "KYBD VOLT. INPUT", "in", "cv", "cvin.cv", "Keyboard voltage in, 1 V/oct, e.g. from a digital sequencer.")
        jack("jack.kt_out", "KYBD TRIG. OUTPUT", "out", "trigger", "kbd.trig", "Keyboard trigger out, +10 V.")
        jack("jack.kt_in", "KYBD TRIG. INPUT", "in", "trigger", "cvin.trig", "Keyboard trigger in, +10 V.")
    else:
        jack("jack.kv_out", "KYBD CV OUTPUT", "out", "cv", "kbd.cv", "0-10 V.", connector="3.5 mm TS")
        jack("jack.kv_in", "KYBD CV INPUT", "in", "cv", "cvin.cv", "0-10 V.", connector="3.5 mm TS")
        jack("jack.kt_out", "KYBD GATE OUTPUT", "out", "gate", "kbd.trig", "0 V off, 5 V on.", connector="3.5 mm TS")
        jack("jack.kt_in", "KYBD GATE INPUT", "in", "gate", "cvin.trig", "0 V off, 5 V on.", connector="3.5 mm TS")
    jack("jack.ped_vcf", "VCF (pedal)", "in", "cv", "vcf.cutoff_cv", "Foot pedal (FV-1 output) sweeps the cutoff upwards from the slider setting" + ("." if sh else "; TRS, 10k pot, +2.5 octaves."))
    jack("jack.ped_vco", "VCO (pedal)", "in", "cv", "ctrl.pedal", "Foot pedal sweeps both VCOs downwards" + ("." if sh else "; TRS, 10k pot, -1.5 octaves."))
    jack("jack.expr_out", "EXPRESSION OUTPUT", "out", "audio", "vca.out", "VCA output for an insert loop (effect or volume pedal)." + ("" if sh else " The four expression jacks take pedals, not CV (Amazona)."))
    jack("jack.expr_in", "EXPRESSION INPUT", "in", "audio", "pan.in", "Return into HOLD/PANNING stage; breaks the internal VCA-to-panning link.")
    jack("jack.trig_in", "TRIG (external input)", "in", "trigger", "exttrig.in", "External trigger (e.g. DP-1 pedal) for envelopes set to EXT" + ("." if sh else "; 0 V to +10 V, triggers above +3 V."))
    jack("jack.audio_in", "AUDIO (external input)", "in", "audio", "mixer.ext", "External audio; level switch H/M/L." + ("" if sh else " Polarity inverted by default (Amazona)."))
    jack("jack.out_l", "OUTPUT L", "out", "audio", "pan.in", "Stereo left." + ("" if sh else " TRS servo-balanced, +13 dBu max."), note="Node shown at the panning stage input; panning is a parameter.")
    jack("jack.out_r", "OUTPUT R", "out", "audio", "pan.in", "Stereo right." + ("" if sh else " TRS servo-balanced, +13 dBu max."))
    if sh:
        jack("jack.out_mono", "MONO", "out", "audio", "pan.in", "Monaural output.")
    jack("jack.phones", "PHONES", "out", "audio", "pan.in", "Headphones" + ("." if sh else ", TRS, +9 dBu, 32 ohm min."), loc="front", connector="1/4 in TRS")
    if ms:
        jack("jack.midi_in", "MIDI IN", "in", "midi", "midi.din_in", "MIDI input.", connector="5-pin DIN")
        jack("jack.midi_out", "MIDI OUT", "out", "midi", "midi.out", "MIDI output.", connector="5-pin DIN")
        jack("jack.midi_thru", "MIDI THRU", "out", "midi", "midi.din_in", "Copy of MIDI IN.", connector="5-pin DIN")
        jack("jack.usb", "USB", "in", "midi", "midi.usb_in", "USB 2.0 type B, class compliant MIDI; firmware via SynthTribe.", connector="USB B")
    J.append({"id": "power", "label": "Power", "location": "rear", "direction": "in", "signal": "power", "connector": "mains cable" if sh else "12 V DC socket", "node": None,
              "function": "AC 100-120 V or 220-250 V, 50/60 Hz, 20 W." if sh else "12 V DC 1000 mA adaptor, 12 W max."})
    D["ports"] = J

    # ------------------------------------------------------------ connections
    con("kbd.cv", "ctrl.in", "cv", broken_by="jack.kv_in", note="keyboard voltage normalled through KYBD IN (replacement inferred)", confidence="inferred")
    con("cvin.cv_out", "ctrl.in", "cv")
    if ms:
        con("midi.cv", "ctrl.in", "cv", note="MIDI notes")
    con("ctrl.out", "vco1.pitch", "cv", amount="ctrl.porta_time", note="portamento, tune, transpose, bender (VCO) and VCO pedal")
    con("ctrl.out", "vco2.pitch", "cv", eq("vco2.kybd", "on"), amount="ctrl.porta_time")
    con("ctrl.out", "vcf.cutoff_cv", "cv", amount="vcf.kybd", note="keyboard follow")
    con("ctrl.bend_vcf", "vcf.cutoff_cv", "cv", eq("ctrl.bend_dest", "vcf"))
    for (src, val) in (("lfo1.saw", "saw"), ("lfo2.sine", "sine"), ("lfo2.square", "square"), ("sh.out", "sh")):
        con(src, "vco1.pitch", "cv", eq("vco1.mod_src", val), amount="vco1.mod")
    for (src, val) in (("lfo1.saw", "saw"), ("lfo2.sine", "sine"), ("lfo2.square", "square"), ("adsr.out", "adsr")):
        con(src, "vco2.pitch", "cv", eq("vco2.mod_src", val), amount="vco2.mod")
    pw1 = (("lfo1.saw", "saw"), ("lfo2.tri", "tri"), ("lfo2.square", "square")) if sh else (("lfo2.tri", "tri"), ("lfo2.square", "square"))
    for (src, val) in pw1:
        con(src, "vco1.pw", "cv", eq("vco1.pw_src", val), amount="vco1.pw")
    con("adsr.out", "vco2.pw", "cv", eq("vco2.pw_src", "adsr"), amount="vco2.pw")
    con("vco1.out", "vco2.sync", "audio", {"param": "vco.sync", "not_equals": "off"}, note="weak or strong")
    for (src, val) in (("lfo1.saw", "saw"), ("lfo2.tri", "tri"), ("noise.out", "random")):
        con(src, "sh.in", "cv", eq("sh.src", val))
    con("vco1.out", "ring.x", "audio", eq("ring.x", "vco1"))
    con("vco2.out", "ring.y", "audio", eq("ring.y", "vco2"))
    for (src, val) in (("lfo1.saw", "saw"), ("lfo2.sine", "sine"), ("lfo2.square", "square"), ("noise.out", "noise")):
        con(src, "ring.y", "audio", {"all": [eq("ring.y", "shape"), eq("ring.shape", val)]})
    for src, node in (("noise.out", "noise"), ("vco1.out", "vco1"), ("vco2.out", "vco2"), ("ring.out", "ring")):
        con(src, f"mixer.{node}", "audio", amount=f"mixer.{node}")
    for node in ("noise", "vco1", "vco2", "ring", "ext"):
        con("mixer.to_vcf", "vcf.in", "audio", anyof(f"mixer.{node}_dest", ["vcf", "vcf_bpf"]), note=f"{node} routed to VCF")
        con("mixer.to_bpf", "bpf.in", "audio", anyof(f"mixer.{node}_dest", ["bpf", "vcf_bpf"]), note=f"{node} routed to BPF")
        con("mixer.to_vca", "vca.in", "audio", eq(f"mixer.{node}_dest", "vca"), note=f"{node} routed straight to VCA")
    for (src, val) in (("lfo1.saw", "saw"), ("lfo2.sine", "sine"), ("lfo2.square", "square"), ("sh.out", "sh")):
        con(src, "vcf.cutoff_cv", "cv", eq("vcf.mod_src", val), amount="vcf.mod")
    for (src, val) in (("ar.out", "ar"), ("fixenv.out", "fixed"), ("adsr.out", "adsr")):
        con(src, "vcf.cutoff_cv", "cv", eq("vcf.env", val), amount="vcf.sens")
        con(src, "vca.cv", "cv", eq("vca.env", val))
    con("vcf.out", "vca.in", "audio")
    con("bpf.out", "vca.in", "audio", amount="bpf.level")
    for (src, val) in (("lfo1.saw", "saw"), ("lfo2.sine", "sine"), ("lfo2.square", "square")):
        con(src, "vca.cv", "cv", eq("vca.mod_src", val), amount="vca.mod")
    con("vca.out", "pan.in", "audio", broken_by="jack.expr_in", amount="vca.out")
    for env in ("adsr", "ar"):
        con("kbd.trig", f"{env}.trig", "trigger", eq(f"{env}.trig_src", "kybd"))
        con("cvin.trig_out", f"{env}.trig", "trigger", eq(f"{env}.trig_src", "kybd"), note="external keyboard trigger")
        con("sh.clock", f"{env}.trig", "trigger", eq(f"{env}.trig_src", "sh"))
        con("exttrig.out", f"{env}.trig", "trigger", eq(f"{env}.trig_src", "ext"))
        if ms:
            con("midi.gate", f"{env}.trig", "gate", eq(f"{env}.trig_src", "kybd"), note="MIDI notes trigger like the keyboard", confidence="inferred")
        con("lfo2.square", f"{env}.trig", "trigger", eq(f"{env}.trig_src", "lfo2"), note="retrigger at LFO-2 rate")
    con("kbd.trig", "fixenv.trig", "trigger", note="fixed envelope trigger source not stated", confidence="inferred")
    con("kbd.trig", "lfo2.gate", "trigger", note="starts the sine delay")
    D["connections"] = C

    D["indicators"] = [
        {"id": "lfo1_lamp", "module": "lfo1", "label": "LFO-1 speed lamp", "kind": "led", "function": "Flashes at LFO-1 rate."},
        {"id": "lfo2_lamp", "module": "lfo2", "label": "LFO-2 speed lamp", "kind": "led", "function": "Flashes at LFO-2 rate."},
        {"id": "vcf_lamp", "module": "vcf", "label": "VCF signal lamp", "kind": "led", "function": "Lit when the VCF receives signal."},
        {"id": "bpf_lamp", "module": "bpf", "label": "BPF signal lamp", "kind": "led", "function": "Lit when the BPF receives signal."},
        {"id": "vca_lamp", "module": "vca", "label": "VCA signal lamp", "kind": "led", "function": "Lit when the VCA receives signal directly."},
    ] + ([{"id": "power_led", "module": "pan", "label": "Power LED", "kind": "led", "function": "Power; flashes during auto-tune."}] if ms else [])
    D["behaviours"] = [
        {"id": "b01", "name": "Five-way source routing", "applies_to": ["mixer"], "rule": "Each source has its own destination: through the VCF, through both filters in parallel, through the BPF only, or straight to the VCA unfiltered."},
        {"id": "b02", "name": "Parallel filters", "applies_to": ["vcf", "bpf"], "rule": "VCF and BPF run side by side into the VCA; BPF LEVEL balances them. The BPF has no modulation, so combine a static formant (BPF) with a moving VCF."},
        {"id": "b03", "name": "Weak and strong sync", "applies_to": ["vco1", "vco2"], "rule": "Strong locks VCO-2 to VCO-1 at unison or octaves with no beating; weak lets VCO-2 sit at other intervals without beating." + (" Behringer calls the switch SYNC OUT." if ms else "")},
        {"id": "b04", "name": "Hold over envelope", "applies_to": ["vca"], "rule": "HOLD opens the VCA with no key; at 10 the VCA envelope stops acting and tremolo weakens. With the VCF cut fully and HOLD at 10, raising VCF SENS gives the note shape from the VCF envelope instead."},
        {"id": "b05", "name": "S/H and LFO triggering", "applies_to": ["ar", "adsr"], "rule": "Envelopes can retrigger from the S/H clock or LFO-2; if release exceeds the repeat time the sound becomes steady, and if attack exceeds it there is no sound."},
        {"id": "b06", "name": "VCO-2 off keyboard", "applies_to": ["vco2"], "rule": "With KYBD FOLLOW off, VCO-2 holds a fixed pitch for drones and ring-mod effects."},
        {"id": "b07", "name": "Envelope effect lost at extremes", "applies_to": ["vcf"], "rule": "With the cutoff already fully open (LPF high, HPF low), too much SENS or MOD loses the effect."},
        {"id": "b08", "name": "AR equals ADSR", "applies_to": ["ar", "adsr"], "rule": "AR behaves as the ADSR with decay at 10 and sustain at 10."},
        {"id": "b09", "name": "Delayed vibrato", "applies_to": ["lfo2"], "rule": "LFO-2 DELAY TIME only affects the sine output."},
        {"id": "b11", "name": "LFO key retrigger", "applies_to": ["lfo1", "lfo2"], "rule": "Both LFOs restart on each key press; there is no free-run switch (reported on the MS-5).", "confidence": "stated" if ms else "inferred"},
        {"id": "b12", "name": "LFO-2 square polarity", "applies_to": ["lfo2"], "rule": "The LFO-2 square is inverted at every second destination (reported on the MS-5).", "confidence": "stated" if ms else "inferred"},
        {"id": "b13", "name": "Punchier AR", "applies_to": ["ar", "vca"], "rule": "The AR and fixed envelopes have a smaller CV range than the ADSR; feeding the keyboard gate into EXT TRIG is a user trick for a punchier AR (MS-5 reports).", "confidence": "inferred"},
    ] + ([{"id": "b10", "name": "Warm-up and auto-tune", "applies_to": ["vco1", "vco2"], "rule": "Allow 15 minutes or more warm-up; hold AUTO-TUNE about 2 minutes to tune the VCOs."}] if ms else [])
    ex = [
        ("ex1_heavy", "2 VCOs for heavy sound", 6, {}, "VCOs tuned a major third apart."),
        ("ex2_pwm", "Pulse width modulation", 6, {"vco1.wave": "pulse", "vco1.pw_src": "tri"}, "LFO PWM; move LFO rate while holding a key."),
        ("ex3_vibrato", "Vibrato", 6, {"vco1.mod_src": "sine"}, "LFO-2 sine to VCO."),
        ("ex4_delay_vib", "Delayed vibrato", 6, {"vco1.mod_src": "sine"}, "Raise LFO-2 DELAY TIME."),
        ("ex5_sync", "VCO sync", 6, {"vco.sync": "strong"}, "Unison or octaves without beating."),
        ("ex6_steam", "Steam locomotive (pink noise)", 7, {"noise.colour": "pink"}, "Pink noise; lift LFO-2 RATE slowly for speed."),
        ("ex7_ring", "Ring modulator bells", 8, {"vco2.kybd": "off"}, "Tap keys for bell-like sounds."),
        ("ex8_hpf_fuzz", "High pass fuzz guitar", 9, {"vcf.mode": "hpf", "vco2.pw_src": "adsr"}, "HPF with ADSR PWM on VCO-2; kybd follow at 0 for resonance and feedback."),
        ("ex11_vowels", "Vowels with the BPF", 10, {}, "Only VCF and BPF settings change for A, E, I, O, U."),
        ("ex13_sh", "Sample and hold patterns", 12, {"vco1.mod_src": "sh"}, "S/H drives VCO-1 for random note patterns."),
        ("ex14_sh_trig", "Triggering with S/H", 12, {"ar.trig_src": "sh"}, "AR retriggered by the S/H clock."),
        ("violin", "Violin", 14, {"ctrl.porta_mode": "variable", "ctrl.porta_time": 1}, "Sample sound; portamento about 1."),
        ("whistle", "Whistle", 15, {"ctrl.porta_mode": "variable", "ctrl.porta_time": 1}, "Self-oscillating VCF as the source."),
        ("bubble", "Comical bubble", 15, {"vcf.mod_src": "sh"}, "S/H to VCF; boiling water or gargling."),
    ]
    if sh:
        D["example_patches"] = [{"id": i, "name": n, "source": f"manual p{p}", "settings": s, "description": d, "confidence": "stated"} for i, n, p, s, d in ex]
    else:
        D["example_patches"] = [{"id": "default", "name": "MS-5 Default Patch", "source": "QSG p41", "settings": {"vco1.wave": "saw", "vco2.wave": "saw"}, "description": "Both oscillators in mono, saw, no modulation.", "confidence": "stated"}] + \
            [{"id": i, "name": n, "source": f"Roland SH-5 Owner's Guide p{p} (applies to the MS-5 reproduction)", "settings": s, "description": d, "confidence": "inferred"} for i, n, p, s, d in ex[:5]]
    D["midi"] = ({"receives": [], "transmits": [], "thru": False, "usb": None, "cc_map": {}, "cc_map_note": "No MIDI (1976); CV/trigger only."} if sh else
                 {"receives": [{"message": "note_on", "note": "velocity ignored"}, {"message": "note_off"}, {"message": "pitch_bend", "note": "range set in SynthTribe"}],
                  "transmits": [{"message": "note_on", "note": "with velocity (dynamic or static)"}, {"message": "note_off", "note": "with release velocity"}], "thru": True, "usb": "class compliant USB 2.0 MIDI", "cc_map": {},
                  "cc_map_note": "Panel controls are not sent or received as CCs (Amazona); no MIDI implementation chart published. Settings in SynthTribe."})
    if sh:
        D["specifications"] = {"keys": "44 (F-C)", "vco": "2; 32'-2'; tri, saw, square, pulse; PW 50-98%; pitch +/-5 degrees (fifth)", "lfo1": "saw/reverse, 0.1-20 Hz", "lfo2": "tri, sine, square, 0.1-20 Hz, delay 0-4 s",
                               "sample_hold": "saw/tri/random, sample time 2 s-15 ms, lag", "noise": "white, pink", "vcf": "LPF/BPF/HPF, 20 Hz-20 kHz", "bpf": "100 Hz-10 kHz", "ar": "A 0-7 s, R 0-15 s",
                               "adsr": "A 0-7 s, R 0-15 s (decay and sustain ranges not given)", "portamento": "0-6 s variable, fixed 20 s", "tune": "+/-1.5 semitones", "bender": "VCO (semi/whole/quint) or VCF",
                               "terminals": "Computer: keyboard voltage out/in, keyboard trigger out/in; pedal: expression out/in, VCO, VCF; external input: audio (L/M/H), trigger; output: stereo R/L, mono, level L/M/H",
                               "lamps": "LFO-1, LFO-2 speed; VCF, BPF, VCA signal", "power": "AC 100-120 V or 220-250 V, 50/60 Hz, 20 W",
                               "dimensions_mm": {"width": 864, "depth": "270/335", "height": 257}, "weight_kg": 22, "weight_note": "including case", "ring_mod_chip": "LM1496 (per Amazona)", "boards": "OP-19, VO-3, OP-20, OP-23, OP-21, OP-22 (service notes)", "price_jpy": 260000, "accessories": "2.5 m connecting cord", "manual_date": "January 1976"}
    else:
        D["specifications"] = {"keys": "37 semi-weighted full-size; C0-C9 reachable with range and transpose", "vco": "2; 32'-2'; tri, saw, square, pulse; PW 50-98%; pitch +/-7 semitones",
                               "lfo1": "saw/reverse, 0.1-20 Hz", "lfo2": "tri, square, sine, 0.1-20 Hz, delay 0-4 s (sine)", "sample_hold": "saw/tri/random, sample 2 s-15 ms, lag 0-500 ms", "noise": "white, pink",
                               "vcf": "4-pole LP, 1-pole HP (and BP), 35 Hz-20 kHz", "bpf": "100 Hz-10 kHz", "ar": "A 0-10 s, R 0-15 s", "adsr": "A 0-10 s, D 0-15 s, S 0-7 V, R 0-15 s",
                               "portamento": "0-6 s variable, fixed 20 s", "tune": "+/-2 semitones", "cv_gate": "KYBD CV in/out 0-10 V; gate in/out 0/5 V (3.5 mm TS)", "ext_trig": "1/4 in TS, 0 to +10 V, triggers above +3 V",
                               "ext_audio": "+13 dBu max; gain L +44 dB, M +20 dB, H unity", "outputs": "2 x 1/4 in TRS servo-balanced, +13 dBu; level L -24 dB, M -12 dB, H unity; phones +9 dBu, 32 ohm",
                               "pedals": "VCF +2.5 oct, VCO -1.5 oct (10k TRS); expression out/in +13 dBu", "midi": "in/out/thru DIN, USB 2.0 class compliant", "power": "12 V DC 1000 mA, 12 W max",
                               "dimensions_mm": {"width": 647.5, "depth": 360.7, "height": 90}, "weight_kg": 9.88, "warm_up": "15 minutes or more", "circuit": "24 dB LP and 1-pole HP and VCA on CA3080-type OTAs; LM1496 ring modulator (Amazona)", "bpf_measured": "82 Hz-11 kHz (Amazona)",
                               "trigger_threshold": "about 5 V (lowered from the SH-5's +10 V)", "noise_floor": "VCA about -88 dBFS (Amazona)", "manual_date": "2023 (QSG V 0.0)"}
    D["omitted_from_source"] = (["setting-up drawings (stand, organ)", "troubleshooting list", "panel drawings of example settings (knob positions not transcribed)"] if sh else
                                ["safety, warranty and legal text in 11 languages", "connection diagrams", "blank patch sheet"])
    D["not_in_source"] = (["launch price outside Japan (not found)", "ADSR decay and sustain ranges (service notes not readable online)", "fixed envelope times and trigger source (shape described from the MS-5)",
                           "whether KYBD inputs replace the keyboard (service notes not readable online)", "full chip list (service notes not readable online)", "exact knob positions of examples (drawings only)"] if sh else
                          ["published MIDI implementation chart", "SynthTribe option ranges (transpose, bend range, velocity curves)", "firmware release notes (none found)",
                           "fixed envelope times", "whether KYBD CV/gate inputs replace the keyboard"])
    if sh:
        D["source_inconsistencies"] = [
            "proun.net lists two ADSR envelopes and no triangle wave; the manual has one AR and one ADSR, and triangle on both VCOs.",
            "ADSR table labels D as 'Delay' ('the time lapse between the peak volume and the fall to normal volume'); it is Decay.",
            "Specifications list no range for ADSR decay or sustain (shown as '-').",
            "LFO-2 specification row lists four shapes (sine, triangle, square, inverted square); the text says three (triangle, sine, square).",
            "Sync switch is drawn and described under VCO-1 but acts on VCO-2.",
            "Sample time specification reads '2 ~ 15m SEC', i.e. 2 s to 15 ms.",
            "VCO pitch range is given as '+/-5 degree' (a perfect fifth), tune as '+/-1.5 note' (text: three half steps).",
            "Mixer text says destination switches select 'one of four destinations', but the VCF+BPF position sends to two.",
        ]
    else:
        D["source_inconsistencies"] = [
            "Velocity: QSG and retailers say velocity-sensitive keys; Amazona finds velocity only affects the MIDI output and the MS-5 ignores incoming velocity.",
            "Trigger threshold: QSG controls list says 0-5 V; specification says 0 to +10 V triggering above +3 V; Amazona says Behringer lowered it to 5 V for Eurorack.",
            "BPF range: specification 100 Hz-10 kHz; Amazona measured 82 Hz-11 kHz.",
            "Price: Synth Anatomy USD 599; reviews EUR 598 (October 2024); later street prices EUR 370-500.",
            "Number of voices: specification says '2 Monophonic' (product page '2-voice monophonic'); the instrument has two oscillators and one voice path.",
            "Ring mod Y input: controls list says VCO 2 or shape; specification says 'VCO 1 / sawtooth / sine / square / noise'.",
            "Bender destination: controls list says VCO or VCF; specification says 'VCO / VCA'.",
            "VCO 2 controls 21 and 22 say 'adjust the pitch of VCO 1' and 'select VCO 1 wave shape' (copy errors).",
            "VCO 1 PW source: QSG lists triangle, square, manual; the SH-5 also has LFO-1 sawtooth.",
            "VCF and VCA envelope switches: controls list says 'AR, ENV or ADSR'; specification says 'AR / Fixed / ADSR'.",
            "TRIG IN: controls list says 0-5 V; specification says 0 to +10 V with a +3 V threshold.",
            "VCF: specification says 4-pole low pass and 1-pole high pass but the switch also offers band pass; MusicRadar called it a '24 dB diode filter'.",
            "Attack times: 0-10 s on the MS-5 against 0-7 s on the SH-5.",
            "Keyboard velocity: retailers and Bonedo say velocity-sensitive; the QSG never mentions velocity.",
            "manuals.plus document claims audio output on 'a standard 1/4-inch TS cable' and a POWER button; the QSG lists TRS servo-balanced outputs and a rocker switch.",
        ]
    G = [
        {"topic": "Mixer routing", "detail": "Mixer modelled with three outputs (to VCF, to BPF, to VCA) and one switched connection per source and destination; per-source signal is approximated by the shared outputs."},
        {"topic": "Outputs", "detail": "Stereo, mono and phones jacks attach to the panning stage input; panning is a parameter."},
        {"topic": "Keyboard inputs", "detail": "Keyboard voltage modelled as normalled through the KYBD input (replacement inferred, as on other Roland CV synths)."},
        {"topic": "Fixed envelope", "detail": "Shape and trigger not described; modelled as keyboard-triggered."},
        {"topic": "Pedals", "detail": "VCO pedal enters the controller pitch path; VCF pedal adds to cutoff CV."},
    ]
    if ms:
        G.append({"topic": "MIDI", "detail": "No CC map (panel not MIDI-controllable); SynthTribe settings modelled as app parameters from the Amazona review; option ranges undocumented."})
        G.append({"topic": "Known bugs (OS 1.2.4 era)", "detail": "Amazona: pitch bender dead zone then jump; with portamento VARIABLE, MIDI notes play at the transpose-switch octave; some controls stop responding after octave-range changes until the next key."})
    D["modelling_gaps"] = G
    path = f"/mnt/user-data/outputs/{D['device']['id']}_synth.json"
    with open(path, "w", encoding="utf-8") as fh:
        json.dump({k: D[k] for k in ORDER}, fh, indent=2, ensure_ascii=False)
        fh.write("\n")
    print("written", path, len(M), "modules", len(P), "parameters", len(J), "ports", len(C), "connections")


for k in ("sh5", "ms5"):
    build(k)
