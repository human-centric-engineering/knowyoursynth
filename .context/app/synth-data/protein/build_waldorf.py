#!/usr/bin/env python3
"""Assemble the Waldorf Protein and Waldorf Crema device files (schema 0.13.0).

Two compact digital desktop synths sharing one hardware platform (same case, display, mode buttons,
Flavour dial, arpeggiator, step sequencer, settings and firmware updater; same team).
  Protein: 8-voice, 4-layer wavetable synth (Microwave 1 wavetables), modelled CEM-style filter,
           3 ADSRs, 2 LFOs, 8-slot mod matrix, two effect slots from 9 types.
  Crema:   'ensemble' pad synth with two engines: Texture (Streichfett strings, wavetable or 4-op FM,
           24 types) and Lines (Streichfett solo-style VA), ensemble, one multi-effect, shimmer, reverb.

build(kind) writes one file per kind. Sources: Protein User Manual v1.0 (Rev. 1, November 2025) and
Crema User Manual v1.00 (Rev. 1, October 2026). Front panel graphics read from page images.
manual_ref values are printed page numbers.
"""
import json

U10 = {"min": 0, "max": 10, "note": "unmarked; 0-10 used as a relative scale"}
BI = {"min": -5, "max": 5, "note": "unmarked; centre = 0"}
ARP_DIRS = [("up", "Up"), ("down", "Down"), ("up_down", "Up-Down"), ("up_down_rep", "Up | Down", "end notes repeated"), ("down_up", "Down-Up"),
            ("down_up_rep", "Down | Up", "end notes repeated"), ("random", "Random")]
SEQ_DIRS = [("forward", "Forward"), ("backward", "Backward"), ("pingpong", "Forward-backward"), ("pingpong_rep", "Forward-backward, end steps repeated"), ("once", "Forward once, then stop")]


PR_SRC = [
    {"id": "waldorf", "title": "Waldorf: Protein - The New Authentic Wavetable Synth", "kind": "other", "url": "https://waldorfmusic.com/?p=215652", "note": "150+ factory presets, 250 slots at launch."},
    {"id": "synthanatomy_fw", "title": "Synth Anatomy: Waldorf Protein firmware 1.0.1 and 1.0.2", "kind": "other", "url": "https://synthanatomy.com/2025/11/waldorf-protein-the-iconic-microwave-1-oscillators-in-a-compact-wavetable-synthesizer.html", "note": "Firmware changes, release and price."},
    {"id": "synthanatomy_review", "title": "Synth Anatomy: Waldorf Protein review (Feb 2026)", "kind": "other", "url": "https://synthanatomy.com/2026/02/waldorf-protein-review-a-modern-desktop-wavetable-synth-with-an-8-bit-soul.html", "note": "Envelope knob behaviour, 12/24 dB filter, 25 sources/23 targets."},
    {"id": "sos", "title": "Sound On Sound: Waldorf Protein review", "kind": "other", "url": "https://www.soundonsound.com/reviews/waldorf-protein", "note": "Filter does not self-oscillate; random pan on most presets; ring mod undocumented; £299/$399."},
    {"id": "heise", "title": "heise: Waldorf Protein", "kind": "other", "url": "https://heise.de/-11153271", "note": "ESP32-S3 and PCM5102 hardware; 44.1 kHz internal rate; 224 factory presets; 250 to 360 slots."},
    {"id": "gearnews_fw101", "title": "Gearnews: Waldorf Protein update adds new filter mode (2025-12-19)", "kind": "other", "url": "https://www.gearnews.com/waldorf-protein-wavetable-synths/", "note": "1.0.1 adds a 12 dB filter (LP and HP) alongside the existing 24 dB."},
    {"id": "matrixsynth_fw102", "title": "MATRIXSYNTH: Waldorf Protein Update 1.02 (2026-01-15)", "kind": "other", "url": "https://www.matrixsynth.com/2026/01/waldorf-protein-update-102.html", "note": "Fixed pitch set in the expanded Pitch details (with pitch bend range)."},
    {"id": "musicradar", "title": "MusicRadar: Waldorf Protein review", "kind": "other", "url": "https://www.musicradar.com/music-tech/synths/waldorf-protein-review", "note": "21 pots; drive replaces the filter; no USB audio."}]
PR_HIST = {"firmware_history": [
    {"version": "1.0.0", "date": "2025-11", "note": "Launch; 250 preset slots. Manual v1.0 describes this version.", "confidence": "stated"},
    {"version": "1.0.1", "date": "2025-12-19", "note": "Adds a 12 dB filter in low and high pass alongside the launch 24 dB filter (Gearnews, Synth Anatomy); preset memory 250 to 360 slots; free 20-sound Zavoloka bank.", "confidence": "stated"},
    {"version": "1.0.2", "date": "2026-01-15", "note": "New 'Ring' Dirt type (ring modulation Osc 1 x Osc 2); fixed-pitch option per oscillator; firmware version shown at start-up; MIDI bank select (CC32) for all 360 slots; bug fixes.", "confidence": "stated"}],
    "launch": {"released": "2025-11 (end of month)", "price_eur": "329 introductory to 2025-12-31, then 379", "price_gbp": 299, "price_usd": "399 (SOS) / 499 (Synth Anatomy)", "confidence": "stated"},
    "hardware_note": "ESP32-S3 (2 x 240 MHz, 8 MB PSRAM, 8 MB flash) running the engine at 44.1 kHz internally while emulating the Microwave 1 ASIC; TI PCM5102 DAC (heise)."}
CR_SRC = [
    {"id": "sonicstate", "title": "Sonicstate: Waldorf Music Releases Crema (2026-10-29)", "kind": "other", "url": "https://sonicstate.com/news/2026/10/29/waldorf-music-releases-crema/", "note": "17 wavetables, 6 FM types, polyphony, 360 slots, 130+ sounds, EUR 345.45."},
    {"id": "kraft", "title": "Kraft Music: Waldorf Crema", "kind": "other", "url": "https://kraftmusic.com/products/waldorf-crema-desktop-duo-timbral-string-ensemble-synthesizer", "note": "Texture full polyphony in Strings mode, 12 voices otherwise; $499."},
    {"id": "synthanatomy_review", "title": "Synth Anatomy: Waldorf Crema review (2026-10)", "kind": "other", "url": "https://synthanatomy.com/2026/10/waldorf-crema-review-the-classic-streichfett-sound-on-new-multi-synthesis-paths.html", "note": "Polyphony per engine (Strings 128), wavetable names, arp 4 octaves, quirks."},
    {"id": "sos_news", "title": "Sound On Sound: Waldorf announce the Crema", "kind": "other", "url": "https://www.soundonsound.com/news/waldorf-announce-crema", "note": "FM types: bells, keys, brass, bass, woodwind, organ."},
    {"id": "matrixsynth", "title": "MATRIXSYNTH: Waldorf Crema - more than meets the eye", "kind": "other", "url": "https://www.matrixsynth.com/2026/10/waldorf-crema-more-than-meets-eye.html", "note": "24 types = Streichfett + 17 wavetables + 6 FM."}]
CR_HIST = {"firmware_history": [{"version": "1.00", "date": "2026-10", "note": "Launch version described by the manual. No later releases found.", "confidence": "stated"}],
           "launch": {"released": "2026-10-29", "price_eur": 345.45, "price_usd": 499, "confidence": "stated"}}


def build(kind):
    PR = kind == "protein"
    D = {"schema_version": "0.13.0"}
    M, P, J, C = [], [], [], []

    def mod(id, type, name, section, desc, inputs, outputs, props=None):
        m = {"id": id, "type": type, "name": name, "panel_section": section, "description": desc}
        if props:
            m["properties"] = props
        m.update({"inputs": inputs, "outputs": outputs})
        M.append(m)

    def par(id, module, label, kind_, fn, access, ref, memory="patch", **kw):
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

    def knob(id, module, label, fn, ref, shift=False, encoder=False, **kw):
        kw.setdefault("panel_scale", None if encoder else U10)
        if kw["panel_scale"] is None:
            kw.pop("panel_scale")
        a = {"type": "panel", "control": "encoder" if encoder else "knob"}
        if shift:
            a["note"] = "secondary function: hold SHIFT (or latch SHIFT)"
        kind_ = kw.pop("kind", "continuous")
        par(id, module, label, kind_, fn, [a], ref, **kw)

    def menu(id, module, label, kind_, fn, path, ref, memory="patch", **kw):
        par(id, module, label, kind_, fn, [{"type": "menu", "note": path}], ref, memory=memory, **kw)

    def vals(xs):
        return [{"value": x} if isinstance(x, str) else {"value": x[0], "label": x[1], **({"meaning": x[2]} if len(x) > 2 else {})} for x in xs]

    def con(frm, to, sig, when=None, **kw):
        c = {"id": f"c{len(C) + 1:03d}", "from": frm, "to": to, "signal": sig, "kind": "switched" if when else "fixed"}
        if when:
            c["enabled_when"] = when
        c.update(kw)
        C.append(c)

    def eq(p, v):
        return {"param": p, "equals": v}

    name = "Protein" if PR else "Crema"
    D["device"] = {
        "id": "waldorf-protein" if PR else "waldorf-crema", "manufacturer": "Waldorf Music GmbH (Remagen, Germany)", "model": name if PR else "Crema Ensemble",
        "category": ("Compact digital desktop wavetable synthesiser, 8 voices, 4 layers" if PR else "Compact digital desktop ensemble/pad synthesiser with Texture and Lines engines"),
        "based_on": ("Original Waldorf Microwave 1 wavetables (Microwave ASIC-based oscillators per the manual), with the Microwave-style wave envelope, a modelled CEM-type filter and Waldorf effects. Sister of the Crema on the same hardware."
                     if PR else "Texture engine based on the Waldorf Streichfett string synthesiser plus wavetable and 4-operator FM types; Lines engine based on the Streichfett solo section. Sister of the Protein on the same hardware."),
        "designers": "Concept Rolf Wöhrmann; design Axel Hartmann; development Rolf Wöhrmann, Lucas Chaumeny, Oliver Rockstedt",
        "sources": [{"id": "manual", "title": f"Waldorf {name} User Manual {'v1.0, Rev. 1, November 2025' if PR else 'v1.00, Rev. 1, October 2026'}", "kind": "user_manual",
                     "file": f"Waldorf_{name}_User_Manual.pdf", "pages": 69 if PR else 61,
                     "note": "Front and rear panel graphics read from page images; display screenshots not transcribed."}] + (PR_SRC if PR else CR_SRC),
    }
    D["device"].update(PR_HIST if PR else CR_HIST)
    if PR:
        D["architecture"] = {
            "synthesis": "wavetable", "synthesis_note": "Two wavetable oscillators (64 Microwave 1 tables, 61 waves each plus triangle, square, saw), noise 'Dirt' generator, one filter slot (LP 12 dB, HP or drive), amplifier, three ADSRs, two LFOs, 8-slot matrix, two global effect slots.",
            "signal_path": "digital", "signal_path_note": "Fully digital engine; the manual says the amplifier 'models the digital-to-analog converters for each voice'. Analogue stereo output stage.",
            "voices": 8, "polyphony_mode": "polyphonic (8 voices shared by up to 4 layers); per layer Poly, Mono or Legato", "poly_chain_max_units": None,
            "multitimbral_parts": 4, "patch_memory": True, "patch_memory_note": "Presets hold four layers (A-D); 250 slots at launch, 360 from firmware 1.0.1, selectable with bank select CC32 (1.0.2); 150+ (Waldorf) or 224 (heise) factory presets. Layers can be loaded, copied and pasted between presets.",
            "semi_modular": False,
            "panel_counts": {"dials": 15, "encoders": 6, "buttons": 10, "display": 1},
            "panel_counts_note": "From the panel graphic: dials Glide, Detune/Chord, Wave/Level, Env Amnt/Vel (x2), Cutoff/Track, Resonance/Dirt, Wave env, Filter env/Pan, Amp env/Volume, Speed/Ratio, Amount (mod), Amount/Value (FX), Volume, Flavour; endless encoders (no pointer) Select, Semitone/Scale, Table, Source/Shape, Target, Type/Param; buttons Layer A-D, Multi, Shift, Settings, Edit/Init, Play/Arp-Seq, Presets/Save.",
            "summary": "Per layer: Osc 1 + Osc 2 (+ Dirt noise) -> filter (LP/HP/Drive/bypass) -> amp (pan, volume) -> layer FX send (dry, FX1->FX2, or FX2) -> stereo out. Wave, Filter and Amp envelopes; LFO 1/2 and the 8-slot matrix modulate any target.",
        }
    else:
        D["architecture"] = {
            "synthesis": "hybrid_digital", "synthesis_note": "Texture engine: one of 24 types across three modes (Streichfett string registrations, wavetables, 4-operator FM with feedback) with Animate LFO, vibrato, envelopes and the Streichfett ensemble. Lines engine: two detunable square/pulse or saw oscillators, two-stage envelope. Shared FX: one multi-effect slot, shimmer, reverb.",
            "signal_path": "digital", "signal_path_note": "Fully digital; analogue stereo output. A USB isolator is supplied for computer noise.",
            "voices": 8, "voices_note": "Lines: 8 voices. Texture: Strings 128 voices (Synth Anatomy; 'full polyphony' per Kraft), wavetable and FM types 12 voices; not stated in the manual.",
            "polyphony_mode": "two engines, each on its own MIDI channel, layered or split; Lines Poly/Mono/Legato", "poly_chain_max_units": None,
            "multitimbral_parts": 2, "patch_memory": True, "patch_memory_note": "Sound programs hold both engines and the FX; 360 slots, 130+ factory sounds (Sonicstate, Kraft Music). An engine can be loaded from another program (Details > Load).",
            "semi_modular": False,
            "panel_counts": {"dials": 16, "encoders": 9, "buttons": 8, "display": 1},
            "panel_counts_note": "From the panel graphic: Texture Type (encoder), Variation, Animate, Depth, Attack/Pitch, Decay, Sustain, Release (encoders, no pointer), Ensemble Amount/Type, Mix Volume/Pan; Lines Shape, Variation, Attack/Pitch and Decay (encoders), Volume/Pan; Effect Control, Amount; Shimmer Pitch, Amount; Reverb Decay, Amount; Volume; Flavour; Select encoder; buttons Texture Details, Mods, Lines Details, Shift, Settings, Edit/Init, Play/Arp-Seq, Presets/Save. Knobs drawn without a pointer are read as endless encoders.",
            "summary": "Texture engine -> ensemble -> Texture mix (volume, pan) and Lines engine -> Lines mix; each engine is sent direct, to FX2 only, or to FX1 (Effect) -> FX2 (Shimmer/Reverb) in series or parallel -> stereo out.",
        }

    # ---------------------------------------------------------------- shared modules
    mod("midi", "midi_to_cv", "MIDI / USB", "rear", "MIDI in/out on 3.5 mm TRS Type A and USB-C MIDI; notes, velocity, " + ("release velocity, " if PR else "") + "pitch bend, CCs, aftertouch, poly pressure, clock and MPE.",
        ["midi.in", "midi.usb_in"], ["midi.notes", "midi.velocity", "midi.bend", "midi.modwheel", "midi.aftertouch"] + (["midi.cc"] if PR else []) + ["midi.clock", "midi.out"])
    mod("arp", "arpeggiator", "Arpeggiator", "arp/seq (display)", "Arpeggiator with 7 directions, octave range, swing, gate, reset length and 16 rhythm patterns; internal or MIDI clock.", ["arp.notes", "arp.clock"], ["arp.notes_out"])
    mod("seq", "sequencer", "Step sequencer", "arp/seq (display)", "Up to 32 steps with per-step pitch offset and velocity; step record from MIDI; 5 directions; reset Start/None/Random; scale quantise; 16 patterns. Played by holding keys.",
        ["seq.notes", "seq.clock"], ["seq.notes_out"], {"steps": 32})
    mod("clock", "gate_logic", "Tempo", "arp/seq / settings", "Internal BPM (default 120) or external MIDI clock (Sync Source).", ["clock.midi"], ["clock.out"])
    mod("flavour", "manual_controller", "Flavour", "right of panel", "Adds methodical micro-variations (mainly wave position and pitch) to the current sound.", [], ["flavour.out"])
    mod("out", "output", "Output", "rear", "Master volume to stereo outputs and headphones.", ["out.l", "out.r"], ["out.main_l", "out.main_r", "out.phones"])

    if PR:
        # ------------------------------------------------------------ Protein modules
        mod("layers", "voice_allocator", "Layers A-D", "layer", "Four layers share 8 voices. Single mode: Layer buttons select which layer plays. Multi mode: Layered, Round Robin, Random Robin or MIDI Split across active layers.",
            ["layers.notes"], ["layers.pitch", "layers.gate"], {"layers": 4, "voices": 8})
        for n in (1, 2):
            mod(f"osc{n}", "oscillator", f"Wavetable oscillator {n}", "wavetable / pitch", "Selects one of 64 Microwave 1 wavetables; WAVE sets the start position (0-60), or 61-63 for triangle, 50% square, sawtooth; position modulated by the wave envelope, LFOs or matrix.",
                [f"osc{n}.pitch", f"osc{n}.wave_mod", f"osc{n}.level_mod"], [f"osc{n}.out"], {"wavetables": 64, "waves_per_table": 61, "custom_wavetables": False})
        mod("dirt", "noise", "Dirt", "filter (shift)", "Noise and click generator: Static (white), Crackle, Geiger, Click, Burst 1/2/3.", [], ["dirt.out"])
        mod("mix", "mixer", "Oscillator sum", "wavetable", "Sums Osc 1 and Osc 2 (each by LEVEL) and Dirt before the filter.", ["mix.osc1", "mix.osc2", "mix.dirt"], ["mix.out"])
        mod("vcf", "filter", "Filter", "filter", "One of: modelled CEM-style resonant low pass or high pass (24 dB/oct at launch, 12 dB added in firmware 1.0.1; the manual says 12 dB), or Drive (PNP, Tube, PickUp, Diode, Crunch) where CUTOFF is drive amount and RESONANCE is drive type; or bypass.",
            ["vcf.in", "vcf.cutoff_mod", "vcf.res_mod"], ["vcf.out"], {"modes": ["lowpass", "highpass", "drive", "bypass"], "slope_db_oct": [12, 24], "self_oscillation": "disputed (manual yes; Sound On Sound no)"})
        mod("amp", "vca", "Amplifier", "envelopes (shift)", "Per-voice level shaped by the amp envelope, with velocity amount, pan (fixed or Rand 1-5) and volume.", ["amp.in", "amp.cv", "amp.pan_mod", "amp.vol_mod"], ["amp.out_l", "amp.out_r"])
        for e, nm in (("wenv", "Wave envelope"), ("fenv", "Filter envelope"), ("aenv", "Amp envelope")):
            mod(e, "envelope", nm, "envelopes", f"ADSR ({nm.lower()}); stage times editable in the display.", [f"{e}.gate", f"{e}.time_mod"], [f"{e}.out"], {"stages": "ADSR"})
        for n in (1, 2):
            mod(f"lfo{n}", "lfo", f"LFO {n}", "modulation", "Sine, triangle, pulse, saw, saw up, random, S&H; free (Speed) or clocked (Ratio 4/1 to 1/64 incl. dotted and triplet); global or per-voice phase.",
                [f"lfo{n}.clock", f"lfo{n}.speed_mod"], [f"lfo{n}.out"])
        mod("pitch", "pitch_control", "Pitch, glide, chord and scale", "pitch", "Glide (both oscillators), per-oscillator semitone, detune and bend range; Chord and Scale play chords from one key.", ["pitch.note", "pitch.bend", "pitch.mod"], ["pitch.osc1", "pitch.osc2"])
        mod("mm", "modulation_bus", "Modulation matrix", "modulation", "8 slots, each Source -> Target with bipolar Amount (-1.00 to +1.00). Sources and targets listed in the Appendix.",
            ["mm.wenv", "mm.fenv", "mm.aenv", "mm.lfo1", "mm.lfo2", "mm.midi", "mm.random"], ["mm.wave1", "mm.wave2", "mm.pitch", "mm.o1_pitch", "mm.o2_pitch", "mm.o1_vol", "mm.o2_vol", "mm.cutoff", "mm.res",
                                                                                                   "mm.volume", "mm.pan", "mm.lfo_speed", "mm.env_times"],
            {"slots": 8, "sources": ["off", "Wave Env", "Filter Env", "Amp Env", "LFO1", "LFO1*MW", "LFO1*AT", "LFO2", "LFO2*MW", "LFO2*AT", "Mod Wheel", "Pitch Bend", "Note PB (MPE)", "Ch Press",
                                     "Poly AT", "MPE Y", "Pedal (CC64)", "Expression (CC11)", "Breath (CC2)", "CC22...CC31", "Keytrack", "Velocity", "Rel Velo", "Random", "Random Bipol", "Constant"],
             "targets": ["Off", "Wave 1", "Wave 2", "Pitch", "O1 Pitch", "O2 Pitch", "O1 Vol", "O2 Vol", "Dirt", "Cutoff", "Resonance", "Volume", "Pan", "LFO1 Speed", "LFO2 Speed",
                         "Wave/Filter/Amp Env Att, Dec, Sus, Rel (12 targets)"]})
        mod("fx1", "effects", "Effect 1", "effects", "Effect slot 1 (feeds slot 2). Types: Chorus, Flanger, Phaser, Tremolo, Drive, Compressor, EQ, Delay, Reverb; each type usable in only one slot.", ["fx1.in"], ["fx1.out"])
        mod("fx2", "effects", "Effect 2", "effects", "Effect slot 2, same type list.", ["fx2.in"], ["fx2.out"])
    else:
        # ------------------------------------------------------------ Crema modules
        mod("tex", "oscillator", "Texture engine", "texture", "24 types: Streichfett string engine (oscillator bank, EQ, formants; VARIATION morphs Violin, Viola, Cello, Brass, Organ, Choir and blends), wavetables (Poly Saw ... Vibes; VARIATION = position) and 4-operator FM algorithms with feedback (VARIATION = FM amount).",
            ["tex.pitch_in", "tex.mod", "tex.amp"], ["tex.out"], {"types": 24, "modes": ["strings", "wavetable", "fm"]})
        mod("tex_mod", "lfo", "Texture modulators", "texture (Mods menu)", "Animate LFO (0.05-40 Hz; sine, triangle, square, saw up, saw down; by Fixed, MW or AT), vibrato LFO, and for wavetables a cutoff LFO; Streichfett adds a phaser.",
            [], ["tex_mod.animate", "tex_mod.vibrato", "tex_mod.cutoff"])
        mod("tex_flt", "filter", "Texture filter (wavetable types)", "texture (Mods menu)", "Low pass with resonance (self-oscillates above 0.80); fully open at 0.7 cutoff, saturates above. Wavetable types only.", ["tex_flt.in", "tex_flt.cutoff_mod"], ["tex_flt.out"],
            {"modes": ["lowpass"], "self_oscillation": True})
        mod("tex_env", "envelope", "Texture envelopes", "texture", "Four encoders edit one of: Amp (all types), Wave and Filter (wavetable types), Mod (FM types); selected in the display.", ["tex_env.gate"], ["tex_env.amp", "tex_env.mod"], {"stages": "ADSR"})
        mod("ens", "chorus", "Ensemble", "ensemble", "Streichfett ensemble: three modulated delay lines; types Strings, Str+Ch, Chorus.", ["ens.in"], ["ens.out"])
        mod("tex_mix", "mixer", "Texture mix", "mix", "Texture volume and pan; routing Direct, FX2 or FX1.", ["tex_mix.in"], ["tex_mix.out"])
        mod("lines", "oscillator", "Lines engine", "lines", "Polyphonic VA based on the Streichfett solo engine: two detunable oscillators, pulse or saw character; SHAPE blends through sounds; VARIATION edits Detune, Tremolo, Vibrato, PWM.",
            ["lines.pitch_in", "lines.amp"], ["lines.out"], {"oscillators": 2, "waveforms": ["pulse", "saw"], "voices": 8})
        mod("lines_env", "envelope", "Lines envelope", "lines", "Attack/decay (Trigger) or attack/sustain/release with fixed sustain level (Sustain mode).", ["lines_env.gate"], ["lines_env.out"], {"stages": "AD or ASR"})
        mod("lines_mix", "mixer", "Lines mix", "mix", "Lines volume and pan; routing Direct, FX2 or FX1.", ["lines_mix.in"], ["lines_mix.out"])
        mod("route", "voice_allocator", "Engine routing / split", "texture & lines details", "Notes go to Texture and Lines by MIDI channel, note range and split point; arp/seq can drive either engine.", ["route.notes"], ["route.tex", "route.lines"])
        mod("fx1", "effects", "Effect", "effect", "14 effects plus bypass: Chorus 1-3, Flanger 1-3, Phaser 1-3, Tremolo, Drive, Delay 1-3.", ["fx1.in"], ["fx1.out"])
        mod("fx2", "effects", "Shimmer / Reverb", "shimmer / reverb", "Reverb with optional shimmer (pitch shifter in the feedback loop; modes Single, Mirror, Double).", ["fx2.in"], ["fx2.out"])
    D["modules"] = M

    # ---------------------------------------------------------------- parameters
    if PR:
        for n in (1, 2):
            o = f"osc{n}"
            knob(f"{o}.table", o, "Table", "Wavetable 1-64 (Microwave 1 set; see properties).", 24, encoder=True, kind="integer", range={"min": 1, "max": 64},
                 note="Panel controls edit the oscillator selected in the display (or both when linked).")
            knob(f"{o}.wave", o, "Wave", "Start position 0-60; 61 triangle, 62 square 50%, 63 sawtooth.", 24, kind="integer", range={"min": 0, "max": 63})
            knob(f"{o}.level", o, "Level", "Oscillator level.", 25, shift=True)
            knob(f"{o}.env_amnt", o, "Env Amnt (wave)", "Wave envelope amount on wavetable position.", 25, panel_scale=BI)
            knob(f"{o}.env_vel", o, "Vel (wave)", "Wave envelope amount scaled by velocity.", 25, shift=True, panel_scale=BI)
            knob(f"{o}.semitone", o, "Semitone", "Pitch in semitones.", 25, encoder=True, kind="integer", note="Range not stated.")
            knob(f"{o}.detune", o, "Detune", "Fine tune -1 to +1 semitone.", 26, panel_scale=BI, physical={"min": -100, "max": 100, "unit": "cents"},
                 note="Manual suggests +/-5 (slow flange), +/-15 (pads), +/-20 and above; scale of these numbers versus -1...+1 not explained.")
            menu(f"{o}.fixed", o, f"Osc {n} fixed pitch", "boolean", "Oscillator ignores note pitch (firmware 1.0.2); Osc 1, Osc 2 or both.", "Pitch details page (turn GLIDE), beside Pitch Bend", 26, confidence="inferred", note="Release notes place it in the expanded pitch details; exact field not documented.")
            menu(f"{o}.bend", "pitch", f"Pitch Bend (osc {n})", "integer", "MIDI pitch bend range for this oscillator; with MPE, 0 disables per-note bend (otherwise +/-48).", "turn GLIDE, display field", 26, range={"min": 0, "max": 12, "unit": "semitones"})
        menu("osc.link", "osc1", "oscillator link", "boolean", "Edits both oscillators together.", "Wave/Pitch edit page", 23)
        knob("pitch.glide", "pitch", "Glide", "Portamento time (ms to several seconds), both oscillators.", 26)
        knob("pitch.chord", "pitch", "Chord", "Chord (Off, Free, Major, Minor, Sus 4 ... or a voicing such as 1-3-5 in scale mode).", 26, shift=True, kind="enum",
             values=vals([("off", "Off"), ("free", "Free (chord types)"), ("scale", "Scale voicings")]), note="Full chord list not given.")
        knob("pitch.scale", "pitch", "Scale", "Scale for chord voicings (e.g. Major, Minor, Lydian Dominant) when Chord is not Off/Free.", 26, shift=True, encoder=True, kind="enum", values=vals(["Major", "Minor", "Lydian Dominant", "..."]),
             note="Full scale list not given.")
        menu("vcf.type", "vcf", "filter type", "enum", "Filter slot function.", "Filter page, Select encoder", 27, values=vals([("lp", "LP Filter"), ("hp", "HP Filter"), ("drive", "Drive"), ("bypass", "Bypass")]), default="lp")
        menu("vcf.slope", "vcf", "filter slope", "enum", "24 dB/oct (launch) or 12 dB/oct (added in firmware 1.0.1) for LP and HP.", "Filter page", 27, values=vals(["24 dB", "12 dB"]), default="24 dB", confidence="inferred",
             note="Probably extra entries in the filter type list; selection method not documented.")
        knob("vcf.cutoff", "vcf", "Cutoff", "Cutoff (LP/HP) or drive amount (Drive).", 27)
        knob("vcf.resonance", "vcf", "Resonance", "Resonance 0-1 (self-oscillation above 0.80) or drive type (Drive).", 28, physical={"min": 0, "max": 1, "unit": "ratio"})
        menu("vcf.drive_type", "vcf", "drive type", "enum", "Drive character (set with RESONANCE in Drive mode).", "Filter Drive page", 28, values=vals(["PNP", "Tube", "PickUp", "Diode", "Crunch"]))
        knob("vcf.env_amnt", "vcf", "Env Amnt (filter)", "Filter envelope to cutoff, bipolar.", 28, panel_scale=BI)
        knob("vcf.env_vel", "vcf", "Vel (filter)", "Velocity-scaled filter envelope amount.", 29, shift=True, panel_scale=BI)
        knob("vcf.track", "vcf", "Track", "Key tracking around C3 (note 60), bipolar.", 29, shift=True, panel_scale=BI)
        knob("dirt.level", "dirt", "Dirt", "Noise generator level.", 29, shift=True)
        menu("dirt.type", "dirt", "dirt type", "enum", "Noise character; Ring = ring modulation of Osc 1 and Osc 2 (firmware 1.0.2).", "Dirt page, Select encoder", 29, values=vals(["Static", "Crackle", "Geiger", "Click", "Burst 1", "Burst 2", "Burst 3", ("ring", "Ring", "firmware 1.0.2")]))
        for e, lab in (("wenv", "Wave"), ("fenv", "Filter"), ("aenv", "Amp")):
            knob(f"{e}.dial", e, lab, f"{lab} envelope dial: opens the {lab} envelope page and adjusts the stage (A, D, S or R) selected there with Select.", 30, confidence="inferred",
                 note="Manual only says the dial opens the page; Synth Anatomy's review says each pot tweaks a single stage of the selected ADSR, chosen with Select.")
            for st in ("attack", "decay", "sustain", "release"):
                menu(f"{e}.{st}", e, f"{lab} Env {st.title()}", "continuous", f"{st.title()} of the {lab.lower()} envelope.", f"EDIT > {lab} Env", 30)
        knob("amp.pan", "amp", "Pan", "Stereo position; Select chooses Fix or Rand 1-5 (random placement per note, stronger with higher number).", 31, shift=True, panel_scale=BI)
        knob("amp.volume", "amp", "Volume (amp)", "Sound volume.", 31, shift=True)
        menu("amp.vel", "amp", "Vel Amnt", "continuous", "Velocity to volume; 0 = none.", "Amp page, Select", 31)
        for n in (1, 2):
            knob(f"lfo{n}.speed", f"lfo{n}", "Speed", "LFO rate (free). LED blinks at the rate.", 32, note="Panel controls edit the LFO selected in the display.")
            knob(f"lfo{n}.ratio", f"lfo{n}", "Ratio", "Clocked rate 4/1 to 1/64, including dotted and triplet.", 32, shift=True)
            knob(f"lfo{n}.shape", f"lfo{n}", "Shape", "LFO waveform.", 33, shift=True, encoder=True, kind="enum", values=vals(["Sine", "Triangle", "Pulse", "Saw", "Saw Up", "Random", "S&H"]))
            menu(f"lfo{n}.clocked", f"lfo{n}", "Free/Clocked", "enum", "Free rate or tempo-synced (clocked also syncs all voices).", "LFO page, press Select", 33, values=vals(["Free", "Clocked"]))
            menu(f"lfo{n}.global", f"lfo{n}", "Global/Voice", "enum", "One shared LFO phase or one per voice.", "LFO page, press Select", 33, values=vals(["Global", "Voice"]))
        for s in range(1, 9):
            menu(f"mm.s{s}.source", "mm", f"slot {s} Source", "enum", "Modulation source.", f"Mod page slot {s}; SOURCE encoder (Select chooses the slot)", 34, values=vals(["off", "Wave Env", "Filter Env", "Amp Env", "LFO1", "LFO1*MW", "LFO1*AT", "LFO2", "LFO2*MW", "LFO2*AT", "Mod Wheel", "Pitch Bend", "Note PB", "Ch Press", "Poly AT", "MPE Y", "Pedal", "Expression", "Breath", "CC22-CC31", "Keytrack", "Velocity", "Rel Velo", "Random", "Random Bipol", "Constant"]))
            menu(f"mm.s{s}.target", "mm", f"slot {s} Target", "enum", "Modulation target.", f"Mod page slot {s}; TARGET encoder", 34, values=vals(["Off", "Wave 1", "Wave 2", "Pitch", "O1 Pitch", "O2 Pitch", "O1 Vol", "O2 Vol", "Dirt", "Cutoff", "Resonance", "Volume", "Pan", "LFO1 Speed", "LFO2 Speed", "Wave Env Att", "Wave Env Dec", "Wave Env Sus", "Wave Env Rel", "Filter Env Att", "Filter Env Dec", "Filter Env Sus", "Filter Env Rel", "Amp Env Att", "Amp Env Dec", "Amp Env Sus", "Amp Env Rel"]))
            menu(f"mm.s{s}.amount", "mm", f"slot {s} Amount", "continuous", "Amount -1.00 to +1.00.", f"Mod page slot {s}; AMOUNT dial", 34, physical={"min": -1, "max": 1, "unit": "ratio"})
        FX = ["Off", "Chorus", "Flanger", "Phaser", "Tremolo", "Drive", "Compr", "EQ", "Delay", "Reverb"]
        for n in (1, 2):
            knob(f"fx{n}.type", f"fx{n}", "Type", f"Effect type of slot {n} (each type in one slot only).", 35, encoder=True, kind="enum", values=vals(FX), note="Select chooses which slot the knobs edit. 'Off' assumed.")
            knob(f"fx{n}.amount", f"fx{n}", "Amount", "Main intensity (dry/wet or depth; not used by the compressor).", 35)
            knob(f"fx{n}.param", f"fx{n}", "Param", "Selects which parameter of the effect VALUE edits.", 35, shift=True, encoder=True, kind="integer")
            knob(f"fx{n}.value", f"fx{n}", "Value", "Value of the parameter chosen by PARAM.", 35, shift=True)
        knob("flavour.amount", "flavour", "Flavour", "Amount of micro-variation (mainly wave position and pitch); pitch variation needs a non-zero pitch bend value.", 43)
        menu("layers.multi", "layers", "Multi", "boolean", "Single (Layer buttons select the playing layer) or Multi mode.", "MULTI button", 16)
        P[-1]["access"] = [{"type": "panel", "control": "push_button", "note": "MULTI"}]
        menu("layers.multi_mode", "layers", "Multi option", "enum", "How notes reach the layers in Multi mode.", "MULTI menu", 18,
             values=vals([("layered", "Layered", "all active layers together"), ("round_robin", "Round Robin", "A, B, C, D in turn"), ("random_robin", "Random Robin"), ("midi_split", "Midi Split", "layer A on the receive channel, B on the next, etc.")]))
        par("layers.select", "layers", "Layer A-D", "enum", "Selects the layer for editing (and, in Single mode, playing).", [{"type": "panel", "control": "push_button", "note": "4 buttons; red = selected, orange = selected+active, green = active (Multi)"}], 16,
            values=vals(["A", "B", "C", "D"]))
        for L in "abcd":
            menu(f"layer_{L}.fx", "layers", f"Layer {L.upper()} FX", "enum", "Layer routing to the effects.", f"Layer {L.upper()} page", 16, values=vals([("out", "-> Out", "dry"), ("fx1", "-> FX 1", "FX1 then FX2"), ("fx2", "-> FX 2", "FX2 only")]))
            menu(f"layer_{L}.volume", "layers", f"Layer {L.upper()} Vol", "continuous", "Layer volume.", f"Layer {L.upper()} page", 17)
            menu(f"layer_{L}.voice", "layers", f"Layer {L.upper()} Voice", "enum", "Voice mode.", f"Layer {L.upper()} page", 17, values=vals([("poly", "Poly"), ("mono", "Mono"), ("legato", "Legato")]))
            menu(f"layer_{L}.active", "layers", f"Layer {L.upper()} Active", "boolean", "Layer on/off in Multi mode.", f"Layer {L.upper()} page (Multi)", 19)
    else:
        knob("tex.type", "tex", "Type", "Texture type: Streichfett, 17 wavetables, 6 FM types.", 20, encoder=True, kind="enum",
             values=vals([("streichfett", "Streichfett", "1 type"), ("wavetable", "Wavetables", "17 types incl. Poly Saw, Square, Organ 1-3, Resonant, Mallet, Bellish, Add Harm ... Vibes"), ("fm", "FM", "6 types: bells, keys, brass, bass, woodwind, organ")]),
             note="24 types = 1 + 17 + 6 (MATRIXSYNTH, Sonicstate). Wavetable names partly from Synth Anatomy's review; several match Protein/Microwave tables (Resonant, Mallet, Bellish, Add Harm). FM types from Sound On Sound.")
        knob("tex.variation", "tex", "Variation", "Strings: registration morph (Violin, Viola, Cello, Brass, Organ, Choir and blends). Wavetable: start position. FM: FM amount.", 21)
        knob("tex.animate", "tex_mod", "Animate", "Animate LFO depth: sweeps registrations or wavetable, or FM intensity (= AniDepth).", 21)
        knob("tex.depth", "tex", "Depth", "Strings: phaser (feedback, depth, rate together). Wavetable: wave envelope amount. FM: mod envelope amount.", 21, panel_scale=BI)
        for k, lab, fn, eng in (("ani_speed", "AniSpeed", "Animate LFO rate 0.05-40 Hz.", "all"), ("ani_by", "AniBy", "Animate controlled by Fixed, MW or AT.", "all"),
                                ("ani_wave", "AniWave", "Animate LFO shape: sine, triangle, square, saw up, saw down.", "wavetable/FM"),
                                ("vib_depth", "VibDepth", "Vibrato depth.", "all"), ("vib_speed", "VibSpeed", "Vibrato rate 0.05-40 Hz.", "all"), ("vib_by", "VibBy", "Vibrato by Fixed, MW or AT.", "all"),
                                ("cutoff", "Cutoff", "Low-pass cutoff; 0.7 = open, above adds saturation.", "wavetable"), ("resonance", "Resonance", "Resonance 0-1; self-oscillates above 0.80.", "wavetable"),
                                ("filter_env", "FilterEnv", "Filter envelope amount, bipolar.", "wavetable"), ("cut_depth", "CutDepth", "Cutoff LFO depth.", "wavetable"),
                                ("cut_speed", "CutSpeed", "Cutoff LFO rate in Hz.", "wavetable"), ("cut_by", "CutBy", "Cutoff LFO by Fixed, MW or AT.", "wavetable"),
                                ("cut_wave", "CutWave", "Cutoff LFO shape: sine, triangle, square, saw up, saw down.", "wavetable"), ("feedback", "Feedback", "FM operator self-feedback.", "FM")):
            mod_id = "tex_flt" if k in ("cutoff", "resonance", "filter_env") else ("tex" if k == "feedback" else "tex_mod")
            kw = {}
            if k in ("ani_by", "vib_by", "cut_by"):
                kw = {"kind": "enum", "values": vals(["Fixed", "MW", "AT"])}
            elif k in ("ani_wave", "cut_wave"):
                kw = {"kind": "enum", "values": vals(["Sine", "Triangle", "Square", "Saw Up", "Saw Down"])}
            elif k in ("ani_speed", "vib_speed"):
                kw = {"physical": {"min": 0.05, "max": 40, "unit": "Hz"}}
            menu(f"tex.{k}", mod_id, lab, kw.pop("kind", "continuous"), fn + f" ({eng} types)", "MODS button menu", 22, **kw)
        for st in ("attack", "decay", "sustain", "release"):
            knob(f"tex_env.{st}", "tex_env", st.title(), f"{st.title()} of the envelope chosen in the display (Amp for strings; Amp, Wave or Filter for wavetables; Amp or Mod for FM).", 25, encoder=True)
        menu("tex_env.select", "tex_env", "envelope select", "enum", "Which envelope the four encoders edit.", "move an envelope encoder, then Select", 26, values=vals(["Amp Env", "Wave Env", "Filter Env", "Mod Env"]))
        knob("tex.pitch", "tex", "Pitch (Texture)", "Strings: octave Base, Both (base + 8va) or 8va. Wavetable/FM: semitone transpose.", 26, shift=True, encoder=True, kind="integer")
        knob("ens.amount", "ens", "Amount (ensemble)", "Ensemble intensity.", 28)
        knob("ens.type", "ens", "Type (ensemble)", "Ensemble mode.", 28, shift=True, kind="enum", values=vals([("strings", "Strings", "two LFO rates"), ("str_ch", "Str+Ch", "strings plus chorus"), ("chorus", "Chorus", "single LFO")]))
        knob("tex_mix.volume", "tex_mix", "Volume (Texture)", "Texture level.", 28)
        knob("tex_mix.pan", "tex_mix", "Pan (Texture)", "Texture stereo position.", 28, shift=True, panel_scale=BI)
        knob("lines.shape", "lines", "Shape", "Blends through Lines sounds; Select switches the core between Pulse and Saw.", 29)
        menu("lines.core", "lines", "Pulse/Saw", "enum", "Main oscillator character.", "Shape page, Select", 29, values=vals(["Pulse", "Saw"]))
        knob("lines.variation", "lines", "Variation", "Edits the Variation option chosen in the display.", 29)
        for k, fn in (("detune", "Detune from cents to octave shifts."), ("tremolo", "Stereo tremolo rate and depth together."), ("vibrato", "Fixed vibrato depth, faded in by mod wheel."), ("pwm", "PWM depth (pulse only).")):
            menu(f"lines.{k}", "lines", k.upper() if k == "pwm" else k.title(), "continuous", fn, "Variation page, Select then VARIATION", 29)
        knob("lines_env.attack", "lines_env", "Attack (Lines)", "Attack time.", 30, encoder=True)
        knob("lines_env.decay", "lines_env", "Decay (Lines)", "Decay (Trigger) or release (Sustain).", 30, encoder=True)
        knob("lines_env.mode", "lines_env", "Trigger/Sustain", "Envelope mode (SHIFT + DECAY or Select).", 30, shift=True, encoder=True, kind="enum", values=vals(["Trigger", "Sustain"]))
        knob("lines.pitch", "lines", "Pitch (Lines)", "Octave transpose.", 30, shift=True, encoder=True, kind="integer")
        knob("lines_mix.volume", "lines_mix", "Volume (Lines)", "Lines level.", 32)
        knob("lines_mix.pan", "lines_mix", "Pan (Lines)", "Lines stereo position.", 32, shift=True, panel_scale=BI)
        for eng, m in (("tex", "tex_mix"), ("lines", "lines_mix")):
            E = "Texture" if eng == "tex" else "Lines"
            path = f"{E} DETAILS"
            menu(f"{eng}.arpseq", "route", f"{E} Arp/Seq", "boolean", f"Arpeggiator/sequencer plays the {E} engine.", path, 27 if eng == "tex" else 30)
            menu(f"{eng}.send", m, f"{E} Send To", "enum", "Effect routing.", path + " / effect pop-up", 27 if eng == "tex" else 30, values=vals([("fx1", "FX1", "then FX2 when serial"), ("fx2", "FX2 only"), ("direct", "Direct")]))
            menu(f"{eng}.velo_sens", "route", f"{E} Velo Sens", "continuous", "Velocity curve sensitivity.", path, 27)
            menu(f"{eng}.bend_range", "route", f"{E} Bend Range", "integer", "Pitch bend range.", path, 27, range={"min": 0, "max": 12, "unit": "semitones"})
            menu(f"{eng}.min_note", "route", f"{E} Min Note", "integer", "Lowest note.", path, 28, range={"min": 0, "max": 127})
            menu(f"{eng}.max_note", "route", f"{E} Max Note", "integer", "Highest note.", path, 28, range={"min": 0, "max": 127})
            menu(f"{eng}.transpose", "route", f"{E} Transpose", "integer", "Transpose (Off = 0).", path, 28, range={"min": -12, "max": 12, "unit": "semitones"})
            for k, lab in (("pb_on", "Pitch Bend"), ("mw_on", "MW"), ("at_on", "AT"), ("sus_on", "Sustain")):
                menu(f"{eng}.{k}", "route", f"{E} {lab} receive", "boolean", f"Respond to {lab} messages.", path, 28)
            menu(f"{eng}.channel", "route", f"{E} MIDI channel", "enum", "Receive channel or Omni.", "SETTINGS > " + E + " MIDI", 46, memory="global", values=vals([str(i) for i in range(1, 17)] + ["Omni"]))
        menu("route.split", "route", "Split", "integer", "Split note: Texture below, Lines at and above; Clear = C-1 to G9 (no split); Mid C = C3.", "DETAILS > Split > Set", 28, range={"min": 0, "max": 127})
        menu("lines.mode", "lines", "Mode (Lines)", "enum", "Polyphony mode.", "Lines DETAILS", 31, values=vals([("poly", "Poly", "8 voices"), ("mono", "Mono"), ("legato", "Legato")]))
        menu("lines.glide", "lines", "Glide (Lines)", "enum", "Portamento mode.", "Lines DETAILS", 31, values=vals(["Off", "On", "Legato"]))
        menu("lines.glide_amount", "lines", "Glide Amount", "continuous", "Glide time (ms to seconds).", "Lines DETAILS", 31)
        knob("fx1.type", "fx1", "Effect type", "Effect selection.", 34, encoder=True, kind="enum",
             values=vals(["Bypass", "Chorus 1", "Chorus 2", "Chorus 3", "Flanger 1", "Flanger 2", "Flanger 3", "Phaser 1", "Phaser 2", "Phaser 3", "Tremolo", "Drive", "Delay 1", "Delay 2", "Delay 3"]),
             note="Chosen with the Select encoder on the effect page.")
        knob("fx1.control", "fx1", "Control", "Chorus/Flanger/Phaser: LFO speed. Tremolo: speed. Drive: drive amount. Delay: feedback.", 34)
        knob("fx1.amount", "fx1", "Amount (effect)", "Dry/wet (Tremolo: depth).", 34)
        knob("fx1.control2", "fx1", "Control (shift)", "Chorus/Flanger/Phaser: feedback. Tremolo: LFO shape (sine, triangle, square, saw up, saw down). Drive: type (PNP, Tube, PickUp, Diode, Crunch). Delay: left tap length (s).", 34, shift=True)
        knob("fx1.amount2", "fx1", "Amount (effect, shift)", "Chorus/Flanger/Phaser: depth. Tremolo: smoothing. Drive: gain. Delay: high damping.", 35, shift=True)
        knob("fx2.shimmer", "fx2", "Amount (shimmer)", "Shimmer intensity (needs reverb amount above 0).", 38)
        knob("fx2.shimmer_pitch", "fx2", "Pitch (shimmer)", "Pitch shifter interval -12 to +12 semitones; Select toggles Free or Steps.", 38, physical={"min": -12, "max": 12, "unit": "semitones"})
        knob("fx2.shimmer_pitch2", "fx2", "Pitch (shimmer, shift)", "Second pitch shifter interval.", 38, shift=True)
        knob("fx2.shimmer_mode", "fx2", "Mode (shimmer, shift)", "Pitch-shift mode.", 38, shift=True, kind="enum", values=vals([("single", "Single", "one direction, e.g. +12"), ("mirror", "Mirror", "up and down in parallel"), ("double", "Double", "two shifters")]))
        menu("fx2.pitch_steps", "fx2", "Free/Steps", "enum", "Shimmer pitch continuous or stepped.", "Shimmer page, Select", 38, values=vals(["Free", "Steps"]))
        knob("fx2.reverb", "fx2", "Amount (reverb)", "Reverb intensity.", 39)
        knob("fx2.decay", "fx2", "Decay", "Reverb decay time.", 39)
        knob("fx2.color", "fx2", "Color (Decay shift)", "Spectral colour: negative darker, positive thinner.", 39, shift=True, panel_scale=BI)
        knob("fx2.mod_depth", "fx2", "Mod depth (Amount shift)", "Reverb pitch modulation depth (0 = off).", 39, shift=True)
        menu("fx.routing", "fx1", "Routing", "enum", "FX1 and FX2 in series or parallel.", "effect page, press Select", 33, values=vals(["Serial", "Parallel"]))
        knob("flavour.amount", "flavour", "Flavour", "Amount of micro-variation, including small pitch variations of both engines.", 39)
        menu("out.preset_gain", "out", "Preset Gain", "continuous", "Program level (saved with the program).", "SHIFT + VOLUME", 16)
        P[-1]["access"] = [{"type": "panel", "control": "knob", "note": "SHIFT + VOLUME"}]
    # shared: arp/seq, settings
    par("arp.mode", "arp", "Arp/Seq", "enum", "Arpeggiator, sequencer or off.", [{"type": "panel", "control": "push_button", "note": "SHIFT + PLAY (Arp/Seq), then Select"}], 44 if PR else 40,
        values=vals(["Off", "Arp", "Seq"]), confidence="inferred", note="The manual says 'set the arpeggiator or the sequencer to on'; an Off state is implied.")
    for k, lab, kind_, fn, kw in (("bpm", "Bpm", "integer", "Tempo; default 120.", {"default": 120}), ("step", "Step Length", "enum", "Note rate, fractions of a beat incl. triplets and dotted.", {"values": vals(["1/4", "1/8", "1/16", "... triplet and dotted"])}),
                                  ("direction", "Play Direction", "enum", "Order of notes; works with Octaves.", {"values": vals(ARP_DIRS)}), ("octaves", "Octaves", "integer", "Octave range from 1 Oct.", {"range": {"min": 1, "max": 4}, "confidence": "inferred", "note": "Up to 4 octaves per Synth Anatomy's Crema review; not stated in either manual."}),
                                  ("swing", "Swing (Sw)", "integer", "50 = straight, 51-95 swing; values below 50 also possible.", {"range": {"min": 0, "max": 95}}), ("gate", "Gate (Gt)", "continuous", "Note length relative to step.", {}),
                                  ("reset", "Reset", "integer", "Restart after this many notes (e.g. 8 or 16).", {}), ("pattern", "Pattern", "integer", "16 rhythm patterns.", {"range": {"min": 1, "max": 16}})):
        menu(f"arp.{k}", "arp", lab, kind_, fn, "ARP page", 44 if PR else 40, **kw)
    if not PR:
        menu("arp.texture", "arp", "Texture (arp)", "boolean", "Arpeggiate the Texture engine.", "ARP page", 42)
        menu("arp.lines", "arp", "Lines (arp)", "boolean", "Arpeggiate the Lines engine.", "ARP page", 42)
    for k, lab, kind_, fn, kw in (("step", "Step Length", "enum", "Step rate incl. triplets and dotted.", {"values": vals(["1/4", "1/8", "1/16", "... triplet and dotted"])}),
                                  ("record", "Record", "boolean", "Step record: each incoming note fills the next step; STOP ends.", {}), ("length", "Length", "integer", "Sequence length.", {"range": {"min": 1, "max": 32}}),
                                  ("swing", "Swing (Sw)", "integer", "50 = straight, 51-95 swing.", {"range": {"min": 0, "max": 95}}), ("gate", "Gate (Gt)", "continuous", "Note length.", {}),
                                  ("direction", "Direction", "enum", "Playback direction.", {"values": vals(SEQ_DIRS)}),
                                  ("reset", "Reset", "enum", "Behaviour on a new note.", {"values": vals([("start", "Start"), ("none", "None", "continue"), ("random", "Random", "random start step")])}),
                                  ("scale_root", "Scale Root", "integer", "Tonic for the scale (not with Chromatic).", {"range": {"min": 0, "max": 11}}), ("scale", "Scale", "enum", "Quantise scale.", {"values": vals(["Chromatic", "Major", "Minor", "Lydian dominant", "..."])}),
                                  ("pattern", "Pattern", "integer", "16 sequence patterns.", {"range": {"min": 1, "max": 16}}), ("steps", "Edit (steps)", "integer", "Graphical step editor: per-step pitch offset and velocity %.", {})):
        menu(f"seq.{k}", "seq", lab, kind_, fn, "SEQ page", 47 if PR else 43, **kw)
    if not PR:
        menu("seq.texture", "seq", "Texture (seq)", "boolean", "Sequence the Texture engine.", "SEQ page", 44)
        menu("seq.lines", "seq", "Lines (seq)", "boolean", "Sequence the Lines engine.", "SEQ page", 44)
    par("play", "seq", "Play", "boolean", "Plays a note without a keyboard (Select sets note/octave" + ("" if PR else "; target All/Texture/Lines") + "); holding Play also drives the arp/sequencer.",
        [{"type": "panel", "control": "push_button"}], 13)
    par("out.volume", "out", "Volume", "continuous", "Master volume (outputs and headphones).", [{"type": "panel", "control": "knob"}], 13, memory="none", panel_scale=U10)
    G = 50 if PR else 46
    if PR:
        menu("set.omni", "midi", "Omni Mode", "boolean", "Receive on all channels.", "SETTINGS > MIDI", G, memory="global")
        menu("set.rx_channel", "midi", "Receive Channel", "integer", "Basic channel; first channel for Midi Split.", "SETTINGS > MIDI", G, memory="global", range={"min": 1, "max": 16})
        menu("set.transpose", "midi", "Transpose", "integer", "Global transpose.", "SETTINGS > Pitch", G, memory="global")
        menu("set.mpe_max", "midi", "MPE Max Channel", "integer", "Channels used for MPE.", "SETTINGS > MPE", 52, memory="global")
    else:
        menu("set.arpseq_out", "midi", "Arp/Seq MIDI out", "boolean", "Send arp/seq notes to MIDI out.", "SETTINGS > MIDI Out", G, memory="global")
        menu("set.activity_led", "midi", "Activity LED", "boolean", "Play button lights on incoming MIDI.", "SETTINGS > MIDI", 47, memory="global")
        menu("set.mpe_zones", "midi", "MPE Zones", "enum", "One or two MPE zones (use with a split).", "SETTINGS > MPE", 47, memory="global", values=vals(["One", "Two"]))
        menu("set.mpe_max", "midi", "MPE Max Channel", "integer", "Channels used with one zone.", "SETTINGS > MPE", 47, memory="global")
        menu("set.mpe_lower", "midi", "Lower Chans", "integer", "Channels in the lower zone.", "SETTINGS > MPE", 47, memory="global", range={"min": 1, "max": 13})
        menu("set.reset", "midi", "Reset Settings", "boolean", "Restore settings to defaults (with confirmation).", "SETTINGS > Reset", 48, memory="global")
    menu("set.tx_channel", "midi", "Send Channel", "integer", "MIDI send channel (USB-C).", "SETTINGS > MIDI", G, memory="global", range={"min": 1, "max": 16})
    menu("set.device_id", "midi", "Device ID", "integer", "SysEx device ID; 127 = broadcast (receive only).", "SETTINGS > MIDI", G, memory="global", range={"min": 0, "max": 127}, default=0)
    menu("set.master_tune", "midi", "Master", "integer", "Master tuning in cents relative to A = 440 Hz.", "SETTINGS > Pitch", 51 if PR else 48, memory="global", default=0, physical={"unit": "cents"})
    menu("set.mpe", "midi", "MPE Status", "boolean", "MPE on: per-note bend +/-48, Y-axis (CC74) and pressure as sources.", "SETTINGS > MPE", 52 if PR else 47, memory="global")
    menu("set.sync", "clock", "Sync Source", "enum", "Tempo source.", "SETTINGS > Sync", 51 if PR else 47, memory="global", values=vals([("intern", "Intern"), ("extern", "Extern", "follow incoming MIDI clock")]))
    menu("set.pot_mode", "out", "Pot Mode", "enum", "Dial pickup behaviour.", "SETTINGS > Pot", 51 if PR else 48, memory="global", values=vals([("relative", "Relative", "gradually matches the dial"), ("absolute", "Absolute", "jumps")]))
    menu("set.display_bright", "out", "Display Brightness", "continuous", "Display brightness.", "SETTINGS > Display", 51 if PR else 48, memory="global")
    menu("set.led_bright", "out", "LED Brightness", "continuous", "LED brightness.", "SETTINGS > LED", 51 if PR else 48, memory="global")
    menu("set.cc_map", "midi", "Map CC", "integer", "Learn: last edited parameter follows the next incoming CC; Mappings page lists and deletes them.", "SHIFT + SETTINGS > Map CC", 54 if PR else 51, memory="global", range={"min": 0, "max": 127})
    par("global.power", "out", "Power", "boolean", "Power switch (rear).", [{"type": "rear_panel", "control": "toggle_switch"}], 13, memory="none")
    par("global.bootloader", "out", "firmware update mode", "boolean", "Bootloader: USB disk for the .UF2 firmware file.", [{"type": "gesture", "gesture": "hold SHIFT while switching on (USB-C connected to a computer)", "when": "power_on"}], 53 if PR else 50, memory="none")
    par("global.init", "out", "Init", "boolean", "Initialises the current sound (nothing saved).", [{"type": "panel", "control": "push_button", "note": "SHIFT + EDIT"}], 21 if PR else 18, memory="none")
    if not PR:
        par("global.panic", "midi", "MIDI panic", "boolean", "All notes off.", [{"type": "gesture", "gesture": "press the Texture DECAY and RELEASE encoders together", "when": "any_time"}], 14, memory="none")
    D["parameters"] = P

    # ---------------------------------------------------------------- ports
    J += [
        {"id": "jack.out_l", "label": "AUDIO OUT L", "location": "rear", "direction": "out", "signal": "audio", "connector": "6.35 mm TS/TRS", "node": "out.main_l", "function": "Left output."},
        {"id": "jack.out_r", "label": "AUDIO OUT R/Mono", "location": "rear", "direction": "out", "signal": "audio", "connector": "6.35 mm TS/TRS", "node": "out.main_r", "function": "Right output; use alone for mono."},
        {"id": "jack.phones", "label": "Headphones", "location": "rear", "direction": "out", "signal": "audio", "connector": "3.5 mm TRS", "node": "out.phones", "function": "Same signal as the outputs, level by VOLUME."},
        {"id": "jack.usb", "label": "USB C", "location": "rear", "direction": "in", "signal": "midi", "connector": "USB-C", "node": "midi.usb_in", "function": "Class-compliant USB MIDI (in and out) and bus power (500 mA); firmware updates as a USB drive."},
        {"id": "jack.midi_in", "label": "MIDI In", "location": "rear", "direction": "in", "signal": "midi", "connector": "3.5 mm TRS Type A", "node": "midi.in", "function": "MIDI in (DIN adapter supplied)."},
        {"id": "jack.midi_out", "label": "MIDI Out", "location": "rear", "direction": "out", "signal": "midi", "connector": "3.5 mm TRS Type A", "node": "midi.out", "function": "MIDI out (DIN adapter supplied)."},
    ]
    D["ports"] = J

    # ---------------------------------------------------------------- connections
    con("midi.notes", "arp.notes", "notes", eq("arp.mode", "Arp"))
    con("midi.notes", "seq.notes", "notes", eq("arp.mode", "Seq"))
    con("midi.clock", "clock.midi", "clock", eq("set.sync", "extern"))
    con("clock.out", "arp.clock", "clock")
    con("clock.out", "seq.clock", "clock")
    if PR:
        con("midi.notes", "layers.notes", "notes", eq("arp.mode", "Off"))
        con("arp.notes_out", "layers.notes", "notes")
        con("seq.notes_out", "layers.notes", "notes")
        con("layers.pitch", "pitch.note", "cv")
        con("midi.bend", "pitch.bend", "cv", amount="osc1.bend")
        con("flavour.out", "pitch.mod", "cv", amount="flavour.amount")
        con("flavour.out", "osc1.wave_mod", "cv", amount="flavour.amount")
        for n in (1, 2):
            con(f"pitch.osc{n}", f"osc{n}.pitch", "cv")
            con("wenv.out", f"osc{n}.wave_mod", "cv", amount=f"osc{n}.env_amnt")
            con("midi.velocity", f"osc{n}.wave_mod", "cv", amount=f"osc{n}.env_vel", note="scales the wave envelope by velocity")
            con(f"osc{n}.out", f"mix.osc{n}", "audio", amount=f"osc{n}.level")
            con("clock.out", f"lfo{n}.clock", "clock", eq(f"lfo{n}.clocked", "Clocked"))
        con("dirt.out", "mix.dirt", "audio", amount="dirt.level")
        con("mix.out", "vcf.in", "audio")
        con("fenv.out", "vcf.cutoff_mod", "cv", amount="vcf.env_amnt")
        con("midi.velocity", "vcf.cutoff_mod", "cv", amount="vcf.env_vel", note="velocity-scaled filter envelope")
        con("layers.pitch", "vcf.cutoff_mod", "cv", amount="vcf.track")
        con("vcf.out", "amp.in", "audio")
        con("aenv.out", "amp.cv", "cv")
        con("midi.velocity", "amp.cv", "cv", amount="amp.vel")
        for g in ("wenv", "fenv", "aenv"):
            con("layers.gate", f"{g}.gate", "gate")
        for src, node in (("wenv.out", "mm.wenv"), ("fenv.out", "mm.fenv"), ("aenv.out", "mm.aenv"), ("lfo1.out", "mm.lfo1"), ("lfo2.out", "mm.lfo2"), ("midi.cc", "mm.midi"), ("midi.modwheel", "mm.midi"), ("midi.aftertouch", "mm.midi"), ("flavour.out", "mm.random")):
            con(src, node, "cv", note="available as matrix source" if src != "flavour.out" else "stand-in for the matrix Random/Constant sources (internal)")
        for node, tgt in (("mm.wave1", "osc1.wave_mod"), ("mm.wave2", "osc2.wave_mod"), ("mm.pitch", "pitch.mod"), ("mm.o1_pitch", "osc1.pitch"), ("mm.o2_pitch", "osc2.pitch"), ("mm.o1_vol", "osc1.level_mod"),
                          ("mm.o2_vol", "osc2.level_mod"), ("mm.cutoff", "vcf.cutoff_mod"), ("mm.res", "vcf.res_mod"), ("mm.volume", "amp.vol_mod"), ("mm.pan", "amp.pan_mod"), ("mm.lfo_speed", "lfo1.speed_mod"),
                          ("mm.env_times", "aenv.time_mod")):
            con(node, tgt, "cv", note="when a matrix slot targets it; amount per slot")
        con("mm.lfo_speed", "lfo2.speed_mod", "cv")
        con("mm.env_times", "wenv.time_mod", "cv")
        con("mm.env_times", "fenv.time_mod", "cv")
        for side in ("l", "r"):
            con(f"amp.out_{side}", "fx1.in", "audio", {"param": "layer_a.fx", "equals": "fx1"}, note="per layer: '-> FX 1' (A shown; same for B-D)")
            con(f"amp.out_{side}", "fx2.in", "audio", {"param": "layer_a.fx", "equals": "fx2"})
            con(f"amp.out_{side}", f"out.{side}", "audio", {"param": "layer_a.fx", "equals": "out"}, note="dry")
            con("fx2.out", f"out.{side}", "audio")
        con("fx1.out", "fx2.in", "audio", note="FX1 always feeds FX2 (series)")
    else:
        con("midi.notes", "route.notes", "notes", eq("arp.mode", "Off"))
        con("arp.notes_out", "route.notes", "notes")
        con("seq.notes_out", "route.notes", "notes")
        con("route.tex", "tex.pitch_in", "cv", amount="tex.pitch")
        con("route.tex", "tex_env.gate", "gate")
        con("route.lines", "lines.pitch_in", "cv", amount="lines.pitch")
        con("route.lines", "lines_env.gate", "gate")
        con("tex_mod.animate", "tex.mod", "cv", amount="tex.animate")
        con("tex_mod.vibrato", "tex.pitch_in", "cv", amount="tex.vib_depth")
        con("tex_env.mod", "tex.mod", "cv", amount="tex.depth", note="wave env (wavetable) or mod env (FM)")
        con("flavour.out", "tex.mod", "cv", amount="flavour.amount")
        con("flavour.out", "lines.pitch_in", "cv", amount="flavour.amount")
        con("tex_env.amp", "tex.amp", "cv")
        con("midi.velocity", "tex.amp", "cv", amount="tex.velo_sens")
        con("midi.velocity", "lines.amp", "cv", amount="lines.velo_sens")
        con("midi.bend", "tex.pitch_in", "cv", eq("tex.pb_on", True), amount="tex.bend_range")
        con("midi.bend", "lines.pitch_in", "cv", eq("lines.pb_on", True), amount="lines.bend_range")
        con("midi.modwheel", "tex.mod", "cv", eq("tex.mw_on", True), note="when AniBy, VibBy or CutBy = MW")
        con("midi.aftertouch", "tex.mod", "cv", eq("tex.at_on", True), note="when AniBy, VibBy or CutBy = AT")
        con("midi.modwheel", "lines.pitch_in", "cv", eq("lines.mw_on", True), amount="lines.vibrato", note="Lines vibrato faded in by the mod wheel")
        con("tex.out", "tex_flt.in", "audio", note="filter active for wavetable types")
        con("tex_mod.cutoff", "tex_flt.cutoff_mod", "cv", amount="tex.cut_depth")
        con("tex_env.mod", "tex_flt.cutoff_mod", "cv", amount="tex.filter_env", note="filter envelope (wavetable)")
        con("tex_flt.out", "ens.in", "audio")
        con("ens.out", "tex_mix.in", "audio", amount="ens.amount")
        con("lines_env.out", "lines.amp", "cv")
        con("lines.out", "lines_mix.in", "audio")
        for m, e in (("tex_mix", "tex"), ("lines_mix", "lines")):
            con(f"{m}.out", "fx1.in", "audio", eq(f"{e}.send", "fx1"))
            con(f"{m}.out", "fx2.in", "audio", eq(f"{e}.send", "fx2"))
            for side in ("l", "r"):
                con(f"{m}.out", f"out.{side}", "audio", eq(f"{e}.send", "direct"))
        con("fx1.out", "fx2.in", "audio", eq("fx.routing", "Serial"))
        for side in ("l", "r"):
            con("fx1.out", f"out.{side}", "audio", eq("fx.routing", "Parallel"))
            con("fx2.out", f"out.{side}", "audio")
    D["connections"] = C

    D["indicators"] = [{"id": "display", "module": "out", "label": "display", "kind": "display", "function": "Parameter pages, menus, presets, step editor."},
                       {"id": "button_leds", "module": "out", "label": "button LEDs", "kind": "led", "function": "Mode buttons red when active; SHIFT " + ("blue" if PR else "amber") + " when latched; SAVE blinks red in save mode."}]
    if PR:
        D["indicators"] += [{"id": "layer_leds", "module": "layers", "label": "Layer A-D LEDs", "kind": "led", "function": "Red selected; in Multi: orange selected and active, green active."},
                            {"id": "lfo_led", "module": "lfo1", "label": "LFO rate LED", "kind": "led", "function": "Blinks red at the rate of the selected LFO."}]
    else:
        D["indicators"] += [{"id": "play_led", "module": "midi", "label": "Play button LED", "kind": "led", "function": "Lights on incoming MIDI when Activity LED is on."}]
    D["behaviours"] = [
        {"id": "b01", "name": "Dial pickup", "applies_to": ["out"], "rule": "The first small move of a dial or encoder shows its page without changing the value; Pot Mode Relative or Absolute sets how dials take over."},
        {"id": "b02", "name": "Shift functions", "applies_to": ["out"], "rule": "Hold SHIFT for the secondary (coloured) labels, or tap SHIFT to latch it until pressed again."},
        {"id": "b03", "name": "Arp/Seq playback", "applies_to": ["arp", "seq"], "rule": "Hold keys to run the arpeggiator or sequencer; releasing stops it. The sequencer transposes from the held note."},
        {"id": "b04", "name": "Flavour", "applies_to": ["flavour"], "rule": "Turning up adds structured micro-variation, mostly wave position and pitch" + ("; pitch variation needs a non-zero pitch bend value." if PR else ", across both engines.")},
    ]
    if PR:
        D["behaviours"] += [
            {"id": "b05", "name": "Voice sharing", "applies_to": ["layers"], "rule": "All four layers share 8 voices. Effects are global; each layer chooses dry, FX1 (then FX2) or FX2."},
            {"id": "b06", "name": "Filter slot", "applies_to": ["vcf"], "rule": "LP, HP and Drive are mutually exclusive. In Drive mode CUTOFF is drive amount and RESONANCE drive type; all cutoff modulation then modulates drive amount."},
            {"id": "b07", "name": "Effect type uniqueness", "applies_to": ["fx1", "fx2"], "rule": "An effect type used in one slot is unavailable in the other."},
            {"id": "b09", "name": "Random pan on presets", "applies_to": ["amp"], "rule": "Most factory presets use random panning (Rand 1-5), a nod to the PPG Wave; set Pan to Fix for a stable image (Sound On Sound)."},
            {"id": "b08", "name": "Voice modes", "applies_to": ["layers"], "rule": "Mono: last note plays; on release the highest remaining held note sounds. Legato: only the first of overlapping notes triggers the envelopes."},
        ]
    else:
        D["behaviours"] += [
            {"id": "b05", "name": "Engine-dependent controls", "applies_to": ["tex", "tex_env", "tex_mod"], "rule": "VARIATION, DEPTH, the Mods menu and the envelope encoders change meaning with the Texture type (strings, wavetable or FM)."},
            {"id": "b06", "name": "Shimmer needs reverb", "applies_to": ["fx2"], "rule": "Shimmer works inside the reverb loop; with reverb amount 0 the display shows 'Turn up Reverb'."},
            {"id": "b08", "name": "Launch firmware quirks", "applies_to": ["fx1", "fx2"], "rule": "Synth Anatomy (1.00): audio fragments can linger after notes fade (linked to the shimmer; fix promised) and switching Effect 1 types clicks. Effect 1 cannot be modulated."},
            {"id": "b07", "name": "Split", "applies_to": ["route"], "rule": "With a split set, Texture plays below the split note and Lines at and above it; Clear restores C-1 to G9 for both."},
        ]
    if PR:
        D["example_patches"] = [
            {"id": "wt_test", "name": "Wavetable audition", "source": "manual", "settings": {"osc2.level": 0, "osc1.table": 1, "osc1.wave": 0}, "description": "Init sound, Osc 2 level down; sweep WAVE and step TABLE to hear each wavetable.", "confidence": "stated"},
            {"id": "lfo_sweep", "name": "LFO wave sweep", "source": "manual", "settings": {"osc1.wave": 29, "mm.s1.source": "LFO1", "mm.s1.target": "Wave 1", "mm.s1.amount": 0.8, "osc1.table": 42},
             "description": "Wave near the middle of a PWM table, slow LFO sweeping the position.", "confidence": "inferred"},
            {"id": "detune_pad", "name": "Detuned pad", "source": "manual", "settings": {"osc1.detune": 0.15, "osc2.detune": -0.15}, "description": "Opposite detune on the two oscillators for a pad beat; manual quotes +/-15 for pads.", "confidence": "inferred"},
        ]
    else:
        D["example_patches"] = [
            {"id": "wt_test", "name": "Wavetable audition", "source": "manual", "settings": {"lines_mix.volume": 0, "tex.type": "wavetable", "tex.animate": 3}, "description": "Init sound, Lines volume down, choose a wavetable type (e.g. Poly Saw), move VARIATION and add ANIMATE.", "confidence": "stated"},
            {"id": "string_split", "name": "Strings and lead split", "source": "manual", "settings": {"tex.type": "streichfett", "ens.type": "strings", "ens.amount": 7, "route.split": 60, "lines.mode": "mono", "lines.glide": "Legato"},
             "description": "Streichfett strings with ensemble below middle C, mono Lines lead above. Values illustrative.", "confidence": "inferred"},
            {"id": "shimmer_pad", "name": "Shimmer pad", "source": "manual", "settings": {"fx2.reverb": 7, "fx2.shimmer": 5, "fx2.shimmer_pitch": 12, "fx2.shimmer_mode": "single"}, "description": "Reverb up, shimmer at +12 in Single mode for the classic octave-up halo.", "confidence": "inferred"},
        ]
    D["midi"] = {
        "receives": [{"message": "note_on"}, ({"message": "note_off", "note": "release velocity as a source"} if PR else {"message": "note_off"}), {"message": "pitch_bend"}, {"message": "control_change", "note": "CC1, 2, 11, 22-31, 64, 74 (MPE) and user-mapped CCs" if PR else "CC1, 64, 74 (MPE) and user-mapped CCs"},
                     {"message": "channel_pressure"}, {"message": "poly_pressure"}, {"message": "clock"}, {"message": "sysex", "note": "sound dumps; device ID"}, {"message": "mpe"}],
        "transmits": [{"message": "control_change", "note": "mapped dials only"}, {"message": "sysex", "note": "sound dumps (Send, Send Range) to USB-C"}] + ([] if PR else [{"message": "note_on", "note": "arp/seq notes if Arp/Seq out is on"}]),
        "cc_map": {}, "cc_note": "No fixed CC map; any parameter can be mapped to an incoming CC (Map CC)." + (" Matrix sources include CC2 breath, CC11 expression, CC22-31, CC64." if PR else ""),
        "channel_note": "Receive channel 1-16 or Omni" + (" (Multi 'Midi Split' uses channel to channel+3 for layers A-D)." if PR else "; Texture and Lines each have their own channel."),
        "note": "MPE: per-note pitch bend +/-48, Y-axis (CC74) and pressure" + ("." if PR else "; optional second zone."),
    }
    D["specifications"] = {"power": "USB bus power, 500 mA (computer or USB-C supply; none supplied)", "dimensions_mm": {"width": 252, "depth": 170, "height": 48}, "weight_kg": 0.9,
                           "outputs": "2 x 6.35 mm (stereo, R = mono), 3.5 mm headphones", "midi": "3.5 mm TRS Type A in/out (DIN adapters supplied), USB-C", "computer": "Windows 10+, macOS 10.9+",
                           "firmware_update": f"{name.upper()}.UF2 via USB bootloader (hold SHIFT at power on)", "manual_date": "2025-11" if PR else "2026-10"}
    if PR:
        D["specifications"].update({"voices": 8, "layers": 4, "wavetables": "64 (Microwave 1)", "filter": "12 dB/oct LP (CEM-modelled), HP, Drive", "mod_slots": 8,
                                    "effects": "2 slots: Chorus, Flanger, Phaser, Tremolo, Drive, Compressor, 4-band EQ, Delay, Reverb", "preset_slots": 360, "usb_audio": False, "in_box": "Protein, USB-C cable, MIDI TRS-to-DIN adapters, printed quick start"})
    else:
        D["specifications"].update({"voices": "Lines 8; Texture Strings 128, wavetable/FM 12", "preset_slots": 360, "factory_sounds": "130+", "texture_types": 24, "effects": "Effect (14 types), Shimmer, Reverb", "librarian": "Waldorf Chutney (free)",
                                    "in_box": "Crema, USB-C cable, MIDI TRS-to-DIN adapters, USB isolator, printed quick start"})
    D["omitted_from_source"] = ["safety, conformity and support text", "glossary", "display screenshots", "preset management actions (filter, delete, send, receive, copy, paste)"] + (["wavetable synthesis and filter tutorials"] if PR else [])
    if PR:
        D["not_in_source"] = ["envelope time ranges (not found online)", "semitone range (not found online)", "full chord and scale lists (not found online)", "effect parameter ranges (reverb shows 0-1 only, per SOS)",
                              "LFO speed range (not audio rate, per Synth Anatomy)", "maximum arpeggiator octaves (4 on the Crema per Synth Anatomy; assumed the same)", "Dirt routing (assumed into the filter with the oscillators)",
                              "exact UI for the 12/24 dB slope and fixed oscillator pitch (added after the manual)", "whether a newer manual covers firmware 1.0.1/1.0.2"]
        D["source_inconsistencies"] = [
            "Rear panel list says 'Stereo Audio Outputs (6.25 mm TS or TRS)'; jacks are 6.35 mm (1/4 inch, as stated later).",
            "Mono voice mode: 'Only the last played note sounds' but on release 'the remaining highest hold note is played' (last-note on press, high-note on release).",
            "Multi mode: an inactive (Off) layer's button is said to light green, the same as an active layer.",
            "Glide 'affects the pitch of all oscillators' while Pitch Bend range is 'for the corresponding oscillator'.",
            "Detune range is given as -1 to +1 semitone, but the examples use +/-5, +/-15 and +/-20.",
            "Master tune reference is 'MIDI note A3 (440 Hz)'; the Crema manual calls the same note 'MIDI note 69 (A above middle C)'.",
            "Filter Introduction says 'once the oscillator signal leaves the mixer'; there is no mixer section, only per-oscillator levels.",
            "Filter Introduction discusses 'low, band or high pass' resonance; Protein has no band pass.",
            "Appendix says different waves can be played depending on key velocity; there is no direct velocity-to-wave control (only via Vel on Env Amnt or the matrix).",
            "Swing: 'Settings from 51 to 95' then 'settings below 0.50' (mixes 0-100 and 0-1 scales).",
            "Receive Channel is described as 'the basic send and receive channel', yet a separate Send Channel exists.",
            "Arp Octaves: notes repeated 'in higher or lower octaves' (Crema manual says only higher).",
            "Flavour note: 'A Pitchbend value of 0 won't add any pitch variations' ties Flavour pitch to the pitch bend range.",
            "Envelope section text says to use the dials 'to enter the Envelope Edit section'; the panel has one dial per envelope, whose own effect is not described.",
            "Matrix source table lists 'Breath MIDI breath control (cCC #2)' (typo).",
            "Filter self-oscillation: the manual says resonance above 0.80 self-oscillates; Sound On Sound says the filter does not self-oscillate.",
            "Filter slope: the manual (v1.0) says 12 dB/oct, but Gearnews and Synth Anatomy report the launch filter was 24 dB and firmware 1.0.1 added 12 dB (LP and HP).",
            "Factory presets: Waldorf says over 150; heise says 224.",
            "US price: $399 (Sound On Sound) vs $499 (Synth Anatomy).",
            "Matrix size: the appendix lists 26 sources and 27 targets; Synth Anatomy's review counts 25 and 23.",
        ]
        D["modelling_gaps"] = [
            {"topic": "Layers", "detail": "One voice architecture is modelled; each of the four layers holds its own copy of all sound parameters. Layer settings (FX, volume, voice, active) are listed per layer."},
            {"topic": "Mod matrix", "detail": "Modelled as 8 source/target/amount parameter triples plus a modulation_bus module with one input per source group and one output per target group."},
            {"topic": "Effects", "detail": "Each effect type has its own parameter set (e.g. Chorus: Dry/Wet, Depth, Speed, Feedback, Center, Spread, Shape, Stages, High-Cut, Low-Cut); these are reached via PARAM/VALUE and listed in fx module notes rather than as separate parameters."},
            {"topic": "Envelope dials", "detail": "The three panel dials are modelled as speculative 'dial' parameters; ADSR values are display parameters."},
            {"topic": "Layer FX routing", "detail": "Connections show layer A's routing only."},
        ]
        M[[m["id"] for m in M].index("fx1")]["properties"] = {"types": {"Chorus": ["Dry/Wet", "Depth", "Speed", "Feedback", "Center", "Spread", "Shape (sine/tri)", "Stages (2/4/6/8)", "High-Cut", "Low-Cut"],
                                                                       "Flanger": ["Dry/Wet", "Depth", "Speed", "Feedback", "Center", "Phase Diff", "Shape"],
                                                                       "Phaser": ["Dry/Wet", "Depth", "Speed", "Feedback", "Center", "Spread", "Phase Diff", "Shape", "Stages (2/4/8/12/16)", "Model (Nave, PPG)"],
                                                                       "Tremolo": ["Depth", "Speed", "Phase Diff", "Shape (sine/tri/square)", "Smooth"],
                                                                       "Drive": ["Dry/Wet", "Amount", "Type (PNP/Tube/PickUp/Diode/Crunch)", "Gain"],
                                                                       "Compr": ["Ratio", "Threshold", "InGain", "OutGain", "Auto Gain", "Attack", "Release", "Look Ahead"],
                                                                       "EQ": ["Dry/Wet", "Gain", "Low Freq", "Low Gain", "Mid Freq", "Mid Gain", "Mid Q", "Mid 2 Freq", "Mid 2 Gain", "Mid 2 Q", "High Freq", "High Gain"],
                                                                       "Delay": ["Dry/Wet", "Left", "Right", "Link", "Sync", "Ratio Left", "Ratio Right", "Feedback", "HighCut", "LowCut"],
                                                                       "Reverb": ["Dry/Wet", "Time", "Color", "Mod Depth", "Mod Rate", "Pre-Delay"]}}
    else:
        D["not_in_source"] = ["names of 6 of the 17 wavetable types (not found online)", "envelope time ranges (not found online)",
                              "Lines Pitch octave range", "delay right-channel tap control", "reverb pre-delay (not on Crema)", "maximum arpeggiator octaves (4, per Synth Anatomy review)"]
        D["source_inconsistencies"] = [
            "Rear panel list says 'Stereo Audio Outputs (6.25 mm TRS)' but the text says 'Use 2 TS mono jack cables'; 6.25 mm should be 6.35 mm.",
            "Depth for wavetable types sets 'the amount of influence the Wave envelope has... the amount of the filter cutoff modulation, when the Filter Env is selected as well as Vibrator and Cutoff Mod' ('Vibrator' typo; scope unclear), while the Mods menu has separate WaveEnv and FilterEnv amounts.",
            "Texture split text says 'the Lines engine plays at the split note an above'; the Lines version says 'above the split point'.",
            "Split default: Clear resets to 'C-1 and G9' (no split) while Mid C 'sets the split note back to the default setting (C3)'.",
            "Lines Mode: 'In Poly mode, the engines offer a polyphony of 8 voices' (plural engines, under the Lines section).",
            "Effect section intro: 'Shimmer provides a typical shimmer reverb for the main Reverb, that offers a classic reverb effect' (garbled); shimmer is part of the reverb.",
            "Shimmer: the SHIFT function of Amount is headed 'Amount' but describes the pitch-shift mode (Single/Mirror/Double).",
            "Delay: SHIFT on Control sets only the left tap length 'in seconds'; no right tap control is described.",
            "Sequencer Scale: notes move 'to the next scale note or above'; the Protein manual says 'nearest scale note'.",
            "Play button text is garbled: 'Press and hold You can choose the target engine (All/Texture/Lines), and Octs steps through octaves on each press'.",
            "Drive: Amount is described as dry/wet while the SHIFT Amount is 'Gain', and Control is the drive amount.",
            "Manual revision is dated October 2026 (Version 1.00).",
            "Wavetable range: the manual says wavetables run 'from Poly Saw to Vibes'; Sonicstate says 'from Resonant to Vibes'.",
            "Audio outputs: the manual's rear panel list says 6.25 mm TRS; Synth Anatomy reports two TS mono jacks, one of which also takes a TRS stereo plug.",
            "Effect 1: the manual counts 14 effects (three variants each of chorus, flanger, phaser, delay plus tremolo and drive); press material counts six types.",
        ]
        D["modelling_gaps"] = [
            {"topic": "Engine-dependent parameters", "detail": "VARIATION, DEPTH, the envelope encoders and Mods items change meaning with the Texture type; each is modelled once with all meanings in its function text."},
            {"topic": "Texture filter", "detail": "Modelled as a separate low-pass module active for wavetable types only (string and FM types have no filter controls)."},
            {"topic": "Effect parameters", "detail": "Effect knobs are modelled as four generic controls (Control, Amount and their SHIFT functions) whose meaning depends on the effect type."},
            {"topic": "Synthesis type", "detail": "architecture.synthesis is 'hybrid_digital' (strings + wavetable + FM + VA); use 'wavetable' or 'other' if the schema enum does not allow it."},
        ]
    order = ["schema_version", "device", "architecture", "modules", "parameters", "ports", "connections", "indicators", "behaviours", "example_patches", "midi", "specifications",
             "omitted_from_source", "not_in_source", "source_inconsistencies", "modelling_gaps"]
    path = f"/mnt/user-data/outputs/{D['device']['id']}_synth.json"
    with open(path, "w", encoding="utf-8") as f:
        json.dump({k: D[k] for k in order}, f, indent=2, ensure_ascii=False)
        f.write("\n")
    print("written", path, len(M), "modules", len(P), "parameters", len(J), "ports", len(C), "connections")


build("protein")
build("crema")
