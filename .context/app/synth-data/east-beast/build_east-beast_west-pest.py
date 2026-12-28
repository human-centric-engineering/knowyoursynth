#!/usr/bin/env python3
"""Assemble the Cre8audio East Beast and West Pest device files (schema 0.13.0).

Two 40HP Eurorack semi-modular mono synths designed with Pittsburgh Modular, sharing the same
saw-core VCO, LFO and digital controller (13-button keyboard, MIDI-to-CV, tap/ext clock, 32-step
sequencer/arpeggiator with 13 pattern slots, multi-function modulation output).
  East Beast: VCO with pulse width, Pittsburgh state-variable filter, ADSR, VCA ('east coast').
  West Pest:  VCO with sync input, wavefolder ('waveform contour'), dynamics controller
              (low-pass-gate style, resonance, release triggered on gate rise) ('west coast').

build(kind) writes one file per kind. Sources: East Beast User Guide v1.4 (2022) and West Pest
User Guide v1.5; panel graphics and internal patching diagrams read from page images.
manual_ref values are manual section numbers.
"""
import json

KNOB10 = {"min": 0, "max": 10, "note": "unmarked knob; 0-10 used as a relative scale"}


def build(kind):
    EB = kind == "east"
    D = {"schema_version": "0.13.0"}
    M, P, J, C = [], [], [], []
    EDIT = "Edit (green)" if EB else "Edit (yellow)"
    TAP = "Tap Clock (blue)" if EB else "Tap Clock (white)"
    EM, TM = ("Green", "Blue") if EB else ("Yellow", "White")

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
        kw.setdefault("panel_scale", KNOB10)
        par(id, module, label, "continuous", fn, [{"type": "panel", "control": "knob"}], ref, **kw)

    def green(key, extra=""):
        return [{"type": "panel", "control": "push_button", "note": f"hold {EDIT} + {key}{extra}"}]

    def blue(key, extra=""):
        return [{"type": "panel", "control": "push_button", "note": f"hold {TAP} + {key}{extra}"}]

    def setting(id, module, label, kind_, fn, access, ref, **kw):
        par(id, module, label, kind_, fn, access, ref, memory="global", **kw)

    def vals(xs):
        return [{"value": x} if isinstance(x, str) else {"value": x[0], "label": x[1], **({"meaning": x[2]} if len(x) > 2 else {})} for x in xs]

    def jack(num, id, label, d, sig, node, fn, connector="3.5 mm", **kw):
        j = {"id": id, "label": label, "location": "patch_in" if d == "in" else "patch_out", "direction": d, "signal": sig, "connector": connector, "node": node,
             "function": fn, "panel_number": num}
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

    name = "East Beast" if EB else "West Pest"
    D["device"] = {
        "id": "cre8audio-east-beast" if EB else "cre8audio-west-pest", "manufacturer": "Cre8audio (with Pittsburgh Modular)", "model": name,
        "category": "40HP Eurorack semi-modular monophonic synthesiser with button keyboard, MIDI-to-CV, sequencer/arpeggiator and multi-function modulation output",
        "based_on": ("Pittsburgh Modular designs (Richard Nicol). " + ("'East coast' companion to the West Pest: same VCO, LFO and controller, with a state-variable filter, ADSR and VCA."
                     if EB else "'West coast' companion to the East Beast: same VCO, LFO and controller, with a wavefolder and a low-pass-gate style dynamics controller.")),
        "sources": [{"id": "manual", "title": f"Cre8audio {name} User Guide {'v1.4 (2022)' if EB else 'v1.5'}", "kind": "user_manual",
                     "file": "Cre8audio_East_Beast_Manual.pdf" if EB else "West_Pest_Manual_v1.5.pdf", "pages": 21,
                     "note": "Panel graphic with numbered controls (section 2) and internal patching diagram (3.5) read from page images; 4-bit display patterns are graphics and not transcribed."},
                    {"id": "synthanatomy_fw15", "title": f"Synth Anatomy: Cre8audio {name} 1.5 gets new features and improvements (July 2024)", "kind": "other",
                     "url": ("https://synthanatomy.com/2024/07/superbooth-22-cre8audio-east-beast-semi-modular-analog-synth-with-pittsburgh-modular.html" if EB else
                             "https://synthanatomy.com/2024/07/namm-2022-cre8audio-west-pest-a-semi-modular-budget-west-coast-synthesizer.html"), "note": "Firmware 1.5 change list; launch specs and price."},
                    ({"id": "gearnews", "title": "Gearnews review: Cre8audio East Beast", "kind": "other", "url": "https://www.gearnews.com/review-cre8audio-east-beast-semi-modular-synthesizer-exclusive/",
                      "note": "Waveforms selectable singly or combined, all four gives pitched noise; 12 dB/oct multimode filter with combinations."} if EB else
                     {"id": "perfectcircuit", "title": "Perfect Circuit: Cre8audio West Pest review", "kind": "other", "url": "https://www.perfectcircuit.com/signal/cre8audio-west-pest-review",
                      "note": "Dynamics controller combines filter and VCA (no vactrol); sync input listed but hard/soft not stated."}),
                    {"id": "davetron", "title": "synth-docs: Cre8 Audio East Beast", "kind": "other", "url": "https://davetron5000.github.io/synth-docs/synths/cre8-audio-east-beast.html",
                     "note": "Community reference: no program change; CV inputs top out at +5 V; post-1.5 decay values."},
                    {"id": "elektronauts", "title": "Elektronauts forum: Cre8audio East Beast & West Pest", "kind": "other", "url": "https://elektronauts.com/t/cre8audio-east-beast-west-pest/172544?page=14",
                     "note": "User reports: early firmware CC learn bug (CC1 only), CC assignment by holding Edit + G#, DC adapter labelled 15 V."}],
        "firmware_history": [{"version": "early (0.9-1.0)", "note": "Early units; support confirmed a bug where only CC1 worked for the multi-tool (user reports).", "confidence": "inferred"},
                             {"version": "1.5", "date": "2024-07", "note": "Free update: arpeggiator gains a fourth octave; LED feedback rewritten; multi-tool uses eight scaling steps per mode with MIDI CC control of LFO, random and envelope amount; 0-5 V mode quantised (seven options); LFO phase fix and updates on rate change; decay lengths rescaled; random timings reconfigured."
                              + (" This model is updated to 1.5: the v1.4 manual predates it, so 1.5 option lists come from the West Pest v1.5 manual and the change list, and the older values are noted on the parameters." if EB else " The v1.5 manual reflects these changes. This model follows firmware 1.5."), "confidence": "stated"}],
        "launch": {"announced": "Superbooth 2022" if EB else "NAMM 2022", "released": "2022-06", "price_usd": 249.99,
                   "in_box": "synth in desktop case, DC power supply, five patch cables" + (", two 3.5 mm to 5-pin DIN MIDI adapters" if EB else ""), "confidence": "stated"},
    }
    D["architecture"] = {
        "synthesis": "subtractive",
        "synthesis_note": ("Single VCO through a state-variable filter and VCA shaped by an ADSR." if EB else
                           "Single VCO through a wavefolder (adds harmonics) into a low-pass-gate style dynamics controller (level and brightness together)."),
        "signal_path": "analogue", "signal_path_note": "Analogue VCO, " + ("filter, envelope and VCA" if EB else "wavefolder and dynamics controller") + "; digital controller, clock, sequencer and multi-tool.",
        "voices": 1, "polyphony_mode": "monophonic", "poly_chain_max_units": None, "patch_memory": False,
        "patch_memory_note": "No patch memory (knobs are the patch). 13 sequence/arpeggio pattern slots; controller settings persist until factory reset.",
        "semi_modular": True,
        "panel_counts": ({"knobs": 13, "buttons": 17, "jacks": 20, "leds": 13} if EB else {"knobs": 11, "buttons": 17, "jacks": 20, "leds": 9}),
        "panel_counts_note": "From the numbered panel graphic: 13 note buttons (C1-C2), octave up/down, tap clock and edit buttons; all jacks 3.5 mm.",
        "summary": ("Pre-patched: MIDI/keyboard pitch to the VCO (summed with the pitch jack), LFO to FM, VCO to filter to VCA, gate to the ADSR, ADSR to filter cutoff and VCA. "
                    "Any patch cable into a normalled input breaks that internal route." if EB else
                    "Pre-patched: MIDI/keyboard pitch to the VCO (summed with the pitch jack), VCO to wavefolder to dynamics controller, gate to the dynamics controller, LFO "
                    "triangle to FM, fold modulation and dynamics release modulation. Any patch cable into a normalled input breaks that internal route."),
    }

    # ---------------------------------------------------------------- modules
    if EB:
        mod("osc", "oscillator", "Oscillator", "oscillator", "Wide-range analogue saw-core VCO (Pittsburgh Modular) with linear through-zero-style FM (equal up and down), waveshaper giving sine, triangle, saw, pulse, two-wave combinations and pitched noise. Pulse width 50% to 1%.",
            ["osc.pitch_in", "osc.fm_in", "osc.pw_in"], ["osc.out"], {"waveforms": ["sine", "triangle", "saw", "pulse", "combinations", "pitched noise"], "fm": "linear"})
        mod("vcf", "filter", "PGH Filter", "pgh filter", "Analogue state-variable filter: low pass, band pass or high pass. Resonance near infinite without self-oscillation.",
            ["vcf.in", "vcf.mod_in"], ["vcf.out"], {"modes": ["lowpass", "bandpass", "highpass", "combinations"], "slope_db_oct": 12, "slope_source": "Gearnews review", "self_oscillation": False})
        mod("env", "envelope", "Envelope", "envelope", "Snappy ADSR, 0-10 V output.", ["env.in"], ["env.out"], {"stages": "ADSR", "output_v": [0, 10]})
        mod("vca", "vca", "VCA", "volume", "Linear VCA; last stage of the voice; main output drives line or headphones.", ["vca.in", "vca.mod_in"], ["vca.out"])
        mod("lfo", "lfo", "LFO", "lfo", "Dual-range triangle LFO, +/-5 V: high 2-500 Hz, low 41 s to 5 Hz.", [], ["lfo.out"], {"range_high_hz": [2, 500], "range_low": "41 s to 5 Hz", "output_v": [-5, 5]})
    else:
        mod("osc", "oscillator", "Oscillator", "oscillator", "Wide-range analogue saw-core VCO (Pittsburgh Modular) with linear FM, waveshaper giving sine, triangle, saw, two-wave combinations and pitched noise; sync input.",
            ["osc.pitch_in", "osc.sync_in", "osc.fm_in"], ["osc.out"], {"waveforms": ["sine", "triangle", "saw", "combinations", "pitched noise"], "fm": "linear"})
        mod("fold", "effects", "Waveform Contour", "waveform contour", "Wavefolder adding harmonics, up to 6 folds; FOLD sets the base amount, FOLD MOD attenuates CV.",
            ["fold.in", "fold.mod_in"], ["fold.out"], {"max_folds": 6, "subtype": "wavefolder"})
        mod("dyn", "vca", "Dynamics Controller", "dynamics controller", "Modern take on the Buchla low-pass gate: sharp attack, release curve started by the rising gate, sustain level while the gate is high, resonance, voltage-controlled release time, master volume.",
            ["dyn.in", "dyn.mod_in", "dyn.gate_in"], ["dyn.out"], {"type": "low-pass gate"})
        mod("lfo", "lfo", "LFO", "lfo", "Dual-range LFO with triangle (+/-5 V) and square outputs: high 2-500 Hz, low 41 s to 5 Hz.", [], ["lfo.tri", "lfo.sqr"],
            {"range_high_hz": [2, 500], "range_low": "41 s to 5 Hz"})
    mod("ctrl", "midi_to_cv", "Controller and MIDI to CV", "keyboard buttons", "13-button C-C keyboard with octave buttons (9 octaves, MIDI notes 0-107) and a 10-octave MIDI-to-CV converter (notes 0-119 to 0-10 V, 1 V/oct); 5 V gate; MIDI out or thru.",
        ["ctrl.midi_in", "ctrl.seq_in"], ["ctrl.pitch_out", "ctrl.gate_out", "ctrl.midi_out", "ctrl.notes", "ctrl.midi_clock", "ctrl.cc"], {"keys": 13, "octaves": 9, "midi_to_cv_octaves": 10})
    mod("clk", "gate_logic", "Clock", "tap clock / clock jacks", "Tap tempo (last 2-3 taps), external MIDI or gate clock (divided 1-4), or random clock (+/-90% per step). Clock out sends 10 ms triggers while the sequencer runs.",
        ["clk.ext_in", "clk.midi"], ["clk.out", "clk.int"])
    mod("seq", "sequencer", "Sequencer / arpeggiator", "keyboard buttons (s. functions)", "32-step note pattern entered as a sequence or held as an arpeggio; rests, transpose, octave range, random order, random pattern generator with rests and morphing, swing, gate length; 13 save slots.",
        ["seq.notes_in", "seq.clock"], ["seq.notes_out"], {"steps": 32, "pattern_slots": 13})
    mod("mt", "modulation_bus", "Multi-Function Tool", "multi jack", (
        "Digital 0-5 V generator: quantised MIDI CC voltage, clock-synced triangle LFO, clock-synced random voltage or exponential decay envelope; an assigned MIDI CC scales the LFO, random range or envelope height."),
        ["mt.clock", "mt.cc"], ["mt.out"], {"output_v": [0, 5]})
    D["modules"] = M

    # ---------------------------------------------------------------- parameters: voice
    knob("osc.fine", "osc", "fine", "Fine tune, +/-1.5 semitones.", "5.2", physical={"min": -150, "max": 150, "unit": "cents"}, panel_scale={"min": -1, "max": 1, "note": "centre = in tune"})
    knob("osc.glide", "osc", "glide", "Portamento time; clockwise longer.", "5.2")
    knob("osc.fm", "osc", "fm", "Linear FM input level (internally the LFO).", "5.2")
    wav = [("sine", "Sine"), ("triangle", "Triangle"), ("saw", "Saw")] + ([("pulse", "Pulse")] if EB else []) + [("combination", "Combination (two waveforms)", "louder; exact combinations not listed"),
                                                                                                                ("pitched_noise", "Pitched noise", "rapid random switching between the waveforms")]
    par("osc.wave", "osc", "osc wave", "enum", "Waveform selection (LEDs show the selected wave or waves).", green("C1"), "5.1", memory="global", values=vals(wav),
        note="The manual mentions combination waves but not which ones or the cycling order. Reviews say waveforms can be selected singly or combined (several wave LEDs lit)" + (", and selecting all four gives pitched noise (Gearnews)." if EB else "."), confidence="inferred")
    par("osc.wave_random", "osc", "osc wave random", "boolean", "Picks a random waveform for each note.", blue("C1"), "5.1", memory="global")
    if EB:
        knob("osc.width", "osc", "width", "No cable in PW input: pulse width 50% to 1%. With a cable: PWM input level.", "5.2", physical={"min": 50, "max": 1, "unit": "% (manual setting)"})
        knob("vcf.cutoff", "vcf", "pgh filter (cutoff)", "Cutoff frequency; offset when modulated.", "6.2")
        knob("vcf.mod", "vcf", "filter mod", "Cutoff CV input level (internally the envelope).", "6.2")
        knob("vcf.resonance", "vcf", "resonance", "Resonance, near infinite without self-oscillation.", "6.2")
        par("vcf.mode", "vcf", "filter type", "enum", "Filter response (LEDs LP, BP, HP).", green("C#"), "6.1", memory="global",
            values=vals([("lowpass", "Low pass", "'gummy and relaxed'"), ("bandpass", "Band pass"), ("highpass", "High pass", "'clean and defined'"), ("combination", "Combination", "two or more responses together (reviews)")]),
            note="The manual's 'response(s)' wording and several reviews (Gearnews, Thomann, Synth Anatomy) confirm combined responses; which combinations exist is not listed. Gearnews gives the slope as 12 dB/oct.", confidence="inferred")
        par("vcf.mode_random", "vcf", "filter type random", "boolean", "Random filter response for each note.", blue("C#"), "6.1", memory="global")
        for st, fn in (("attack", "Attack time."), ("decay", "Decay time to sustain."), ("sustain", "Sustain level while the gate is high."), ("release", "Release time after the gate ends.")):
            knob(f"env.{st}", "env", st, fn, "7.2")
        knob("vca.volume", "vca", "volume", "Output level (the VCA level CV control).", "8.2")
    else:
        knob("fold.amount", "fold", "fold", "Wavefolder depth, up to 6 folds; starting point when modulated.", "6.2")
        knob("fold.mod", "fold", "fold mod", "Fold CV input level (internally the LFO triangle).", "6.2")
        knob("dyn.sustain", "dyn", "sustain", "Level held while the gate is high.", "7.2")
        knob("dyn.release", "dyn", "release", "Decay time; the curve starts on the rising gate.", "7.2")
        knob("dyn.release_mod", "dyn", "release mod", "Release CV input level (internally the LFO triangle).", "7.2")
        knob("dyn.resonance", "dyn", "resonance", "Dynamics controller resonance.", "7.2")
        knob("dyn.volume", "dyn", "volume", "Overall output volume.", "7.2")
    knob("lfo.rate", "lfo", "lfo (rate)", "LFO speed.", "9.3" if EB else "8.3")
    par("lfo.range", "lfo", "lfo range", "enum", "LFO range.", green("D#"), "9.1" if EB else "8.1", memory="global",
        values=vals([("high", "High", "2 Hz to 500 Hz"), ("low", "Low", "41 s to 5 Hz")]))
    # ---------------------------------------------------------------- controller
    s = "10" if EB else "9"
    par("ctrl.keys", "ctrl", "C1-C2 note buttons", "integer", "Play notes (13 buttons, C to C).", [{"type": "panel", "control": "push_button", "note": "13 note buttons"}], f"{s}.5", range={"min": 0, "max": 107, "note": "MIDI note"})
    par("ctrl.octave", "ctrl", "oct + / oct -", "integer", "Keyboard octave over a 9-octave range.", [{"type": "panel", "control": "push_button", "note": "Octave Up/Down buttons"}], f"{s}.5", range={"min": 0, "max": 8})
    setting("ctrl.midi_octave", "ctrl", "MIDI octave offset", "integer", "Shifts incoming MIDI notes within a 5-octave range.", blue("Octave Up/Down"), f"{s}.4", range={"min": -2, "max": 2}, confidence="inferred",
            note="'Within a 5 octave range'; the split around 0 is not stated.")
    setting("ctrl.midi_channel", "ctrl", "channel", "enum", "MIDI channel (shown in 4-bit binary; blinks for omni).", green("G#"), f"{s}.4", values=vals([str(i) for i in range(1, 17)] + ["omni"]))
    setting("ctrl.bend_range", "ctrl", "pitch bend", "enum", "MIDI pitch bend range in semitones.", blue("D#"), f"{s}.4", values=vals(["2", "5", "7", "12"]))
    setting("ctrl.retrigger", "ctrl", "env retrigger", "boolean", "New gate for every MIDI note on (on), or only when no notes are held (off).", blue("D"), f"{s}.4")
    setting("ctrl.hold", "ctrl", "hold", "boolean", "Gate hold: ignore note offs (drones). Also the arpeggiator hold mode (on by default when switching to arpeggiator). Hold LED.", green("D"), f"{s}.4")
    setting("ctrl.midi_out_mode", "ctrl", "out/thru", "enum", "MIDI out jack function.", blue("G#"), f"{s}.4",
            values=vals([("out", "MIDI out", "button keyboard, sequencer and tap clock"), ("thru", "MIDI thru", "MIDI in only")]))
    setting("ctrl.flip", "ctrl", "disable kbd", "boolean", f"Flips the note buttons to {EM} edit functions by default; hold {EDIT} to play notes.", blue("C2"), f"{s}.8" if EB else f"{s}.9")
    par("ctrl.factory_reset", "ctrl", "factory reset", "boolean", "Resets all modes and erases saved sequences.", [{"type": "gesture", "gesture": "hold Octave Up + Octave Down + C2 for 5 s", "when": "any_time"}],
        "11.1" if EB else "10.1")
    par("clk.tap", "clk", "tap clock", "boolean", "Tap tempo (last 2-3 taps; resets after 3 s).", [{"type": "panel", "control": "push_button", "note": "Tap Clock button"}], f"{s}.5")
    setting("clk.source", "clk", "clock source", "enum", "Sequencer/arpeggiator clock.", green("F#"), f"{s}.5",
            values=vals([("tap", "Internal tap tempo"), ("midi", "External MIDI clock"), ("gate", "External gate clock"), ("random", "Internal random", "tap tempo +/- up to 90% per step")]))
    setting("clk.ext_div", "clk", "ext clock ÷", "enum", "Division of an external clock.", blue("F#"), f"{s}.5", values=vals(["1", "2", "3", "4"]))
    setting("seq.on", "seq", "sequencer", "boolean", "Sequencer/arpeggiator on (Seq LED solid = sequencer, blinking = arpeggiator).", green("E"), f"{s}.6" if EB else f"{s}.7")
    sq = f"{s}.6" if EB else f"{s}.7"
    setting("seq.mode", "seq", "seq/arp", "enum", "How notes enter the pattern (switching keeps the pattern).", blue("E"), sq, values=vals([("seq", "Sequencer", "each press adds a step"), ("arp", "Arpeggiator", "held notes in played order")]))
    par("seq.rest", "seq", "s.rest", "boolean", "Adds a rest step.", green("B"), sq)
    par("seq.clear", "seq", "s.clear", "boolean", "Clears the pattern (and pattern morphing).", green("C2"), sq)
    par("seq.reset", "seq", "s.reset", "boolean", "Panel legend 's.reset' on F; not described in the manual (probably restarts the pattern).", green("F"), "2", confidence="speculative")
    par("seq.generate", "seq", "s.generate", "enum", "Random pattern generator (1-32 steps): press once, twice while blinking for 19% rests, three times for morphing (10% note changes).", blue("F"), sq,
        values=vals([("pattern", "Pattern"), ("pattern_rests", "Pattern with rests"), ("morphing", "Pattern morphing")]))
    setting("seq.transpose", "seq", "s.transpose", "boolean", "Notes transpose the running pattern relative to its first note.", green("G"), sq)
    setting("seq.swing", "seq", "s.swing", "enum", "Swing on the pattern and clock out.", blue("G"), sq, values=vals(["50", "54.5", "59", "63", "67", "72"]), default="50")
    setting("seq.gate_length", "seq", "s.gate", "enum", "MIDI gate out length.", blue("A"), sq, values=vals(["10ms", "30ms", "40%", "70%", "90%"]))
    setting("seq.octaves", "seq", "s.octaves", "integer", "Additional octaves the pattern cycles through.", green("A"), sq, range={"min": 0, "max": 3}, **({"note": "Firmware 1.5 adds a fourth octave (0-3 additional); the v1.4 manual gives 0-2."} if EB else {}))
    setting("seq.random", "seq", "s.random", "boolean", "Random order instead of as played (Random LED).", blue("B"), sq)
    par("seq.save", "seq", "save", "integer", "Save the pattern to slot C1-C2.", green("Octave Up", " then a note button"), sq, range={"min": 1, "max": 13})
    par("seq.load", "seq", "load", "integer", "Load slot C1-C2 (starts after the current pattern's last step).", green("Octave Down", " then a note button"), sq, range={"min": 1, "max": 13})
    mts = f"{s}.7" if EB else f"{s}.8"
    if True:
        setting("mt.mode", "mt", "multi function", "enum", "Multi-tool output mode" + (" (shown on the 4-bit display)." if EB else " (shown on the display LEDs: mf.midi, mf.lfo, mf.rand, mf.env)."), green("A#"), mts,
                values=vals([("quantized", "Quantised voltage", "0-5 V from the learned CC or mod wheel"), ("lfo", "Triangle LFO", "clock synced"), ("random", "Random voltage", "clock synced"), ("decay", "Decay envelope", "exponential")]))
        setting("mt.control", "mt", "multi control", "enum", "Quantisation, rate or decay length, by mode.", blue("A#"), mts,
                values=vals(["unquantized", "48/V", "24/V", "16/V", "12/V", "8/V", "4/V", "2/V", "4/clk", "3/clk", "2/clk", "1/clk", "1/2clk", "1/3clk", "1/4clk", "1/6clk", "1/8clk",
                             "60ms", "120ms", "240ms", "450ms", "900ms", "1800ms", "3600ms", "7200ms"]),
                note="Quantised: unquantised, 48, 24, 16, 12, 8, 4, 2 levels/V; LFO: 3, 2, 1 cycles per clock, 1 per 2, 3, 4, 6, 8 clocks; random: 4, 3, 2, 1 per clock, 1 per 2, 3, 4, 8 clocks; decay 60-7200 ms."
                + (" Firmware 1.5 values taken from the West Pest v1.5 manual (same controller and firmware release); the East Beast v1.4 manual lists the older set: LFO ÷1, ×2, ×3, ×4, ÷8-÷2; random ÷1, ×2, ×3, ×4, ÷4-÷2; decay 60-4000 ms." if EB else ""),
                **({"confidence": "inferred"} if EB else {}))
    par("mt.cc_learn", "mt", "MIDI CC learn", "integer", "Hold to assign the last received MIDI CC to the multi-tool.", green("G#", " (hold)"), mts, memory="global", range={"min": 0, "max": 127},
        note="Forum users report support confirming this method (hold Edit + G#) and an early-firmware bug where only CC1 worked.")
    D["parameters"] = P

    # ---------------------------------------------------------------- ports
    if EB:
        jack(27, "jack.pitch", "pitch", "in", "cv", "osc.pitch_in", "1 V/oct pitch input; summed with the internal keyboard/MIDI pitch.")
        jack(28, "jack.fm", "fm", "in", "cv", "osc.fm_in", "Linear FM input (normalled from the LFO).")
        jack(29, "jack.width_mod", "width mod", "in", "cv", "osc.pw_in", "Pulse width CV: 50% to 0% (positive) or 100% (negative).")
        jack(30, "jack.filter_mod", "filter mod", "in", "cv", "vcf.mod_in", "Cutoff CV (normalled from the envelope).")
        jack(31, "jack.filter_in", "filter in", "in", "audio", "vcf.in", "Filter audio input (normalled from the oscillator).")
        jack(34, "jack.env_in", "env in", "in", "gate", "env.in", "Envelope gate (normalled from the MIDI gate).")
        jack(35, "jack.vca_in", "vca in", "in", "audio", "vca.in", "VCA audio input (normalled from the filter).")
        jack(36, "jack.vca_mod", "vca mod", "in", "cv", "vca.mod_in", "VCA level CV (normalled from the envelope).")
        jack(42, "jack.output", "output", "out", "audio", "vca.out", "Main output; TRS, mono line or dual-mono headphones.", connector="3.5 mm TRS")
        jack(43, "jack.env_out", "env out", "out", "cv", "env.out", "Envelope, 0-10 V.")
        jack(44, "jack.filter_out", "filter out", "out", "audio", "vcf.out", "Filter output.")
        jack(45, "jack.osc_out", "osc out", "out", "audio", "osc.out", "Oscillator output (selected waveform).")
        jack(46, "jack.lfo_out", "lfo out", "out", "cv", "lfo.out", "LFO triangle, +/-5 V.")
        nums = dict(midi_in=32, clock_in=33, midi_out=37, clock_out=38, pitch=39, gate=40, multi=41)
    else:
        jack(21, "jack.pitch", "pitch", "in", "cv", "osc.pitch_in", "1 V/oct pitch input; summed with the internal keyboard/MIDI pitch.")
        jack(22, "jack.sync", "sync", "in", "sync", "osc.sync_in", "Oscillator sync input (panel only; not described in the manual).", confidence="inferred")
        jack(23, "jack.fm", "fm", "in", "cv", "osc.fm_in", "Linear FM input (normalled from the LFO triangle).")
        jack(24, "jack.fold_in", "fold in", "in", "audio", "fold.in", "Wavefolder input (normalled from the oscillator).")
        jack(25, "jack.fold_mod", "fold mod", "in", "cv", "fold.mod_in", "Fold CV (normalled from the LFO triangle).")
        jack(28, "jack.dyn_in", "dyn in", "in", "audio", "dyn.in", "Dynamics controller audio input (normalled from the wavefolder).")
        jack(29, "jack.dyn_mod", "dyn mod", "in", "cv", "dyn.mod_in", "Release time CV (normalled from the LFO triangle).")
        jack(30, "jack.dyn_gate", "dyn gate", "in", "gate", "dyn.gate_in", "Dynamics gate (normalled from the MIDI gate).")
        jack(36, "jack.output", "output", "out", "audio", "dyn.out", "Main output.", connector="3.5 mm", confidence="inferred", note="TRS/headphone use stated only for the East Beast.")
        jack(37, "jack.fold_out", "fold out", "out", "audio", "fold.out", "Wavefolder output.")
        jack(38, "jack.osc_out", "osc out", "out", "audio", "osc.out", "Oscillator output.")
        jack(39, "jack.lfo_sqr", "lfo sqr", "out", "cv", "lfo.sqr", "LFO square output.")
        jack(40, "jack.lfo_tri", "lfo tri", "out", "cv", "lfo.tri", "LFO triangle, +/-5 V.")
        nums = dict(midi_in=26, clock_in=27, midi_out=31, clock_out=32, pitch=33, gate=34, multi=35)
    jack(nums["midi_in"], "jack.midi_in", "MIDI in", "in", "midi", "ctrl.midi_in", "MIDI input on a 3.5 mm jack.", connector="3.5 mm TRS", confidence="inferred", note="TRS adapter type not stated.")
    jack(nums["clock_in"], "jack.clock_in", "clock in", "in", "clock", "clk.ext_in", "External gate clock.")
    jack(nums["midi_out"], "jack.midi_out", "MIDI out", "out", "midi", "ctrl.midi_out", "MIDI out or thru.", connector="3.5 mm TRS", confidence="inferred")
    jack(nums["clock_out"], "jack.clock_out", "clock out", "out", "clock", "clk.out", "10 ms clock triggers while the sequencer runs (with swing).")
    jack(nums["pitch"], "jack.midi_pitch", "MIDI pitch", "out", "cv", "ctrl.pitch_out", "Keyboard/MIDI/sequencer pitch, 0-10 V, 1 V/oct.")
    jack(nums["gate"], "jack.midi_gate", "MIDI gate", "out", "gate", "ctrl.gate_out", "Keyboard/MIDI/sequencer gate, 5 V.")
    jack(nums["multi"], "jack.multi", "multi", "out", "cv", "mt.out", "Multi-tool output, 0-5 V.")
    J.append({"id": "power", "label": "Eurorack power", "location": "rear", "direction": "in", "signal": "power", "connector": "16-pin Eurorack header", "node": None,
              "function": "+12 V " + ("213 mA" if EB else "250 mA") + ", -12 V " + ("151 mA" if EB else "190 mA") + "; no +5 V; reverse-polarity protected."})
    D["ports"] = J

    # ---------------------------------------------------------------- connections
    con("ctrl.pitch_out", "osc.pitch_in", "cv", note="Internal pitch stays connected when a cable is in the pitch jack (summed as an offset).")
    if EB:
        con("lfo.out", "osc.fm_in", "cv", broken_by="jack.fm", amount="osc.fm")
        con("osc.out", "vcf.in", "audio", broken_by="jack.filter_in")
        con("ctrl.gate_out", "env.in", "gate", broken_by="jack.env_in")
        con("env.out", "vcf.mod_in", "cv", broken_by="jack.filter_mod", amount="vcf.mod")
        con("env.out", "vca.mod_in", "cv", broken_by="jack.vca_mod")
        con("vcf.out", "vca.in", "audio", broken_by="jack.vca_in")
    else:
        con("lfo.tri", "osc.fm_in", "cv", broken_by="jack.fm", amount="osc.fm")
        con("osc.out", "fold.in", "audio", broken_by="jack.fold_in")
        con("lfo.tri", "fold.mod_in", "cv", broken_by="jack.fold_mod", amount="fold.mod")
        con("fold.out", "dyn.in", "audio", broken_by="jack.dyn_in")
        con("ctrl.gate_out", "dyn.gate_in", "gate", broken_by="jack.dyn_gate")
        con("lfo.tri", "dyn.mod_in", "cv", broken_by="jack.dyn_mod", amount="dyn.release_mod")
    con("ctrl.notes", "seq.notes_in", "gate", note="keyboard and MIDI notes enter the pattern")
    con("seq.notes_out", "ctrl.seq_in", "gate", eq("seq.on", True))
    con("ctrl.midi_clock", "clk.midi", "clock", eq("clk.source", "midi"))
    con("clk.int", "seq.clock", "clock")
    con("clk.int", "mt.clock", "clock")
    con("ctrl.cc", "mt.cc", "cv", note="learned MIDI CC or mod wheel")
    D["connections"] = C

    D["indicators"] = ([{"id": f"wave_{w}", "module": "osc", "label": f"{w} LED", "kind": "led", "function": "Lit when the waveform is selected."} for w in (["sine", "triangle", "saw", "pulse"] if EB else ["sine", "triangle", "saw"])]
                       + ([{"id": f"vcf_{m}", "module": "vcf", "label": f"{m.upper()} LED", "kind": "led", "function": "Filter response."} for m in ("lp", "bp", "hp")]
                          + [{"id": "env_led", "module": "env", "label": "envelope LED", "kind": "led", "function": "Envelope level."}] if EB else
                          [{"id": "dyn_led", "module": "dyn", "label": "dynamics status LED", "kind": "led", "function": "Dynamics controller activity."}])
                       + [{"id": "lfo_led", "module": "lfo", "label": "LFO LED", "kind": "led", "function": "LFO rate."},
                          {"id": "display", "module": "ctrl", "label": "4-bit display (clock, hold, random, seq)", "kind": "led",
                           "function": "Normally clock, gate hold, random and sequencer/arpeggiator (solid seq, blinking arp) status; shows settings as 4-LED patterns (MIDI channel in binary)" + ("" if EB else "; also shows the multi-tool mode (mf.midi, mf.lfo, mf.rand, mf.env)") + "."}])
    D["behaviours"] = [
        {"id": "b01", "name": "Normalled jacks", "applies_to": [m["id"] for m in M if m["id"] in ("osc", "vcf", "env", "vca", "fold", "dyn")],
         "rule": "A cable in an internally patched input breaks the internal route, except pitch, where the internal keyboard/MIDI pitch remains and acts as an offset."},
        {"id": "b02", "name": "Edit layers", "applies_to": ["ctrl", "seq", "clk", "mt"], "rule": f"Hold {EDIT} or {TAP} and press a note or octave button for its {EM.lower()} or {TM.lower()} function; press once to show the current setting, again to step it."},
        {"id": "b03", "name": "Sequencer and arpeggiator", "applies_to": ["seq"], "rule": "Same 32-step pattern either way: sequencer adds a step per press, arpeggiator uses held notes in played order and clears on release unless hold is on (default in arp). Turning on restarts from step 1."},
        {"id": "b04", "name": "Pattern slots", "applies_to": ["seq"], "rule": "13 slots (C1-C2); loading starts the new pattern after the last step of the current one."},
        {"id": "b05", "name": "Clocks", "applies_to": ["clk"], "rule": "Clock out sends 10 ms triggers only while the sequencer runs; MIDI out always sends clock, with start/stop when the sequencer is switched."},
        {"id": "b06", "name": "Combination waves", "applies_to": ["osc"], "rule": "Combination waveforms are louder than single ones and can overdrive the " + ("filter and VCA." if EB else "following stages.")},
    ]
    if EB:
        D["behaviours"].append({"id": "b07", "name": "Pulse width knob", "applies_to": ["osc"], "rule": "Without a PW cable the width knob sets 50-1%; with one it becomes the PWM attenuator."})
        D["behaviours"].append({"id": "b08", "name": "Filter mod offset", "applies_to": ["vcf"], "rule": "With modulation, the cutoff knob is the offset and FILTER MOD sets the CV amount."})
    else:
        D["behaviours"].append({"id": "b07", "name": "Low-pass gate response", "applies_to": ["dyn"], "rule": "The release curve starts on the rising gate (not the falling edge), giving a sharp attack and natural decay; sustain sets the level held while the gate is high; the LFO normalled to dyn mod varies the release time."})
        D["behaviours"].append({"id": "b08", "name": "Wavefolding", "applies_to": ["fold"], "rule": "Folding adds harmonics (up to 6 folds); FOLD is the base when FOLD MOD is used; the LFO triangle is normalled to fold mod."})
    if True:
        D["behaviours"].append({"id": "b09", "name": "Multi-tool CC scaling", "applies_to": ["mt"], "rule": "In LFO, random and decay modes an assigned MIDI CC sets the LFO height, random range or envelope height."})
    EX = ([("pluck", "Default bass/lead", {"vcf.mode": "lowpass", "env.attack": 0, "env.decay": 4, "env.sustain": 3, "env.release": 3}, "The internal patch as shipped: keyboard to VCO, LFO FM (turn up fm), filter and VCA from the ADSR. Values illustrative.", "inferred"),
           ("pitch_to_filter", "Keyboard tracking filter", {"vcf.mod": 5}, "Patch MIDI pitch out into filter mod so the cutoff follows the note (manual example).", "stated"),
           ("drone", "Drone", {"ctrl.hold": True}, "Gate hold keeps the gate high for drones and soundscapes.", "stated")]
          if EB else
          [("bongo", "Percussive default", {"fold.amount": 3, "dyn.release": 3, "dyn.sustain": 0}, "The internal patch as shipped: sharp attack and variable release from the dynamics controller. Values illustrative.", "inferred"),
           ("pitch_fold", "Note-dependent folding", {"fold.mod": 5}, "Patch MIDI pitch out into fold mod so fold intensity follows the note (manual example).", "stated"),
           ("drone", "Drone", {"ctrl.hold": True, "dyn.sustain": 10}, "Gate hold keeps the gate high; raise sustain to hold the level.", "inferred")])
    D["example_patches"] = [{"id": i, "name": n, "source": "manual", "settings": st, "description": d, "confidence": c} for i, n, st, d, c in EX]
    D["midi"] = {"receives": [{"message": "note_on"}, {"message": "note_off"}, {"message": "pitch_bend"}, {"message": "control_change", "note": "one learned CC (or mod wheel) for the multi-tool"},
                              {"message": "clock"}], "transmits": [{"message": "note_on", "note": "MIDI out mode: buttons and sequencer"}, {"message": "note_off"}, {"message": "clock"},
                                                                   {"message": "start"}, {"message": "stop"}],
                 "cc_map": {}, "channel_note": "Channels 1-16 or omni.", "ignores": ["program_change"], "ignores_source": "synth-docs community reference",
                 "note": "MIDI on 3.5 mm jacks; MIDI-to-CV covers notes 0-119 (0-10 V). No fixed CC map: one learned CC drives the multi-tool." + (" Two 3.5 mm to DIN adapters are supplied, so the TRS wiring standard does not matter with them." if EB else "")}
    D["specifications"] = {"format": "Eurorack", "width_hp": 40, "depth_mm": 25, "power": {"+12V_mA": 213 if EB else 250, "-12V_mA": 151 if EB else 190, "+5V_mA": 0},
                           "lfo": "2-500 Hz (high), 41 s-5 Hz (low)", "fine_tune": "+/-1.5 semitones", "keyboard": "13 buttons, 9 octaves (MIDI 0-107)", "midi_to_cv": "10 octaves, 0-10 V, 1 V/oct",
                           "gate_v": 5, "multi_tool_v": [0, 5], "sequencer": "32 steps, 13 slots", "manual_version": "1.4" if EB else "1.5", "firmware_modelled": "1.5",
                           "cv_inputs_note": "Most CV inputs top out at +5 V but accept higher voltages; Eurorack-level (+/-12 V) signals will not damage the unit (synth-docs).",
                           "dc_adapter_note": "Users report the supplied adapter is labelled 15 V output; current rating not found.", "price_usd_launch": 249.99}
    if EB:
        D["specifications"]["envelope_v"] = [0, 10]
    D["omitted_from_source"] = ["power safety and ribbon cable instructions", "warranty", "4-bit display patterns (graphics)", "general synthesis introduction"]
    D["not_in_source"] = ["which waveform combinations exist and their selection order (reviews confirm combinations; not found online)", "envelope and glide time ranges (not found online)",
                          "VCO frequency range (not found online)", "MIDI jack TRS standard (not found online)", "what s.reset (F) does (not found online)",
                          "which filter combinations exist (combinations confirmed by reviews)" if EB else "what the sync input does, hard or soft (not found online)",
                          "case dimensions and weight (not found online)", "DC adapter current rating (15 V output reported by users)"]
    inc = [
        "Save a pattern: 'Press and hold [Green Edit Mode : Octave Down Up]' (typo); the panel shows 'oct + save' and 'oct - load'." if EB else
        "Save a pattern: 'Press and hold [Yellow Edit Mode : Octave Down Up]' (typo); the panel shows 'oct + save' and 'oct - load'.",
        f"Flip keyboard: 'Press [Edit ({'blue' if EB else 'white'}) Button : C2]' names the edit button with the tap-clock colour; the panel shows 'disable kbd' as the {TM.lower()} function of C2." +
        ("" if EB else " It also says the buttons flip to 'Green Edit Mode' (East Beast wording)."),
        "Panel legend 's.reset' (green function of F) is not described anywhere in the manual." if EB else "Panel legend 's.reset' (yellow function of F) is not described anywhere in the manual.",
        f"MIDI CC learn is 'press and hold [Edit : Note Button G#]', the same combination as the MIDI channel setting (pressed rather than held).",
        "Keyboard range is 9 octaves (MIDI 0-107) while the MIDI-to-CV converter is 10 octaves (0-119); not a contradiction but easy to misread.",
    ]
    if EB:
        inc += [
            "Additional octaves: the v1.4 manual says 'can be set to 1, 2, or 3 octaves' (0-2 additional); firmware 1.5 adds a fourth octave, so the manual is out of date.",
            "Pulse width: the knob gives 50% to 1%, while the PW input description says 50% to 0% (positive CV) or 100% (negative CV).",
            "Section 10.5 is used twice (Clock and Keyboard Controller).",
            "Multi-tool option lists in the v1.4 manual (e.g. random ÷1-÷4 against LFO ÷1-÷8, decay to 4000 ms) are superseded by firmware 1.5; the model uses the 1.5 lists from the West Pest v1.5 manual.",
            "Volume knob is described as the 'VCA level CV input control', but it acts as the output level.",
        ]
    else:
        inc += [
            "The overview says a gate 'can be shaped using the Envelope to control the attack, decay, sustain, and release'; the West Pest has no ADSR (copied from the East Beast manual).",
            "The panel has an oscillator SYNC input (jack 22) that the manual never describes.",
            "The dynamics controller RELEASE is called a 'Decay time control' triggered by the rising gate, while SUSTAIN holds a level while the gate is high; how the two interact is not explained.",
            "Multi-tool first mode is 'quantized voltage' in the mode list but described under the heading 'MIDI CC'.",
            "Additional octaves: 'can be set to 1, 2, 3 or 4 octaves' while the options are 0-3 additional octaves.",
        ]
    inc.append("Press material gives " + ("18 Eurorack patch points (Synth Anatomy launch article)" if EB else "18 patch points (Synthtopia) and 20 sockets (Synth Anatomy)") + "; the panel graphic shows 20 jacks.")
    if EB:
        inc.append("Community docs list a decay value of 2600 ms between 1800 and 7200 ms, which breaks the doubling series; the West Pest manual gives 3600 ms.")
    D["source_inconsistencies"] = inc
    D["modelling_gaps"] = [
        {"topic": "Edit-layer settings", "detail": "Most controller settings are button combinations that cycle values; modelled as enum/boolean parameters with access notes. Persistence (memory 'global') is inferred from the factory reset, which resets modes and erases sequences."},
        {"topic": "4-bit display", "detail": "Setting displays are LED patterns shown as graphics in the manual; not transcribed."},
        {"topic": "Combined waveforms", "detail": "osc.wave has a single 'combination' value because the manual does not list the pairs."},
        {"topic": "Module types", "detail": "The multi-function tool is typed 'modulation_bus' (a mode-switched digital CV source); no closer type exists." + ("" if EB else " The wavefolder is typed 'effects' with subtype 'wavefolder', as there is no waveshaper type.")},
        {"topic": "Pitch summing", "detail": "The internal pitch connection is fixed (not normalled), since a cable in the pitch jack adds to rather than replaces it."},
    ]
    if not EB:
        D["modelling_gaps"].append({"topic": "Synthesis type", "detail": "architecture.synthesis is 'subtractive', the closest the schema allows; the instrument is West Coast (wavefolder plus low-pass gate)."})
    order = ["schema_version", "device", "architecture", "modules", "parameters", "ports", "connections", "indicators", "behaviours", "example_patches", "midi", "specifications",
             "omitted_from_source", "not_in_source", "source_inconsistencies", "modelling_gaps"]
    path = f"/mnt/user-data/outputs/{D['device']['id']}_synth.json"
    with open(path, "w", encoding="utf-8") as f:
        json.dump({k: D[k] for k in order}, f, indent=2, ensure_ascii=False)
        f.write("\n")
    print("written", path, len(M), "modules", len(P), "parameters", len(J), "ports", len(C), "connections")


build("east")
build("west")
