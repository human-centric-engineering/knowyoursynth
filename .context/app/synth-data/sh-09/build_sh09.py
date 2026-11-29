#!/usr/bin/env python3
"""Assemble the Roland SH-09 device file (schema 0.13.0).

Source: Roland SH-09 Owner's Manual (English, 48 pages, scanned with OCR). manual_ref values are printed page numbers.
Panel drawings and patch charts are images; their settings are not readable from the OCR text.
"""
import json

U10 = {"min": 0, "max": 10, "note": "printed 0-10 slider scale"}
ORDER = ["schema_version", "device", "architecture", "modules", "parameters", "ports", "connections", "indicators", "behaviours", "example_patches", "midi",
         "specifications", "omitted_from_source", "not_in_source", "source_inconsistencies", "modelling_gaps"]
D = {"schema_version": "0.13.0"}
M, P, J, C = [], [], [], []


def mod(id, type, nm, section, desc, inputs, outputs, props=None):
    m = {"id": id, "type": type, "name": nm, "panel_section": section, "description": desc}
    if props:
        m["properties"] = props
    m.update({"inputs": inputs, "outputs": outputs})
    M.append(m)


def par(id, module, label, kind, fn, control, ref, **kw):
    p = {"id": id, "module": module, "label": label, "kind": kind, "manual_ref": ref}
    for k in ("panel_scale", "physical", "range", "values", "default"):
        if k in kw:
            p[k] = kw.pop(k)
    p["memory"] = "none"
    p["access"] = [{"type": "panel", "control": control}]
    p["function"] = fn
    for k in ("confidence", "note"):
        if k in kw:
            p[k] = kw.pop(k)
    assert not kw, kw
    P.append(p)


def slider(id, module, label, fn, ref, **kw):
    kw.setdefault("panel_scale", U10)
    par(id, module, label, "continuous", fn, "slider", ref, **kw)


def switch(id, module, label, fn, ref, values, control="slide_switch", **kw):
    par(id, module, label, "enum", fn, control, ref, values=values, **kw)


def vals(xs):
    return [{"value": x} if isinstance(x, str) else {"value": x[0], "label": x[1], **({"meaning": x[2]} if len(x) > 2 else {})} for x in xs]


def jack(id, label, d, sig, node, fn, connector="1/4 in", **kw):
    j = {"id": id, "label": label, "location": "rear", "direction": d, "signal": sig, "connector": connector, "node": node, "function": fn}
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


# ------------------------------------------------------------ device / architecture
D["device"] = {
    "id": "roland-sh-09", "manufacturer": "Roland Corporation", "model": "SH-09",
    "category": "Analogue monophonic lead synthesiser, 32 keys",
    "based_on": "Single-VCO Roland mono design with sub-oscillator, 24 dB/oct low pass, ADSR and LFO with delay; sold alongside the RS-09 Organ/Strings and SA-09 Saturn.",
    "sources": [{"id": "manual", "title": "Roland SH-09 Owner's Manual (English)", "kind": "user_manual", "file": "Roland_SH-09_Owners_Manual.pdf",
                 "note": "48 pages, scanned with OCR text. Includes control descriptions, operation tutorial, about 40 patch charts, interfacing with RS-09, SA-09, CSQ-100/600, DR-55, CR-78 and MP-600, and specifications. No date printed in the text."},
        {"id": "sos_1995", "title": "Sound On Sound: Roland SH-09 (Retro, March 1995)", "kind": "review", "url": "https://www.soundonsound.com/node/4925794",
         "note": "1980; filter 'relatively tame'; slider bend intervals hit-and-miss; sticky sliders."},
        {"id": "bonedo", "title": "Bonedo: Vintage Synth Roland SH-09", "kind": "review", "url": "https://www.bonedo.de/artikel/vintage-synth-roland-sh-09",
         "note": "1980; fixed keyboard tracking, self-oscillating filter follows keys in semitones; no filter CV input; phones-to-Ext-In feedback trick."},
        {"id": "amsynths", "title": "AMSynths: Synth 09 (SH-09 recreation)", "kind": "other", "url": "https://amsynths.co.uk/home/synthesizers/synth-09/",
         "note": "Released autumn 1978, over 8,000 sold in three years; BA662 4-pole OTA filter with polystyrene caps; JFET op-amp VCO from the SH-2 with uA726 heated pair and 50% square trimmer; BA662 VCA; transistor envelope from the SH-2; trigger derived from keyboard pitch; 1981 brochures claim 25 s decay/release."},
        {"id": "lanterman", "title": "Roland circuit info (synth-diy / analogue-list notes)", "kind": "other", "url": "https://lanterman.ece.gatech.edu/sdiy/wisdom/roland_circuit_info/",
         "note": "SH-09: VCF 4 x BA662 (like System-100M), VCA BA662, discrete envelope, discrete VCO (uA726, 4558, TL082); same VCF/VCA/ENV as SH-2."},
        {"id": "cykong", "title": "Cykong: Roland SH-09 mods", "kind": "other", "url": "https://www.cykong.com/Synths/Roland%20SH-09/RolandSH09-Mods2.htm",
         "note": "Keyboard CV/gate go to the OUT sockets and to the switching contacts of the IN sockets; older SH-series use +15 V V-trig gates; internal +/-15 V rails."},
        {"id": "kenton", "title": "Kenton: Roland SH-09 filter socket kit", "kind": "other", "url": "https://kentonuk.com/?p=605", "note": "Adds a 3.5 mm VCF CV socket (not fitted as standard)."},
        {"id": "musicradar_chronicle", "title": "MusicRadar: Roland synthesizer chronicle", "kind": "news", "url": "https://www.musicradar.com/news/tech/roland-synthesizer-chronicle-89-synths-in-pictures-286448",
         "note": "First synth sold in Japan under 100,000 yen; derived from the SH-1 with cost-cutting."},
        {"id": "science_museum", "title": "Science Museum Group: Roland SH-09 (object 2023-348)", "kind": "other", "url": "https://collection.sciencemuseumgroup.org.uk/objects/co8818564/roland-sh-09-monophonic-analog-synthesizer", "note": "Dated 1980."},
        {"id": "vse", "title": "Vintage Synth Explorer: Roland SH-09", "kind": "other", "url": "https://vintagesynth.com/roland/sh-09", "note": "1980; users include Orbital, Vince Clarke, OMD, 808 State."},
        {"id": "sequencer_de", "title": "Sequencer.de: Roland SH-09", "kind": "other", "url": "https://www.sequencer.de/syns/roland/SH09.html", "note": "Gives 1978 and 36 keys."}],
    "history": [{"version": "SH-09", "date": "autumn 1978 (AMSynths, sequencer.de) or 1980 (SOS, Bonedo, VSE, Science Museum)", "note": "Over 8,000 units sold in three years (AMSynths).", "confidence": "stated"}],
    "launch": {"price_jpy_note": "under 100,000 yen, the first synth below that price in Japan", "confidence": "stated"},
}
D["architecture"] = {
    "synthesis": "subtractive", "signal_path": "analogue", "signal_path_note": "Fully analogue; no memory, no MIDI.",
    "synthesis_note": "One VCO (noise, saw, square or pulse with manual, LFO or envelope PWM) plus a sub-oscillator (square -1 or -2 octaves, or pulse -2 octaves) and external audio into a 24 dB/oct low pass with envelope (positive, inverted) or envelope follower, LFO and bender modulation, then a VCA held open, gated or enveloped.",
    "voices": 1, "polyphony_mode": "monophonic", "note_priority": "low",
    "patch_memory": False, "patch_memory_note": "No memory; the manual provides patch charts.",
    "semi_modular": False, "semi_modular_note": "Rear CV and gate inputs and outputs (1 V/oct), external audio input with envelope follower.",
    "panel_counts": {"sliders": 19, "knobs": 2, "rotary_switches": 2, "switches": 6, "buttons": 1, "leds": 2, "levers": 1, "keys": 32, "rear_jacks": 7},
    "panel_counts_note": "Sliders: LFO rate and delay; VCO mod and pulse width; mixer VCO, sub, ext; VCF cutoff, resonance, env, mod; A, D, S, R; portamento; bender VCO and VCF (19). "
                         "Knobs: tune, volume. Rotary: VCO range, waveform. Switches: LFO mode, PWM mode, sub-osc, VCF env mode, VCA mode, env trigger mode. Power push switch; LEDs: LFO rate, power. "
                         "Counts from the control descriptions; panel drawing is an image and was not checked.",
    "summary": "Keyboard (or CV/gate in) > portamento > VCO (range, tune, LFO mod, bender) + sub-osc + ext audio > mixer > 24 dB low pass (cutoff, resonance, env/inverted env/env follower, LFO, keyboard CV, bender) > VCA (hold, ADSR or gate) > volume > output and phones.",
}

# ------------------------------------------------------------ modules
mod("kbd", "manual_controller", "Keyboard", "keyboard", "32-key keyboard, low-note priority. Produces KCV (1 V/oct), gate and trigger; triggers follow low-note logic in legato playing.", [], ["kbd.cv", "kbd.gate", "kbd.trigger"])
mod("extin", "external_input", "CV/Gate inputs", "rear", "External 1 V/oct CV and gate (on at +7.5 V or more), e.g. from a CSQ sequencer or RS-09/SA-09.", ["extin.cv", "extin.gate"], ["extin.cv_out", "extin.gate_out"])
mod("extaudio", "external_input", "External audio input", "rear", "EXT AUDIO IN, feeding the mixer and the envelope follower.", ["extaudio.in"], ["extaudio.out"])
mod("porta", "slew_limiter", "Portamento", "controller", "Glide time 0 to about 5 s on the keyboard CV.", ["porta.in"], ["porta.out"], {"range_s": [0, 5]})
mod("bender", "manual_controller", "Bender", "controller", "Centre-sprung lever; VCO and VCF sensitivity sliders set the bend at full travel, either way.", [], ["bender.out"])
mod("lfo", "lfo", "Modulator", "modulator", "LFO 0.2-25 Hz with sine (with optional delay), square and random S/H (samples noise) for VCO and VCF modulation; a separate undelayed sine feeds PWM; the LFO also retriggers the envelope in LFO mode.",
    ["lfo.gate", "lfo.sh_in"], ["lfo.mod", "lfo.sine_pwm", "lfo.clock"], {"waveforms": ["sine", "square", "sample & hold"], "range_hz": [0.2, 25], "delay_s": [0, 1.5]})
mod("noise", "noise", "Noise", "vco", "Noise source for the VCO's noise position and the S/H.", [], ["noise.out"])
mod("vco", "oscillator", "VCO", "vco", "VCO, 32'-2' range, tune +/-65 cents; waves noise, sawtooth, square, pulse-width mod (manual, LFO or envelope). Keyboard CV fixed.",
    ["vco.pitch", "vco.pw", "vco.noise_in"], ["vco.out"], {"waveforms": ["noise", "sawtooth", "square", "pulse"], "footages": ["32'", "16'", "8'", "4'", "2'"]})
mod("sub", "oscillator", "Sub-oscillator", "sub_osc", "Part of the VCO: square 1 or 2 octaves down, or pulse 2 octaves down; follows all VCO pitch modulation.", ["sub.in"], ["sub.out"],
    {"waveforms": ["square", "pulse"], "interval": "-1 or -2 octaves"})
mod("mixer", "mixer", "Audio Mixer", "mixer", "Mixes VCO, sub-oscillator and external input.", ["mixer.vco", "mixer.sub", "mixer.ext"], ["mixer.out"])
mod("envfol", "envelope", "Envelope follower", "vcf", "Converts the level of the EXT AUDIO IN signal to a positive control voltage for the VCF.", ["envfol.in"], ["envfol.out"], {"stages": "follower"})
mod("vcf", "filter", "VCF", "vcf", "24 dB/oct low pass, 10 Hz-20 kHz, resonance to self-oscillation (sine). Keyboard CV fixed; envelope (positive or inverted) or envelope follower; LFO and bender.",
    ["vcf.in", "vcf.cutoff_cv"], ["vcf.out"], {"mode": "lowpass", "slope_db_oct": 24, "range_hz": [10, 20000], "self_oscillation": True})
mod("env", "envelope", "Envelope Generator", "env", "ADSR (A 1 ms-2.5 s, D 2 ms-10 s, S 0-100%, R 2 ms-10 s), triggered by gate+trigger, gate only, or LFO cycles while a key is held.",
    ["env.gate", "env.trigger"], ["env.out"], {"stages": "ADSR"})
mod("vca", "vca", "VCA", "vca", "Held open, enveloped or gated. No gain above unity.", ["vca.in", "vca.cv"], ["vca.out"])
mod("out", "output", "Output", "rear", "Volume knob to the 1/4 in output and stereo phones jack.", ["out.in"], [])
D["modules"] = M

# ------------------------------------------------------------ parameters
switch("lfo.mode", "lfo", "Mode (Modulator)", "Waveform for VCO and VCF modulation.", 6, vals([("sine", "sine"), ("square", "square"), ("sh", "Random (S/H)")]))
slider("lfo.rate", "lfo", "Rate", "LFO speed for all modulator outputs; LED flashes at the rate.", 6, physical={"min": 0.2, "max": 25, "unit": "Hz"})
slider("lfo.delay", "lfo", "Delay Time", "Delays the sine to VCO and VCF after a key is pressed (follows trigger logic); no effect on square or S/H.", 6, physical={"min": 0, "max": 1.5, "unit": "s"})
par("vco.tune", "vco", "Tune", "continuous", "Overall pitch, +/-65 cents.", "knob", 6, panel_scale={"min": -65, "max": 65, "note": "cents (scale not read)"}, physical={"min": -65, "max": 65, "unit": "cents"})
switch("vco.range", "vco", "Range", "Octave range.", 6, vals([("32", "32'"), ("16", "16'"), ("8", "8'"), ("4", "4'"), ("2", "2'")]), control="rotary_switch")
slider("vco.mod", "vco", "MOD (VCO)", "LFO depth to VCO pitch.", 6)
switch("vco.wave", "vco", "Waveform", "VCO output wave.", 7, vals([("noise", "noise"), ("saw", "sawtooth"), ("square", "square"), ("pwm", "Pulse Width Mod.", "pulse wave, width by the PWM section")]), control="rotary_switch")
switch("vco.pwm_mode", "vco", "PWM Mode", "Source for pulse width in the Pulse Width Mod. position.", 7, vals([("manual", "Manual"), ("lfo", "LFO", "undelayed sine"), ("env", "ENV")]),
       note="Specification lists the order Env / Manual / LFO.")
slider("vco.pw", "vco", "Pulse Width", "Manual: square (0) to narrow pulse (10). LFO/ENV: modulation depth away from square.", 7, physical={"min": 50, "max": 0, "unit": "% duty", "note": "spec 'Min-50%'; narrow limit not stated"})
switch("sub.mode", "sub", "Sub Osc", "Sub-oscillator tone.", 7, vals([("sq1", "square -1 oct"), ("sq2", "square -2 oct"), ("pulse2", "pulse -2 oct")]))
slider("mixer.vco", "mixer", "VCO (mixer)", "VCO level.", 7)
slider("mixer.sub", "mixer", "SUB OSC (mixer)", "Sub-oscillator level.", 7)
slider("mixer.ext", "mixer", "EXT (mixer)", "External audio level.", 7)
slider("vcf.cutoff", "vcf", "Cutoff Frequency", "Cutoff; fully up passes the sound unchanged, fully down filters to silence. Starting point for all VCF modulation.", 7, physical={"min": 10, "max": 20000, "unit": "Hz"})
slider("vcf.res", "vcf", "Resonance", "Emphasis at the cutoff; self-oscillates near the top as a sine oscillator.", 7)
switch("vcf.env_mode", "vcf", "Envelope Mode (VCF)", "Modulation source for the ENV slider.", 7,
       vals([("env_pos", "ENV positive"), ("env_inv", "ENV inverted"), ("env_fol", "ENV FOL'R", "envelope follower on EXT AUDIO IN")]))
slider("vcf.env", "vcf", "ENV (VCF)", "Depth of the selected envelope (or follower) to cutoff.", 8)
slider("vcf.mod", "vcf", "MOD (VCF)", "LFO depth to cutoff.", 8)
switch("vca.mode", "vca", "VCA Mode", "VCA control.", 8, vals([("hold", "HOLD", "open"), ("env", "ENV"), ("gate", "GATE", "keyboard gate on/off")]))
switch("env.mode", "env", "Envelope Mode (trigger)", "What starts the envelope.", 8, vals([("gate_trig", "Gate and Trigger", "retriggers on each new low-priority note"), ("gate", "Gate", "only a new gate"), ("lfo", "LFO", "each LFO cycle while a key is held")]))
for st, fn, ph in (("attack", "Rise time to maximum.", {"min": 0.001, "max": 2.5, "unit": "s"}), ("decay", "Fall time to sustain.", {"min": 0.002, "max": 10, "unit": "s"}),
                   ("sustain", "Held level.", {"min": 0, "max": 100, "unit": "%"}), ("release", "Fall time after key release.", {"min": 0.002, "max": 10, "unit": "s"})):
    slider(f"env.{st}", "env", st[0].upper(), fn, 8, physical=ph)
slider("porta.time", "porta", "Portamento", "Glide time between notes.", 9, physical={"min": 0, "max": 5, "unit": "s"})
par("bender.lever", "bender", "Bender", "continuous", "Centre-sprung pitch/tone bend lever.", "lever", 9, panel_scale={"min": -1, "max": 1, "note": "- / centre / +"})
slider("bender.vco", "bender", "VCO (bender sensitivity)", "Pitch bend at full lever travel.", 9)
slider("bender.vcf", "bender", "VCF (bender sensitivity)", "Cutoff bend at full lever travel.", 9)
par("out.volume", "out", "Volume", "continuous", "Level at the output and phones jacks.", "knob", 9, panel_scale=U10)
par("sys.power", "out", "Power", "boolean", "Push on/push off power switch with LED.", "push_button", 9)
D["parameters"] = P

# ------------------------------------------------------------ ports
jack("jack.ext_audio", "EXT AUDIO IN", "in", "audio", "extaudio.in", "External signal into the mixer and envelope follower.")
jack("jack.cv_in", "CV INPUT", "in", "cv", "extin.cv", "External control voltage, 1 V/oct (e.g. CSQ-100/600).", note="Switched socket: the keyboard CV is normalled to it, so a plug replaces the keyboard CV (Cykong).")
jack("jack.gate_in", "GATE INPUT", "in", "gate", "extin.gate", "External gate (V-trig), on at +7.5 V or more (e.g. RS-09, SA-09). Switched socket: a plug replaces the keyboard gate.")
jack("jack.cv_out", "CV OUTPUT", "out", "cv", "kbd.cv", "Keyboard CV out, 1 V/oct.")
jack("jack.gate_out", "GATE OUTPUT", "out", "gate", "kbd.gate", "Keyboard gate out (V-trig): off 0 V, on +14 V (about +15 V per service notes).")
jack("jack.phones", "PHONES", "out", "audio", "out.in", "Stereo headphones (8 ohm per the spec).", connector="1/4 in TRS")
jack("jack.output", "OUTPUT", "out", "audio", "out.in", "Main mono output.")
J.append({"id": "power", "label": "AC power", "location": "rear", "direction": "in", "signal": "power", "connector": "fixed mains cable (assumed)", "node": None, "function": "Mains power, 8 W."})
D["ports"] = J

# ------------------------------------------------------------ connections
con("kbd.cv", "porta.in", "cv", broken_by="jack.cv_in", amount="porta.time", note="keyboard CV, normalled through the CV INPUT socket")
con("extin.cv_out", "porta.in", "cv", amount="porta.time", note="external CV in replaces the keyboard CV")
con("porta.out", "vco.pitch", "cv", note="keyboard CV permanently wired")
con("porta.out", "vcf.cutoff_cv", "cv", note="keyboard CV permanently wired to the VCF; fixed amount, about full (1:1) since the self-oscillating filter plays in semitones", confidence="inferred")
con("lfo.mod", "vco.pitch", "cv", amount="vco.mod")
con("bender.out", "vco.pitch", "cv", amount="bender.vco")
con("bender.out", "vcf.cutoff_cv", "cv", amount="bender.vcf")
con("vco.out", "sub.in", "audio", note="sub-oscillator is part of the VCO")
con("noise.out", "vco.noise_in", "audio", eq("vco.wave", "noise"), note="noise position of the waveform switch")
con("noise.out", "lfo.sh_in", "audio", eq("lfo.mode", "sh"), note="S/H samples noise at the LFO rate")
con("lfo.sine_pwm", "vco.pw", "cv", {"all": [eq("vco.wave", "pwm"), eq("vco.pwm_mode", "lfo")]}, amount="vco.pw")
con("env.out", "vco.pw", "cv", {"all": [eq("vco.wave", "pwm"), eq("vco.pwm_mode", "env")]}, amount="vco.pw")
con("vco.out", "mixer.vco", "audio", amount="mixer.vco")
con("sub.out", "mixer.sub", "audio", amount="mixer.sub")
con("extaudio.out", "mixer.ext", "audio", amount="mixer.ext")
con("extaudio.out", "envfol.in", "audio")
con("mixer.out", "vcf.in", "audio")
con("env.out", "vcf.cutoff_cv", "cv", {"any": [eq("vcf.env_mode", "env_pos"), eq("vcf.env_mode", "env_inv")]}, amount="vcf.env", note="inverted when env_inv")
con("envfol.out", "vcf.cutoff_cv", "cv", eq("vcf.env_mode", "env_fol"), amount="vcf.env")
con("lfo.mod", "vcf.cutoff_cv", "cv", amount="vcf.mod")
con("vcf.out", "vca.in", "audio")
con("env.out", "vca.cv", "cv", eq("vca.mode", "env"))
con("kbd.gate", "vca.cv", "gate", eq("vca.mode", "gate"), broken_by="jack.gate_in")
con("kbd.gate", "env.gate", "gate", {"any": [eq("env.mode", "gate_trig"), eq("env.mode", "gate")]}, broken_by="jack.gate_in")
con("kbd.trigger", "env.trigger", "trigger", eq("env.mode", "gate_trig"))
con("lfo.clock", "env.trigger", "trigger", eq("env.mode", "lfo"), note="new envelope each LFO cycle while the keyboard gate is on")
con("kbd.gate", "lfo.gate", "gate", broken_by="jack.gate_in", note="starts the sine delay")
con("vca.out", "out.in", "audio", amount="out.volume")
for dst, w in (("env.gate", {"any": [eq("env.mode", "gate_trig"), eq("env.mode", "gate")]}), ("vca.cv", eq("vca.mode", "gate")), ("lfo.gate", None)):
    con("extin.gate_out", dst, "gate", w, note="external gate replaces the keyboard gate")
D["connections"] = C

D["indicators"] = [
    {"id": "lfo_led", "module": "lfo", "label": "Rate LED", "kind": "led", "function": "Flashes at the LFO rate."},
    {"id": "power_led", "module": "out", "label": "Power LED", "kind": "led", "function": "Power on."},
]
D["behaviours"] = [
    {"id": "b01", "name": "Low-note priority", "applies_to": ["kbd"], "rule": "With several keys held the lowest sounds. In legato playing a new lower key changes pitch and retriggers; a new higher key waits until lower keys are released."},
    {"id": "b02", "name": "Trigger modes", "applies_to": ["env"], "rule": "Gate and Trigger gives a new attack on each new note (within low-note logic); Gate gives one envelope per legato phrase; LFO retriggers each LFO cycle while a key is held."},
    {"id": "b03", "name": "Delayed vibrato", "applies_to": ["lfo"], "rule": "Delay affects only the sine to VCO/VCF and follows trigger logic; square, S/H and the PWM sine are never delayed."},
    {"id": "b04", "name": "Linked LFO", "applies_to": ["lfo"], "rule": "VCO, VCF, PWM and envelope retriggering all come from the same LFO, so they stay in time with each other."},
    {"id": "b05", "name": "PWM depth vs pitch", "applies_to": ["vco"], "rule": "LFO PWM has noticeably more effect on low notes than high ones."},
    {"id": "b06", "name": "Filter as oscillator", "applies_to": ["vcf"], "rule": "Resonance near the top makes the VCF a sine oscillator controlled by all VCF modulation."},
    {"id": "b07", "name": "Processing external audio", "applies_to": ["mixer", "envfol", "vcf"], "rule": "Without a gate, set VCA to HOLD and use the envelope follower, LFO or S/H on the filter; with a gate source (RS-09, SA-09) the envelope and delayed LFO work normally."},
    {"id": "b08", "name": "Click at zero", "applies_to": ["env"], "rule": "With all four envelope sliders at 0 a key gives only a click."},
    {"id": "b10", "name": "Feedback trick", "applies_to": ["mixer"], "rule": "Patching PHONES back into EXT AUDIO IN and raising the EXT slider gives a dirtier, more aggressive sound (user reports)."},
    {"id": "b11", "name": "Inputs replace the keyboard", "applies_to": ["extin", "kbd"], "rule": "A plug in CV INPUT or GATE INPUT disconnects the keyboard CV or gate; CV/GATE OUTPUT still carry the keyboard."},
    {"id": "b09", "name": "Sustain extremes", "applies_to": ["env"], "rule": "Sustain 10 cancels decay; sustain 0 cancels sustain."},
]
D["example_patches"] = [
    {"id": p[0], "name": p[1], "source": f"manual p{p[2]}", "settings": p[3], "description": p[4], "confidence": "stated" if p[3] else "inferred"}
    for p in (
        ("lead_motion", "Lead Line in Motion", 22, {"env.mode": "gate"}, "Narrowing pulse on long notes, delayed vibrato, instant gate attack and release; optional sub 2 octaves down."),
        ("chick_corea", "'Chick Korea' Lead Line", 23, {"env.mode": "gate_trig"}, "Gate and trigger so fast notes speak; deeper delayed vibrato; heavy use of the bender."),
        ("flexible_bass", "Flexible Bass", 25, {"env.mode": "gate_trig", "vco.wave": "pwm"}, "Identical decay and release; options: PWM manual for country, triangle-like wave for walking bass."),
        ("shuffle_bass", "Shuffle Bass", 25, {"env.mode": "gate"}, "Gate mode: legato gives new pitch without new attack; release shorter than decay; sub-osc adds thickness."),
        ("tonewheel", "Tonewheel Organ", 27, {}, "VCF envelope adds key click; mixer and sub change the drawbar sound; optional vibrato."),
        ("flute", "Upper and Lower Register Flute", 27, {}, "Detached playing; switch to 8' for the lower register."),
        ("synth_drum", "Synth Drum", 31, {}, "Percussive envelope effect; settings in the chart only."),
        ("random_pitches", "Driving Random Pitches", 32, {"lfo.mode": "sh"}, "Sample and hold on VCO pitch."),
        ("env_follower", "Electric piano through the envelope follower", 34, {"vcf.env_mode": "env_fol", "vca.mode": "hold"}, "MP-600 into EXT AUDIO IN; its dynamics sweep the filter."),
    )
]
D["midi"] = {"receives": [], "transmits": [], "thru": False, "usb": None, "cc_map": {}, "cc_map_note": "No MIDI (pre-MIDI instrument); CV/gate only."}
D["specifications"] = {
    "keys": "32 (stated as 2-1/2 octaves)", "voices": 1, "vco": "32'-2'; tune +/-65 cents; noise, saw, square, pulse; PWM min-50% (manual/LFO/env)",
    "sub_osc": "square -1 oct, square -2 oct, pulse -2 oct", "mixer": "VCO, sub osc, ext signal", "vcf": "24 dB/oct low pass, 10 Hz-20 kHz, resonance to self-oscillation; env +/-, env follower, LFO",
    "vca": "hold, envelope, keyboard gate", "envelope": "A 1 ms-2.5 s, D 2 ms-10 s, S 0-100%, R 2 ms-10 s; gate-trig / gate / LFO",
    "lfo": "sine (with delay), square, random S/H; 0.2-25 Hz; delay 0-1.5 s", "portamento": "0-5 s", "bender": "lever with VCO and VCF sensitivity",
    "jacks": "output, phones (stereo), CV in (1 V/oct), gate in (on at +7.5 V or more), CV out, gate out (0 V off, +14 V on), ext signal in",
    "power": "8 W; internal +/-15 V rails", "circuit": "discrete JFET op-amp VCO (uA726 heated pair, 4558, TL082; 50% square trimmer); 4-pole OTA low pass from 4 x BA662 (as SH-2, System-100M); BA662 VCA; discrete transistor envelope from the SH-2", "dimensions_mm": {"width": 605, "depth": 305, "height": 100}, "weight_kg": 6.1,
    "accessories": "2.5 m connection cord (1/4 in to RCA with 1/4 in adaptor)", "options": "CB-100 case, KS-1 stand, RH-10 headphones, RS-09, RV-100 reverb, RE-150 echo",
}
D["omitted_from_source"] = ["amplification advice", "range chart (concert pitch figure)", "blank patch sheets", "interfacing patch charts for RS-09/SA-09/CSQ (settings in images)"]
D["not_in_source"] = ["exact release date and launch price outside Japan (not found online)", "panel slider settings of the patch charts (images)",
                      "VCF keyboard tracking ratio (fixed; full tracking inferred from reports of chromatic self-oscillation)", "CV output voltage range (not found)", "pulse width narrow limit (not found)",
                      "whether the trigger is derived for an external gate in Gate+Trig mode", "power voltage variants", "output level and impedance"]
D["source_inconsistencies"] = [
    "Release year: AMSynths and sequencer.de give 1978 (autumn); SOS, Bonedo, Vintage Synth Explorer and the Science Museum give 1980.",
    "Envelope times: manual gives decay and release up to 10 s; 1981 brochures claim 25 s (AMSynths).",
    "Gate voltage: manual specification gives +14 V gate out; service notes describe the SH series as +15 V V-trig.",
    "Keyboard: sequencer.de says 36 keys and no CV/gate; the manual and other sources say 32 keys with CV/gate.",
    "Synthpedia's SH-09 entry lists two oscillators, a 37-note keyboard, chorus, spring reverb, an arpeggiator and sequencer; none of these exist on the SH-09 (entry is unreliable and not used).",
    "Keyboard: specification says 32 keys and '2-1/2 octaves'; 32 keys cover 2 octaves and a fifth (C to G) if starting on C.",
    "Gate levels: gate input turns on at +7.5 V or more, gate output is +14 V; the introduction only says 'positive voltage gate'.",
    "Specification VCO list begins with 'AUTO BEND, Modulation depth', but no auto bend control is described anywhere.",
    "PWM mode order: control text says Manual, LFO and ENV; specification says Env/Manual/LFO.",
    "VCA GATE mode text: 'fully '0' when a key is pressed, fully 'off' the next instant' (OCR or typo for 'fully on').",
    "Keyboard Gate text: 'jumping instantly to a steady voltage zero again' (garbled; should describe the gate rising and falling).",
    "Introduction says the Modulator offers sine with or without delay, square, S/H and a separate sine for PWM; Modulator section says the LFO also drives envelope retriggering.",
    "Phones: introduction says a 1/4 in stereo phone jack; specification says 'Phones Jack (8 ft Stereo)', likely 8 ohm.",
    "Typos: 'Randum', 'Pulthwidth', 'keybaord', 'Osciilator', 'thicknening', 'control organs'.",
    "Flexible Bass option 3 says switch to a wave symbol read as triangle; the VCO has no triangle (likely sawtooth).",
]
D["modelling_gaps"] = [
    {"topic": "OCR source", "detail": "Manual is a scan; panel drawings, patch charts and some symbols are unreadable, so patch settings are mostly descriptive."},
    {"topic": "Noise routing", "detail": "Noise is shown as a source switched onto vco.out for the noise position; on the hardware it is a waveform selector position."},
    {"topic": "Envelope inversion", "detail": "Inverted envelope modelled on the same connection with a note, not a separate inverter."},
    {"topic": "External CV/gate", "detail": "Keyboard CV and gate are normalled through the input sockets (per service notes), so a plug replaces them. Trigger for Gate+Trig mode with an external gate is not described."},
    {"topic": "Filter CV", "detail": "No VCF CV input as standard; the Kenton kit adds one (not modelled)."},
    {"topic": "S/H", "detail": "S/H shown as noise into the modulator's sample input, switched by the mode."},
]

with open("/mnt/user-data/outputs/roland-sh-09_synth.json", "w", encoding="utf-8") as fh:
    json.dump({k: D[k] for k in ORDER}, fh, indent=2, ensure_ascii=False)
    fh.write("\n")
print("written", len(M), "modules", len(P), "parameters", len(J), "ports", len(C), "connections")
