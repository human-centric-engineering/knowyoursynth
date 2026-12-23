#!/usr/bin/env python3
"""Assemble the Moog Sub Phatty device file (schema 0.13.0).

Source: Moog Sub Phatty User's Manual (©2013, 44 pages). manual_ref values are printed page numbers.
CC chart (pp39-41) and LFO clock-divider table (p38) read from the page images.
"""
import json

U10 = {"min": 0, "max": 10, "note": "printed 0-10 scale (assumed)"}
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


def par(id, module, label, kind, fn, access, ref, memory="patch", cc=None, ccnote=None, **kw):
    p = {"id": id, "module": module, "label": label, "kind": kind, "manual_ref": ref}
    for k in ("panel_scale", "physical", "range", "values", "default"):
        if k in kw:
            p[k] = kw.pop(k)
    p["memory"] = memory
    acc = list(access)
    if cc is not None:
        msb, lsb = (cc, None) if isinstance(cc, int) else cc
        acc.append({"type": "midi", "message": f"CC {msb}" + (f" (14-bit LSB CC {lsb}, 0-16383)" if lsb else "") + (f"; {ccnote}" if ccnote else "")})
        CC[str(msb)] = id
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


def shift_knob(id, module, label, kind, fn, knob_name, ref, cc=None, **kw):
    par(id, module, label, kind, fn, [{"type": "menu", "note": f"Shift mode (hold BANK 4, press ACTIVATE PANEL), then turn {knob_name}"}], ref, cc=cc, **kw)


def hidden(id, module, label, kind, fn, code, keys, ref, memory="patch", cc=None, **kw):
    par(id, module, label, kind, fn, [{"type": "menu", "note": f"Shift mode, press {code}, then key: {keys}"}], ref, memory=memory, cc=cc, **kw)


def vals(xs):
    return [{"value": x} if isinstance(x, str) else {"value": x[0], "label": x[1], **({"meaning": x[2]} if len(x) > 2 else {})} for x in xs]


def jack(id, label, loc, d, sig, node, fn, connector="1/4 in TS", **kw):
    j = {"id": id, "label": label, "location": loc, "direction": d, "signal": sig, "connector": connector, "node": node, "function": fn}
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


# ------------------------------------------------------------ device / architecture
D["device"] = {
    "id": "moog-sub-phatty", "manufacturer": "Moog Music Inc. (Asheville, North Carolina)", "model": "Sub Phatty",
    "category": "Programmable analogue monophonic keyboard synthesiser (25 keys)",
    "based_on": "Little Phatty / Voyager family: two continuously variable VCOs, square sub-oscillator, Moog ladder filter, MultiDrive.",
    "sources": [{"id": "manual", "title": "Moog Sub Phatty User's Manual", "kind": "user_manual", "file": "Sub_Phatty_Manual.pdf",
                 "note": "©2013. 44 pages; CC chart on pp39-41 and LFO clock-divider table on p38 read from page images. Firmware version not stated."},
                {"id": "fw20_notes", "title": "Moog Sub Phatty Firmware 2.0 change list (via Softpedia)", "kind": "other", "url": "https://drivers.softpedia.com/get/FIRMWARE/Others/MOOG-Sub-Phatty-Synthesizer-Firmware-20.shtml",
                 "note": "MIDI scale tuning (31 presets), CC dump, CC 89 octave, CC 117/118 fast decay, CC 95 activate panel, CC 64/68 pedals, panic, audio-taper mixer, Panel mode own hidden settings, KB root note 60, velocity-to-time full range."},
                {"id": "fw121_thread", "title": "Moog forum: Sub Phatty post-release firmware v1.2.1 (March 2013)", "kind": "other", "url": "https://forum.moogmusic.com/t/sub-phatty-post-release-firmware-v1-2-1/12868",
                 "note": "Default knob mode changed from snap to relative; pedals; panic; CC 95 first assigned to decay speed."},
                {"id": "fw2111_thread", "title": "Moog beta forum: Sub Phatty firmware 2.1.11 release candidate (29 July 2016)", "kind": "other", "url": "https://forum.moogmusic.com/t/sph-sub-phatty-release-candidate-firmware-2-1-11-available/18161",
                 "note": "Polychain and delayed transpose (editor-set); USB stack for the Moog driver."},
                {"id": "fw2115_thread", "title": "Moog beta forum: Editor 2.0.0rc2 and firmware 2.1.15 (February 2018)", "kind": "other", "url": "https://forum.moogmusic.com/t/sphe-editor-2-0-0rc2-and-firmware-2-1-15-are-available/19678",
                 "note": "Fixes LFO in the top octave; 2.1.13 relabelled Master Volume as Preset Level in the editor."},
                {"id": "sysex_thread", "title": "Moog forum: Sub Phatty SysEx documentation", "kind": "other", "url": "https://forum.moogmusic.com/t/sub-phatty-sysex-documentation/14881",
                 "note": "No sysex spec published; send CC 99=0 then CC 6=127 to dump all parameters as CCs (from v1.3.3)."},
                {"id": "pc_thread", "title": "Moog forum: Sub Phatty program change", "kind": "other", "url": "https://forum.moogmusic.com/viewtopic.php?p=157399",
                 "note": "Program change selects presets; bank/number mapping unconfirmed."},
                {"id": "doc_thread", "title": "Moog forum: Feedback/questions on Sub Phatty documentation and MIDI CC (2014, 2019)", "kind": "other", "url": "https://forum.moogmusic.com/t/feedback-questions-on-sub-phatty-documentation-and-midi-cc/14750",
                 "note": "Separate SUB_PHATTY_MIDI_CC_2.0 chart exists; fast decay CCs 0-63 off, 64-127 on; user tests: CC 65 works, CC 7, 68 and 88 do nothing; 2.0 chart may list CC 117 twice."},
                {"id": "midi_guide", "title": "midi.guide: Moog Sub Phatty MIDI CCs", "kind": "other", "url": "https://midi.guide/d/moog/sub-phatty/", "note": "Mirrors the 2013 chart (70 CCs); nothing new."},
                {"id": "slim_chart", "title": "Moog Slim Phatty MIDI chart", "kind": "other", "url": "https://medias.audiofanzine.com/files/moog-music-slimphatty-midi-chart-478391.pdf",
                 "note": "Sister model: CC 88 Release On/Off (0=on, 64=off)."},
                {"id": "sos_review", "title": "Sound On Sound: Moog Sub Phatty review (June 2013)", "kind": "review", "url": "https://www.soundonsound.com/reviews/moog-sub-phatty",
                 "note": "GBP 859 / USD 999; decay and release measured about 40 s; cutoff a little over 20 kHz; KB tracking to 200%; master volume in series with headphones; no aftertouch."},
                {"id": "musicradar_review", "title": "MusicRadar: Moog Sub Phatty review (9 July 2013)", "kind": "review", "url": "https://www.musicradar.com/reviews/tech/moog-sub-phatty-579843", "note": "GBP 849 / EUR 1099 / USD 1099; 7.2 kg."},
                {"id": "synthtopia_namm", "title": "Synthtopia: Moog Sub Phatty pricing and specs (21 January 2013)", "kind": "news", "url": "https://www.synthtopia.com/content/2013/01/21/moog-sub-phatty-pricing-specs/",
                 "note": "Announced NAMM 2013; street USD 999, MSRP USD 1099; shipping March 2013."}],
    "firmware": "2.1.x (2.1.15 latest beta seen, 2018); modelled with the 2.0 additions, each marked in its note",
    "history": [{"version": "Sub Phatty", "date": "announced 21 January 2013 (NAMM), shipping March 2013", "note": "Manual ©2013.", "confidence": "stated"},
                {"version": "firmware 1.2.1", "date": "March 2013", "note": "Post-release fixes; relative knob mode default; pedals; panic.", "confidence": "stated"},
                {"version": "firmware 2.0", "date": "not stated (about 2014)", "note": "MIDI tuning, fast decay CCs, CC 95 panel, CC dump, audio-taper mixer.", "confidence": "stated"},
                {"version": "firmware 2.1.11-2.1.15", "date": "July 2016 to February 2018 (beta)", "note": "Polychain, delayed transpose, LFO fixes.", "confidence": "stated"}],
    "launch": {"price_usd": 999, "msrp_usd": 1099, "price_gbp": 859, "confidence": "stated", "note": "MusicRadar gives GBP 849 / EUR 1099 / USD 1099."},
}
D["architecture"] = {
    "synthesis": "subtractive", "signal_path": "analogue", "signal_path_note": "100% analogue audio path; digital control, patch memory and LFO/envelope settings (hidden parameters).",
    "synthesis_note": "Two continuously variable VCOs (triangle > saw > square > narrow pulse), square sub-oscillator one octave below OSC 1, pink noise and external input into a mixer that overdrives the filter above 6; Moog ladder low pass (1-4 poles), MultiDrive (OTA and FET stages) and VCA. Two DAHDSR-capable envelopes, one LFO (or filter envelope) as the mod source for pitch, filter and waveform.",
    "voices": 1, "polyphony_mode": "monophonic", "note_priority": "last (default), low or high",
    "patch_memory": True, "patch_memory_note": "16 presets (4 banks x 4), all user-rewritable; Panel mode plays the knobs as set. Shift-mode parameters are saved with presets.",
    "semi_modular": False, "semi_modular_note": "No patch bay; rear CV inputs for pitch, filter and volume, and a gate input.",
    "panel_counts": {"knobs": 27, "rotary_switches": 3, "buttons": 13, "leds": 2, "keys": 25, "wheels": 2, "rear_jacks": 8, "front_jacks": 1},
    "panel_counts_note": "Knobs: fine tune, glide rate, OSC 1/2 wave, OSC 2 frequency, 4 mixer, cutoff, resonance, MultiDrive, EG amount, KB amount, 8 envelope, LFO rate, pitch/filter/wave amount, master and headphone volume (27). "
                         "Rotary switches: OSC 1 and 2 octave (16'-2'), mod SOURCE (6 positions). Buttons: 4 bank, 4 patch, Activate Panel, 2 octave, Hard Sync OSC 2, Pitch Amt OSC 2 Only (13). "
                         "LEDs: MIDI indicator and octave LEDs counted as 2 kinds; buttons are lit. Rear: audio out, ext in, pitch CV, filter CV, vol CV, KB gate, MIDI in, MIDI out (8) plus USB and IEC power; front: headphones.",
    "summary": "Keys/MIDI/pitch CV > glide > OSC 1 (+sub) and OSC 2 (sync, freq, beat) + noise + ext in > mixer > ladder filter (cutoff, resonance, EG amount, KB amount, filter CV, mod) > MultiDrive > VCA (amp EG, vol CV) > out and headphones. LFO or filter EG to pitch, filter and wave via the mod wheel.",
}

# ------------------------------------------------------------ modules
mod("keys", "manual_controller", "Keyboard and wheels", "keyboard", "25-note semi-weighted, velocity-sensitive keyboard; pitch wheel (spring-loaded) and mod wheel. Octave buttons shift +/-2 octaves.",
    [], ["keys.note", "keys.gate", "keys.velocity", "keys.bend", "keys.modwheel"])
mod("midi", "midi_to_cv", "MIDI/USB input", "rear", "DIN MIDI in/out and USB MIDI (no USB audio). Every knob and button sends and receives CCs (many 14-bit).", ["midi.din_in", "midi.usb_in"],
    ["midi.note", "midi.gate", "midi.velocity", "midi.bend", "midi.modwheel", "midi.clock", "midi.out"])
mod("pitch", "pitch_control", "Global pitch", "global", "Note priority, glide (rate, type, legato, gated), fine tune (+/-1 semitone), octave (+/-2), keyboard transpose (+/-12), pitch bend (up/down 0-24 semitones each). Pitch CV input adds.",
    ["pitch.note_in", "pitch.bend", "pitch.cv"], ["pitch.out"])
mod("osc1", "oscillator", "Oscillator 1", "oscillators", "VCO with octave 16'-2' and continuously variable wave (triangle > saw > square > narrow pulse). Drives the sub-oscillator and is the sync master.",
    ["osc1.pitch", "osc1.wave_mod"], ["osc1.out"], {"waveforms": ["triangle", "sawtooth", "square", "narrow pulse"], "continuously_variable": True, "footages": ["16'", "8'", "4'", "2'"]})
mod("osc2", "oscillator", "Oscillator 2", "oscillators", "As OSC 1, plus FREQUENCY (+/-7 semitones), beat frequency (+/-3.5 Hz, Shift) and hard sync to OSC 1.",
    ["osc2.pitch", "osc2.wave_mod", "osc2.sync"], ["osc2.out"], {"waveforms": ["triangle", "sawtooth", "square", "narrow pulse"], "continuously_variable": True, "footages": ["16'", "8'", "4'", "2'"]})
mod("sub", "oscillator", "Sub oscillator", "mixer", "Square wave one octave below OSC 1; not affected by wave modulation.", ["sub.in"], ["sub.out"], {"waveforms": ["square"], "interval": "-1 octave from OSC 1"})
mod("noise", "noise", "Noise", "mixer", "Pink noise.", [], ["noise.out"], {"colour": "pink"})
mod("mixer", "mixer", "Mixer", "mixer", "Levels 0-12 for OSC 1, sub, OSC 2 and noise; above 6 overdrives the filter input; audio-taper controls from firmware 2.0. External input level is a Shift parameter.",
    ["mixer.osc1", "mixer.sub", "mixer.osc2", "mixer.noise", "mixer.ext"], ["mixer.out"])
mod("vcf", "filter", "Filter", "filter", "Moog ladder low pass, 20 Hz-20 kHz, 1/2/3/4 poles (6-24 dB/oct, default 4), self-oscillates with resonance above 7. EG amount bipolar; KB amount 1:1 at half, 2:1 at max (centred on MIDI note 60).",
    ["vcf.in", "vcf.cutoff_cv"], ["vcf.out"], {"mode": "lowpass", "topology": "ladder", "slopes_db_oct": [6, 12, 18, 24], "range_hz": [20, 20000], "self_oscillation": True})
mod("drive", "effects", "MultiDrive", "filter", "Variable multistage drive (OTA and FET stages) between filter and VCA, from asymmetric tube-like warmth to hard clipping.", ["drive.in"], ["drive.out"], {"subtype": "distortion", "domain": "analogue"})
mod("feg", "envelope", "Filter envelope", "envelopes", "ADSR (1 ms-10 s) with hidden delay and hold (0-10 s), velocity to amount and to decay/release, keyboard tracking of times, single/multi trigger, reset, repeat (loop) and gate source.",
    ["feg.gate"], ["feg.out"], {"stages": "DAHDSR", "time_range_s": [0.001, 10]})
mod("aeg", "envelope", "Amplifier envelope", "envelopes", "As the filter envelope, driving the VCA.", ["aeg.gate"], ["aeg.out"], {"stages": "DAHDSR", "time_range_s": [0.001, 10]})
mod("vca", "vca", "VCA", "output", "Controlled by the amplifier envelope and VOL CV; output level (master volume, CC 7).", ["vca.in", "vca.cv"], ["vca.out"])
mod("lfo", "lfo", "LFO", "modulation", "Triangle, square, saw, ramp or sample & hold; rate 0.1-100 Hz by default (ranges 0.01-10, 0.1-100, 1-1000 Hz); MIDI clock sync (on by default); gate reset; keyboard tracking of rate.",
    ["lfo.reset", "lfo.clock", "lfo.track"], ["lfo.out"], {"waveforms": ["triangle", "square", "sawtooth", "ramp", "sample & hold"], "range_hz": [0.01, 1000]})
mod("modbus", "modulation_bus", "Modulation", "modulation", "SOURCE selects LFO wave or filter envelope; mod wheel sets depth; PITCH AMT (both oscillators or OSC 2 only), FILTER AMT and WAVE AMT (OSC 1, OSC 2 or both).",
    ["modbus.lfo", "modbus.feg", "modbus.wheel"], ["modbus.out"])
mod("gatein", "external_input", "KB Gate input", "rear", "+5 V gate (or footswitch/any 1/4 in plug) that triggers the envelopes when their gate source allows it.", ["gatein.in"], ["gatein.gate"])
mod("out", "output", "Outputs", "rear", "Mono unbalanced audio out (master volume) and front TRS headphone out (own volume; master must also be up).", ["out.in"], ["out.main", "out.phones"])
D["modules"] = M

# ------------------------------------------------------------ parameters
# presets and global pitch
par("preset.bank", "keys", "Bank 1-4", "enum", "Selects a bank; the button pulses until a patch is chosen. Hold with a patch button for 1 s to save.", [{"type": "panel", "control": "push_button"}], 9, memory="none", values=vals(["1", "2", "3", "4"]))
par("preset.patch", "keys", "Patch 1-4", "enum", "Selects a preset in the current bank.", [{"type": "panel", "control": "push_button"}, {"type": "midi", "message": "Program Change"}], 9, memory="none", values=vals(["1", "2", "3", "4"]),
    note="Users confirm program change selects presets; whether PC 0-15 maps across all 16 or needs bank select is unconfirmed.", confidence="inferred")
par("preset.activate_panel", "keys", "Activate Panel", "boolean", "Panel mode: the sound follows the knobs and four buttons. Also previews a save location and is part of Shift mode.", [{"type": "panel", "control": "push_button"}], 10, memory="none")
knob("pitch.fine", "pitch", "Fine Tune", "Tunes both oscillators up to 1 semitone up or down.", 22, memory="global", panel_scale={"min": -1, "max": 1, "note": "semitones; centre 0"}, note="Memory type not stated; assumed global.", confidence="inferred")
knob("pitch.glide", "pitch", "Glide Rate", "Glide time between notes.", 22, cc=(5, 37))
par("pitch.octave", "pitch", "Octave buttons", "enum", "Keyboard octave shift; LEDs show the setting. Also shifts transmitted note numbers.", [{"type": "panel", "control": "push_button", "note": "left/right OCTAVE buttons"}], 22,
    cc=89, ccnote="0=-2, 16=-1, 32=0, 48=+1, 64=+2", values=vals(["-2", "-1", "0", "+1", "+2"]), default="0")
# oscillators
octs = vals([("16", "16'"), ("8", "8'"), ("4", "4'"), ("2", "2'")])
for n in (1, 2):
    par(f"osc{n}.octave", f"osc{n}", "Octave", "enum", "Footage.", [{"type": "panel", "control": "rotary_switch"}], 13, values=octs, cc=73 + n, ccnote="16=16', 32=8', 48=4', 64=2'")
    knob(f"osc{n}.wave", f"osc{n}", "Wave", "Continuously variable: triangle > sawtooth > square > narrow pulse.", 13, cc=(9, 41) if n == 1 else (14, 46),
         panel_scale={"min": 0, "max": 10, "note": "marked triangle, saw, square, pulse (assumed 0-10)"})
knob("osc2.freq", "osc2", "Frequency", "Tunes OSC 2 within +/-7 semitones of OSC 1 (centre = unison).", 14, cc=(12, 44), panel_scale={"min": -7, "max": 7, "note": "semitones (printed scale not read)"})
shift_knob("osc2.beat", "osc2", "OSC 2 beat frequency", "continuous", "Constant detune of OSC 2 in Hz, so beating is the same on every note.", "OSC 2 FREQUENCY", 25, cc=(13, 45), physical={"min": -3.5, "max": 3.5, "unit": "Hz"})
par("osc.sync", "osc2", "Hard Sync OSC 2", "boolean", "Resets OSC 2 with OSC 1's cycle. If OSC 1 is higher than OSC 2, OSC 2 gives little or no output.", [{"type": "panel", "control": "push_button"}], 14, cc=77, ccnote="0=off, 64=on")
par("osc.gate_reset", "osc1", "Oscillator gate reset", "boolean", "Both oscillators restart their cycle on each new note for a sharper attack.", [{"type": "menu", "note": "Shift mode, press HARD SYNC OSC 2"}], 25, cc=81, ccnote="0=off, 64=on")
# mixer
mscale = {"min": 0, "max": 12, "note": "printed 0-12; above 6 overdrives the filter"}
for pid, lab, cc in (("mixer.osc1", "OSC 1", (15, 47)), ("mixer.sub", "SUB OSC", (17, 49)), ("mixer.osc2", "OSC 2", (16, 48)), ("mixer.noise", "NOISE", (8, 40))):
    knob(pid, "mixer", lab, "Level into the filter; above 6 drives the filter input past unity.", 15, cc=cc, panel_scale=mscale)
shift_knob("mixer.ext", "mixer", "External input level", "integer", "Level of the EXT IN jack.", "NOISE", 25, cc=116, range={"min": 0, "max": 127})
# filter
knob("vcf.cutoff", "vcf", "Cutoff", "Cutoff, 20 Hz (closed) to 20 kHz (open).", 16, cc=(19, 51), physical={"min": 20, "max": 20000, "unit": "Hz"})
knob("vcf.res", "vcf", "Resonance", "Resonance; self-oscillates above 7.", 16, cc=(21, 53))
knob("vcf.drive", "drive", "MultiDrive", "Drive into the OTA and FET stages after the filter.", 16, cc=(18, 50))
knob("vcf.eg_amt", "vcf", "EG Amount", "Bipolar filter envelope depth; centre none.", 16, cc=(22, 54), panel_scale={"min": -5, "max": 5, "note": "bipolar; printed scale not read"})
knob("vcf.kb_amt", "vcf", "KB Amount", "Keyboard tracking: half = 1:1, maximum = 2:1, centred on MIDI note 60.", 17, cc=(27, 59))
hidden("vcf.poles", "vcf", "Filter slope", "enum", "Ladder filter poles; can be changed while playing.", "BANK 2 + PATCH 1", "C=1, C#=2, D=3, D#=4", 28, cc=109,
       values=vals([("1", "1 pole", "6 dB/oct"), ("2", "2 poles", "12 dB/oct"), ("3", "3 poles", "18 dB/oct"), ("4", "4 poles", "24 dB/oct")]), default="4")
# envelopes
tscale = {"min": 0.001, "max": 10, "unit": "s"}
names = {"feg": "Filter", "aeg": "Amplifier"}
ccs = {"feg": {"attack": (23, 55), "decay": (24, 56), "sustain": (25, 57), "release": (26, 58)}, "aeg": {"attack": (28, 60), "decay": (29, 61), "sustain": (30, 62), "release": (31, 63)}}
for e in ("feg", "aeg"):
    for st in ("attack", "decay", "sustain", "release"):
        kw = {"physical": tscale} if st != "sustain" else {"physical": {"min": 0, "max": 100, "unit": "%", "note": "calibrated 1-10"}}
        knob(f"{e}.{st}", e, f"{names[e]} {st.capitalize()}", f"{st.capitalize()} {'time' if st != 'sustain' else 'level'}.", 18 if e == "feg" else 19, cc=ccs[e][st], **kw)
    hid = {"feg": ("FILTER", 103, 105, 110, 86, 79, 82, 112, 114, 90, "BANK 3"), "aeg": ("AMPLIFIER", 104, 106, 92, 87, 80, 83, 113, 115, 91, "BANK 4")}[e]
    lab, c_del, c_hold, c_vamt, c_vtime, c_kb, c_reset, c_rep, c_trig, c_gate, bank = hid
    shift_knob(f"{e}.delay", e, f"{names[e]} envelope delay", "continuous", "Pause before the attack (DADSR).", f"{lab.lower()} ATTACK", 23 if e == "feg" else 24, cc=c_del, physical={"min": 0, "max": 10, "unit": "s"},
               **({"note": "Manual says to turn the amplifier ATTACK knob here; filter ATTACK assumed."} if e == "feg" else {"note": "Manual says it only occurs in looping (repeat) mode."}))
    shift_knob(f"{e}.hold", e, f"{names[e]} envelope hold", "continuous", "Holds the peak between attack and decay (AHDSR).", f"{lab.lower()} DECAY", 23 if e == "feg" else 24, cc=c_hold, physical={"min": 0, "max": 10, "unit": "s"})
    shift_knob(f"{e}.vel_amt", e, f"Velocity to {names[e].lower()} envelope amount", "continuous", "Harder playing gives a " + ("brighter" if e == "feg" else "louder") + " note.", f"{lab.lower()} SUSTAIN", 23 if e == "feg" else 24, cc=c_vamt, physical={"min": 0, "max": 100, "unit": "%"})
    shift_knob(f"{e}.vel_time", e, f"Velocity to {names[e].lower()} decay/release", "continuous", "Harder playing lengthens decay and release.", f"{lab.lower()} RELEASE", 24, cc=c_vtime, physical={"min": 0, "max": 100, "unit": "%"})
    hidden(f"{e}.trigger", e, f"{names[e]} envelope trigger mode", "enum", "Single: legato notes do not retrigger; multi: every note retriggers.", f"{bank} + PATCH 1", "C=single, C#=multi", 29 if e == "feg" else 31, cc=c_trig,
           values=vals(["single", "multi"]), **({"default": "single"} if e == "aeg" else {}))
    hidden(f"{e}.reset", e, f"{names[e]} envelope reset", "boolean", "Each attack starts from zero instead of the current level.", f"{bank} + PATCH 2", "C=off, C#=on", 30 if e == "feg" else 31, cc=c_reset, default=False)
    hidden(f"{e}.repeat", e, f"{names[e]} envelope repeat", "boolean", "Delay, attack, hold, decay and release loop while the note is held (multistage LFO).", f"{bank} + PATCH 3", "C=off, C#=on", 30 if e == "feg" else 31, cc=c_rep, default=False)
    hidden(f"{e}.kb_amt", e, f"{names[e]} envelope keyboard amount", "integer", "Envelope times follow key position; low C = off.", f"{bank} + PATCH 4", "low C off, higher keys more", 30 if e == "feg" else 32, cc=c_kb, range={"min": 0, "max": 127})
    hidden(f"{e}.gate_src", e, f"{names[e]} envelope gate", "enum", "What triggers the envelope.", f"{bank} + PATCH 1 + PATCH 2", "C=open, C#=keys/MIDI, D=gate CV, D#=both", 30 if e == "feg" else 32, cc=c_gate,
           values=vals([("open", "gate open", "always on; envelope bypassed"), ("keys", "KB or MIDI"), ("gate", "gate CV"), ("both", "KB, MIDI or gate CV")]), default="both")
# modulation
knob("lfo.rate", "lfo", "LFO Rate", "LFO rate (0.1-100 Hz by default); when synced, a clock division from 4 whole notes to 1/64 triplet.", 20, cc=(3, 35), physical={"min": 0.1, "max": 100, "unit": "Hz", "note": "default mid range"})
par("mod.source", "modbus", "Source", "enum", "Mod source: LFO wave or the filter envelope.", [{"type": "panel", "control": "rotary_switch"}], 20, cc=71, ccnote="0 tri, 16 square, 32 saw, 48 ramp, 64 S&H, 80 filter EG",
    values=vals([("triangle", "triangle LFO"), ("square", "square LFO"), ("saw", "sawtooth LFO"), ("ramp", "ramp LFO", "reverse saw"), ("sh", "sample & hold"), ("feg", "FILTER EG")]))
knob("mod.pitch_amt", "modbus", "Pitch Amt", "Mod depth to oscillator pitch (via mod wheel).", 20, cc=(4, 36))
par("mod.osc2_only", "modbus", "Pitch Amt OSC 2 Only", "boolean", "Pitch modulation goes to OSC 2 only (with sync on, changes timbre rather than pitch).", [{"type": "panel", "control": "push_button"}], 21, cc=70, ccnote="0=off, 64=on")
knob("mod.filter_amt", "modbus", "Filter Amt", "Mod depth to cutoff (via mod wheel).", 21, cc=(2, 34))
knob("mod.wave_amt", "modbus", "Wave Amt", "Mod depth to oscillator waveform (via mod wheel); no effect on the sub.", 21, cc=(20, 52))
hidden("mod.wave_dest", "modbus", "Wave mod destination", "enum", "Which oscillators WAVE AMT affects.", "BANK 2 + PATCH 2", "C=OSC 1, C#=OSC 2, D=both", 28, cc=72,
       values=vals([("osc1", "OSC 1"), ("osc2", "OSC 2"), ("both", "OSC 1 and 2")]), default="both", confidence="inferred", note="Default assumed 'both' (front-panel description says both).")
hidden("lfo.range", "lfo", "LFO range", "enum", "LFO rate range.", "BANK 2 + PATCH 3", "C=low, C#=mid, D=high", 28, cc=76,
       values=vals([("low", "0.01-10 Hz"), ("mid", "0.1-100 Hz"), ("high", "1-1000 Hz")]), default="mid")
hidden("lfo.kb_track", "lfo", "LFO keyboard tracking", "integer", "LFO rate follows key pitch: low C off, middle C 1:1, high C 2:1.", "BANK 2 + PATCH 4", "low C to high C", 29, cc=78, range={"min": 0, "max": 127})
hidden("lfo.sync", "lfo", "LFO MIDI sync", "boolean", "Locks LFO to MIDI clock; RATE then selects a division. Free runs when no clock.", "BANK 2 + PATCH 3 + PATCH 4", "C=off, C#=on", 29, cc=102, default=True)
par("lfo.reset", "lfo", "LFO gate reset", "boolean", "LFO restarts from its zero crossing on each note.", [{"type": "menu", "note": "Shift mode, press PITCH AMT OSC 2 ONLY"}], 25, cc=93, ccnote="0=off, 64=on")
# glide and pitch hidden
hidden("pitch.transpose", "pitch", "Keyboard transpose", "integer", "Transposes the keyboard relative to middle C of the keyboard.", "BANK 1 + PATCH 1", "key relative to centre C", 26, cc=119, range={"min": -12, "max": 12}, default=0)
hidden("pitch.bend_up", "pitch", "Pitch bend up", "integer", "Upward bend range in semitones.", "BANK 1 + PATCH 2", "one semitone per key", 26, cc=107, range={"min": 0, "max": 24}, default=2)
hidden("pitch.bend_down", "pitch", "Pitch bend down", "integer", "Downward bend range in semitones.", "BANK 1 + PATCH 3", "one semitone per key", 26, cc=108, range={"min": 0, "max": 24}, default=2)
hidden("pitch.legato_glide", "pitch", "Legato glide", "boolean", "Glide only when keys overlap.", "BANK 1 + PATCH 4", "C=off, C#=on", 27, cc=94, default=False)
hidden("pitch.glide_type", "pitch", "Glide type", "enum", "Glide curve.", "BANK 1 + PATCH 2 + PATCH 4", "C=LCR, C#=LCT, D=EXP", 27, cc=85,
       values=vals([("lcr", "linear constant rate", "time grows with interval"), ("lct", "linear constant time"), ("exp", "exponential")]), default="lcr")
hidden("pitch.gated_glide", "pitch", "Gated glide", "boolean", "Glide only progresses while a note is held.", "BANK 1 + PATCH 2 + PATCH 3 + PATCH 4", "C=off, C#=on", 27, cc=73, confidence="stated",
       note="CC 73 also listed in the chart; no clash.")
par("pitch.glide_on", "pitch", "Glide on/off", "boolean", "Glide on or off (CC only; not described in the manual text, not in the editor). A user reports it works.", [], 40, cc=65, ccnote="0=off, 64=on", confidence="stated")
hidden("pitch.priority", "pitch", "Note priority", "enum", "Which note sounds when several keys are held.", "BANK 2 + BANK 4 + PATCH 1 + PATCH 2", "C=low, C#=high, D=last", 36, memory="global", cc=111,
       values=vals([("global", "global", "CC 111 value 0 only"), ("low", "low"), ("high", "high"), ("last", "last")]), default="last")
# undocumented CC-only
par("misc.release_onoff", "aeg", "Release on/off", "boolean", "Release stage on or off (CC only; inherited from the Slim/Little Phatty, where it is a panel switch).", [], 40, cc=88, ccnote="0=off, 64=on",
    confidence="speculative", note="Slim Phatty chart gives the opposite polarity (0=on, 64=off). A user (2019) reports CC 88 does nothing on the Sub Phatty.")
par("misc.legato", "pitch", "Legato pedal", "boolean", "Legato pedal (firmware 1.2.1/2.0): when on, multi-trigger envelopes act as single-trigger.", [], 41, cc=68, ccnote="0=off, 64=on", confidence="inferred",
    note="Firmware notes say CC 68 is handled; a user (2019) reports it does nothing.")
par("misc.sustain", "pitch", "Sustain pedal", "boolean", "Sustain pedal handling (firmware 1.2.1/2.0).", [], 41, cc=64, memory="none")
for e, ccn in (("feg", 117), ("aeg", 118)):
    par(f"{e}.fast_decay", e, f"{names[e]} envelope fast decay", "boolean", "Faster decay range (firmware 2.0; also in Shift mode, key not documented).", [{"type": "menu", "note": "Shift mode (code not published)"}], 41, cc=ccn, ccnote="0-63 off, 64-127 on",
        confidence="inferred", note="Firmware 1.2.1 notes call this 'decay speed' on CC 95; firmware 2.0 moves it to CC 117/118. A user reports the filter version is audible at high resonance.")
par("misc.panel_cc", "keys", "Activate Panel (CC)", "boolean", "Activates Panel mode by MIDI (firmware 2.0).", [], 41, cc=95, memory="none")
par("misc.panic", "keys", "Panic", "boolean", "All notes off (firmware 1.2.1).", [{"type": "gesture", "gesture": "hold both OCTAVE buttons", "when": "any_time"}], 22, memory="none")
par("midi.tuning", "midi", "MIDI scale tuning", "integer", "Selects one of up to 31 stored tunings (0 or empty = 12-TET), made with Moog Phatty Tuner (firmware 2.0).",
    [{"type": "midi", "message": "RPN 0/3 (CC 101=0, CC 100=3) then Data Entry LSB CC 38 = 0-31, or CC 96/97 to step"}], 41, memory="global", range={"min": 0, "max": 31}, default=0)
par("midi.dump_cc", "midi", "Send all parameters as CCs", "boolean", "Dumps every parameter value as CCs (firmware 1.3.3/2.0).", [{"type": "midi", "message": "NRPN 0 = 127 (CC 99=0, CC 6=127)"}], 41, memory="none")
par("misc.polychain", "midi", "Polychain", "boolean", "Chains units for polyphony (firmware 2.1.11, set in the editor).", [{"type": "app", "note": "Sub Phatty editor"}], 41, memory="global")
par("misc.delayed_transpose", "pitch", "Delayed transpose", "boolean", "Octave changes affect only new notes (firmware 2.1.11, set in the editor).", [{"type": "app", "note": "Sub Phatty editor"}], 41, memory="global", default=False)
# output and global
knob("out.master", "vca", "Master Volume", "Output level (also stored in presets; the editor calls it Preset Level from firmware 2.1.13).", 8, cc=(7, 39),
     note="A user (2019) reports CC 7 does nothing.")
knob("out.phones", "out", "Headphone Volume", "Headphone level; master volume must also be up.", 8, memory="none")
par("keys.modwheel", "modbus", "Mod wheel", "continuous", "Depth of all modulation (scaled by the amount knobs).", [{"type": "panel", "control": "wheel"}], 22, memory="none", cc=1, ccnote="0-16383")
par("keys.pitchwheel", "pitch", "Pitch wheel", "continuous", "Spring-loaded pitch bend (default +/-2 semitones).", [{"type": "panel", "control": "wheel"}, {"type": "midi", "message": "Pitch Bend"}], 22, memory="none")
g = "global"
hidden("midi.in_ch", "midi", "MIDI in channel", "integer", "Receive channel.", "BANK 1 + BANK 4 + PATCH 1", "low C = 1 up to D# above middle C = 16", 32, memory=g, range={"min": 1, "max": 16}, default=1)
hidden("midi.out_ch", "midi", "MIDI out channel", "integer", "Transmit channel.", "BANK 1 + BANK 4 + PATCH 2", "low C = 1 up to D# above middle C = 16", 33, memory=g, range={"min": 1, "max": 16}, default=1)
ports4 = lambda a, b: vals([("off", "off"), ("din", a), ("usb", b), ("both", "both")])
hidden("midi.in_select", "midi", "MIDI input select", "enum", "Which ports receive MIDI.", "BANK 1 + BANK 4 + PATCH 3", "C off, C# DIN, D USB, D# both", 33, memory=g, values=ports4("MIDI IN only", "USB only"), default="both")
hidden("midi.out_select", "midi", "MIDI output select", "enum", "Which ports transmit MIDI.", "BANK 1 + BANK 4 + PATCH 4", "C off, C# DIN, D USB, D# both", 33, memory=g, values=ports4("MIDI OUT only", "USB only"), default="both")
hidden("midi.merge_usb", "midi", "MIDI merge USB", "enum", "Passes USB input to MIDI OUT, USB, or both.", "BANK 1 + BANK 4 + PATCH 3 + PATCH 4", "C off, C# to DIN, D to USB, D# both", 33, memory=g, values=ports4("to MIDI OUT", "to USB"))
hidden("midi.merge_din", "midi", "MIDI merge DIN", "enum", "Passes MIDI IN to MIDI OUT, USB, or both.", "BANK 1 + BANK 4 + PATCH 1 + PATCH 2", "C off, C# to DIN, D to USB, D# both", 34, memory=g, values=ports4("to MIDI OUT", "to USB"))
hidden("midi.cc_res", "midi", "MIDI CC resolution", "enum", "Sends CCs at 7-bit or 14-bit resolution.", "BANK 4 + PATCH 4", "C=14-bit, C#=7-bit", 34, memory=g, values=vals([("14", "14-bit"), ("7", "7-bit")]),
       note="Same code as amplifier envelope keyboard amount; see source_inconsistencies.", confidence="inferred")
hidden("midi.local", "midi", "Local control", "boolean", "Off: keys and knobs only send MIDI.", "BANK 2 + BANK 4 + PATCH 1", "C=off, C#=on", 34, memory=g, default=True)
hidden("midi.out_filter", "midi", "MIDI output filter", "enum", "Limits transmitted data.", "BANK 2 + BANK 4 + PATCH 2", "C off, C# no volume, D keys/wheels, D# notes only", 35, memory=g,
       values=vals([("off", "send all"), ("no_volume", "all except volume"), ("kb_wheels", "keyboard, mod and pitch wheels only"), ("notes", "note data only")]), default="off")
hidden("global.preset_volume", "out", "Use preset volume", "boolean", "Presets recall their saved volume, or follow MASTER VOLUME.", "BANK 2 + BANK 4 + PATCH 3", "C=ignore, C#=use", 35, memory=g, default=True)
hidden("global.preset_modwheel", "modbus", "Use preset mod wheel", "boolean", "Presets recall their saved mod wheel position, or use the current wheel.", "BANK 2 + BANK 4 + PATCH 4", "C=current, C#=preset", 35, memory=g, default=True)
hidden("global.knob_mode", "keys", "Knob mode", "enum", "How a knob takes over a preset value.", "BANK 2 + BANK 4 + PATCH 3 + PATCH 4", "C=snap, C#=pass-through, D=relative", 36, memory=g,
       values=vals(["snap", ("pass", "pass-through"), "relative"]), default="relative")
for pid, lab, code, fn, ref in (("sys.init_preset", "Initialise preset", "BANK 3 + BANK 4 + PATCH 1", "Resets Shift-mode parameters of the current preset to defaults.", 36),
                                ("sys.init_global", "Initialise global parameters", "BANK 3 + BANK 4 + PATCH 2", "Resets local control, output filter, preset volume/mod wheel, note priority and knob mode.", 37),
                                ("sys.factory", "Restore factory presets", "BANK 3 + BANK 4 + PATCH 3", "Reloads the 16 factory presets (deletes user presets).", 37),
                                ("sys.calibrate", "Note calibration", "BANK 3 + BANK 4 + PATCH 4", "Full-range oscillator tuning calibration.", 37),
                                ("sys.send_preset", "Send current preset", "BANK 3 + BANK 4 + PATCH 1 + PATCH 2", "Sends the current preset as sysex.", 37),
                                ("sys.send_all", "Send all presets", "BANK 3 + BANK 4 + PATCH 3 + PATCH 4", "Sends all 16 presets as one sysex bank.", 38)):
    hidden(pid, "keys", lab, "boolean", fn, code, "C# twice to run, C to cancel", ref, memory="none")
par("sys.power", "out", "Power", "boolean", "Power switch beside the IEC socket.", [{"type": "rear_panel", "control": "toggle_switch"}], 8, memory="none")
D["parameters"] = P

# ------------------------------------------------------------ ports
jack("jack.out", "AUDIO OUT", "rear", "out", "audio", "out.main", "Mono unbalanced output.")
jack("jack.phones", "Headphones", "front", "out", "audio", "out.phones", "Headphone output, front-panel bottom right.", connector="1/4 in TRS")
jack("jack.ext_in", "EXT IN", "rear", "in", "audio", "mixer.ext", "Unbalanced line-level input to the mixer; a key or gate must be held to hear it.")
jack("jack.pitch_cv", "PITCH CV", "rear", "in", "cv", "pitch.cv", "0 to +5 V or expression pedal (EP-2); 1 V/oct.", connector="1/4 in TRS (assumed)")
jack("jack.filter_cv", "FILTER CV", "rear", "in", "cv", "vcf.cutoff_cv", "0 to +5 V or expression pedal; 1 V/oct.", connector="1/4 in TRS (assumed)")
jack("jack.vol_cv", "VOL CV", "rear", "in", "cv", "vca.cv", "0 to +5 V or expression pedal for volume.", connector="1/4 in TRS (assumed)")
jack("jack.gate", "KB GATE", "rear", "in", "gate", "gatein.in", "+5 V gate triggers the envelopes; an FS-1 footswitch or any 1/4 in cable also opens it.")
jack("jack.midi_in", "MIDI IN", "rear", "in", "midi", "midi.din_in", "MIDI input.", connector="5-pin DIN")
jack("jack.midi_out", "MIDI OUT", "rear", "out", "midi", "midi.out", "MIDI output: keys, knobs and buttons, merged data.", connector="5-pin DIN")
jack("jack.usb", "USB", "rear", "in", "midi", "midi.usb_in", "USB MIDI in/out (no audio).", connector="USB B (assumed)")
J.append({"id": "power", "label": "Power", "location": "rear", "direction": "in", "signal": "power", "connector": "IEC", "node": None, "function": "Universal internal supply, 100-240 V AC 50/60 Hz, 8-12 W."})
D["ports"] = J

# ------------------------------------------------------------ connections
con("keys.note", "pitch.note_in", "cv")
con("midi.note", "pitch.note_in", "cv")
con("keys.bend", "pitch.bend", "cv", amount="pitch.bend_up")
con("midi.bend", "pitch.bend", "cv", amount="pitch.bend_up")
con("pitch.out", "osc1.pitch", "cv", amount="pitch.glide")
con("pitch.out", "osc2.pitch", "cv", amount="pitch.glide", note="plus OSC 2 frequency and beat offsets")
con("osc1.out", "sub.in", "audio", note="sub follows OSC 1 one octave down")
con("osc1.out", "osc2.sync", "audio", eq("osc.sync", True))
con("osc1.out", "mixer.osc1", "audio", amount="mixer.osc1")
con("sub.out", "mixer.sub", "audio", amount="mixer.sub")
con("osc2.out", "mixer.osc2", "audio", amount="mixer.osc2")
con("noise.out", "mixer.noise", "audio", amount="mixer.noise")
con("mixer.out", "vcf.in", "audio")
con("pitch.out", "vcf.cutoff_cv", "cv", amount="vcf.kb_amt")
con("feg.out", "vcf.cutoff_cv", "cv", amount="vcf.eg_amt", note="bipolar")
con("vcf.out", "drive.in", "audio")
con("drive.out", "vca.in", "audio", amount="vcf.drive")
con("aeg.out", "vca.cv", "cv")
con("vca.out", "out.in", "audio", amount="out.master")
for src in ("keys.gate", "midi.gate"):
    con(src, "feg.gate", "gate", {"any": [eq("feg.gate_src", "keys"), eq("feg.gate_src", "both")]})
    con(src, "aeg.gate", "gate", {"any": [eq("aeg.gate_src", "keys"), eq("aeg.gate_src", "both")]})
con("gatein.gate", "feg.gate", "gate", {"any": [eq("feg.gate_src", "gate"), eq("feg.gate_src", "both")]})
con("gatein.gate", "aeg.gate", "gate", {"any": [eq("aeg.gate_src", "gate"), eq("aeg.gate_src", "both")]})
con("keys.gate", "lfo.reset", "gate", eq("lfo.reset", True))
con("midi.clock", "lfo.clock", "clock", eq("lfo.sync", True))
con("pitch.out", "lfo.track", "cv", amount="lfo.kb_track")
con("keys.modwheel", "modbus.wheel", "cv", amount="keys.modwheel")
con("midi.modwheel", "modbus.wheel", "cv")
con("lfo.out", "modbus.lfo", "cv", ne("mod.source", "feg"))
con("feg.out", "modbus.feg", "cv", eq("mod.source", "feg"))
con("modbus.out", "osc1.pitch", "cv", eq("mod.osc2_only", False), amount="mod.pitch_amt")
con("modbus.out", "osc2.pitch", "cv", amount="mod.pitch_amt")
con("modbus.out", "vcf.cutoff_cv", "cv", amount="mod.filter_amt")
con("modbus.out", "osc1.wave_mod", "cv", {"any": [eq("mod.wave_dest", "osc1"), eq("mod.wave_dest", "both")]}, amount="mod.wave_amt")
con("modbus.out", "osc2.wave_mod", "cv", {"any": [eq("mod.wave_dest", "osc2"), eq("mod.wave_dest", "both")]}, amount="mod.wave_amt")
con("keys.velocity", "feg.gate", "cv", amount="feg.vel_amt", note="velocity scales filter envelope amount")
con("keys.velocity", "aeg.gate", "cv", amount="aeg.vel_amt", note="velocity scales amp envelope amount")
con("midi.velocity", "aeg.gate", "cv", amount="aeg.vel_amt", note="MIDI velocity assumed to act as keyboard velocity", confidence="inferred")
D["connections"] = C

D["indicators"] = [
    {"id": "midi_led", "module": "midi", "label": "MIDI indicator", "kind": "led", "function": "Lights when MIDI arrives at MIDI IN or USB."},
    {"id": "octave_leds", "module": "pitch", "label": "Octave LEDs", "kind": "led", "function": "Show the octave shift."},
    {"id": "button_leds", "module": "keys", "label": "Bank/patch and function button lights", "kind": "led", "function": "Lit for the active bank/patch, Hard Sync and OSC 2 Only; new bank pulses; save flashes; Shift mode blinks ACTIVATE PANEL."},
]
D["behaviours"] = [
    {"id": "b01", "name": "Mixer overdrive", "applies_to": ["mixer", "vcf"], "rule": "Mixer levels above 6 push the filter input past unity for gentle distortion, so you can choose which sources are driven."},
    {"id": "b02", "name": "Sync and pitch", "applies_to": ["osc2"], "rule": "With hard sync on, OSC 2 pitch modulation changes timbre, not pitch. If OSC 1 is higher than OSC 2, OSC 2 gives little or no output."},
    {"id": "b03", "name": "Cents vs beat detune", "applies_to": ["osc2"], "rule": "FREQUENCY detunes in cents (beating doubles per octave); BEAT detunes in Hz (constant beating). Centre one for pure use of the other."},
    {"id": "b04", "name": "Mod wheel gates all modulation", "applies_to": ["modbus"], "rule": "Pitch, filter and wave amounts only act as far as the mod wheel is raised (unless the preset recalls a stored wheel position)."},
    {"id": "b05", "name": "Ext input needs a gate", "applies_to": ["mixer", "vca"], "rule": "External audio is only heard while a key is held or the KB GATE jack is closed (footswitch or any plug)."},
    {"id": "b06", "name": "Legato default", "applies_to": ["feg", "aeg"], "rule": "Single triggering by default: legato notes do not retrigger the envelopes."},
    {"id": "b07", "name": "Pulse width cancel", "applies_to": ["osc1", "osc2"], "rule": "Heavy wave modulation of a pulse pushes it past its width limit and the sound cuts out in rhythm."},
    {"id": "b08", "name": "EG amount and cutoff", "applies_to": ["vcf"], "rule": "Envelope effect is small when cutoff is already near the top (positive) or bottom (negative)."},
    {"id": "b09", "name": "Warm-up", "applies_to": ["osc1", "osc2"], "rule": "Up to 60 s warm-up from cold; run note calibration if tuning drifts across octaves."},
    {"id": "b10", "name": "Envelope loop", "applies_to": ["feg", "aeg"], "rule": "Repeat loops delay, attack, hold, decay and release while the note is held, turning the envelope into a multistage LFO."},
    {"id": "b11", "name": "Octave buttons and MIDI", "applies_to": ["pitch"], "rule": "Octave buttons also transpose transmitted MIDI notes; with them the 25 keys cover seven octaves."},
    {"id": "b13", "name": "Master in series with headphones", "applies_to": ["out"], "rule": "Master volume feeds the headphone level, so turning it down silences the headphones too (SOS)."},
    {"id": "b14", "name": "Panel mode settings (2.0)", "applies_to": ["keys"], "rule": "From firmware 2.0 Panel mode keeps its own hidden (Shift) settings instead of inheriting the last preset's."},
    {"id": "b15", "name": "KB amount root", "applies_to": ["vcf", "lfo", "feg", "aeg"], "rule": "Keyboard tracking is centred on MIDI note 60 from firmware 1.2.1/2.0 (was 48), which can change older presets."},
    {"id": "b12", "name": "LFO sync fallback", "applies_to": ["lfo"], "rule": "With MIDI sync on and no clock present, the LFO free-runs at its RATE setting."},
]
D["example_patches"] = [
    {"id": "init", "name": "Patch initialisation", "source": "manual p14", "settings": {"vcf.cutoff": 10, "vcf.eg_amt": 0, "vcf.res": 0, "vcf.drive": 0, "vcf.kb_amt": 0, "feg.sustain": 10, "aeg.sustain": 10,
     "osc1.octave": "16", "osc2.octave": "16", "osc.sync": False, "mod.osc2_only": False, "lfo.rate": 8, "mod.pitch_amt": 0, "mod.filter_amt": 0, "mod.wave_amt": 0, "mixer.osc1": 0, "mixer.osc2": 0, "mixer.sub": 0, "mixer.noise": 0},
     "description": "Silent starting point: cutoff open, EG amount centred, sustains up, other envelope knobs down, oscillators at 16' and centred, mixer down.", "confidence": "stated"},
    {"id": "sync_harmonics", "name": "Oscillator sync sweep", "source": "manual p15", "settings": {"osc1.octave": "16", "osc2.octave": "16", "osc.sync": True},
     "description": "Both oscillators up, sync on, sweep OSC 2 FREQUENCY to step through harmonics; repeat at 8', 4', 2' on OSC 2.", "confidence": "stated"},
    {"id": "kick", "name": "Classic electronic kick drum", "source": "manual p19", "settings": {"osc1.octave": "16", "osc1.wave": 0, "aeg.attack": 0, "aeg.sustain": 0, "aeg.decay": 1.0, "aeg.release": 1.0, "vcf.cutoff": 320, "pitch.octave": "-1"},
     "description": "OSC 1 triangle at 16', amp decay and release 1 s, cutoff about 320 Hz, MultiDrive at 9 o'clock, octave down, play low C. Decay/release in seconds and cutoff in Hz.", "confidence": "stated"},
    {"id": "vibrato", "name": "Vibrato", "source": "manual p21", "settings": {"mod.source": "triangle", "mod.pitch_amt": 2, "lfo.rate": 6}, "description": "Triangle LFO to pitch, raise the mod wheel slightly.", "confidence": "stated"},
    {"id": "pwm", "name": "Pulse wave modulation", "source": "manual p21-22", "settings": {"osc1.wave": 8.5, "mod.source": "triangle"}, "description": "OSC 1 between square and pulse, triangle LFO about 3 Hz to wave amount; try FILTER EG as source.", "confidence": "inferred"},
]
D["midi"] = {
    "receives": [{"message": "note_on"}, {"message": "note_off"}, {"message": "velocity"}, {"message": "pitch_bend"}, {"message": "control_change", "note": "all CCs in the chart, many 14-bit"},
                 {"message": "clock", "note": "LFO sync"}, {"message": "sysex", "note": "preset and bank dumps"}],
    "transmits": [{"message": "note_on", "note": "with velocity"}, {"message": "note_off"}, {"message": "pitch_bend"}, {"message": "control_change", "note": "every knob and button"}, {"message": "sysex", "note": "on Send commands"}],
    "thru": False, "thru_note": "Merge options pass DIN or USB input to MIDI OUT and/or USB.", "usb": "USB MIDI only (no audio)", "cc_map": CC,
    "cc_map_note": "From the CC chart pp39-41. 14-bit pairs use CC n and n+32 (LSB). LFO clock divider: CC 3 values map to divisions (see specifications.lfo_sync_divisions).",
    "channel_note": "Separate in and out channels, default 1.",
}
D["specifications"] = {
    "keys": "25, semi-weighted, velocity-sensitive", "voices": 1, "oscillators": "2 VCOs, variable wave (tri-saw-square-pulse), 16'-2'; square sub one octave below OSC 1; pink noise",
    "oscillator_calibration": "22 Hz-6.8 kHz; guaranteed note range at 8' MIDI notes 18-116",
    "filter": "Moog ladder low pass, 20 Hz-20 kHz, 1-4 poles", "drive": "MultiDrive (OTA and FET stages)",
    "envelopes": "2 x ADSR 1 ms-10 s (SOS measured decay/release up to about 40 s), plus delay and hold 0-10 s", "lfo": "0.01 Hz-1 kHz in three ranges; triangle, square, saw, ramp, S&H; MIDI sync",
    "lfo_sync_divisions": ["4 whole (0-6)", "3 whole (7-12)", "2 whole (13-18)", "whole + 1/2 (19-24)", "whole (25-30)", "dotted 1/2 (31-36)", "whole triplet (37-42)", "1/2 (43-48)",
                           "dotted 1/4 (49-54)", "1/2 triplet (55-60)", "1/4 (61-67)", "dotted 1/8 (68-73)", "1/4 triplet (74-79)", "1/8 (80-85)", "dotted 1/16 (86-91)", "1/8 triplet (92-97)",
                           "1/16 (98-103)", "1/16 triplet (104-109)", "1/32 (110-115)", "1/32 triplet (116-121)", "1/64 triplet (122-127)"],
    "mod_destinations": "pitch (both or OSC 2 only), filter, waveshape", "presets": "16 (4 banks x 4)", "transposition": "+/-2 octaves (buttons); +/-12 semitones (hidden)",
    "audio_io": "1 x TS in, 1 x TS out, 1 x TRS headphones", "cv_inputs": "pitch, filter and volume CV 0 to +5 V (pitch and filter 1 V/oct); KB gate +5 V",
    "midi": "DIN in/out, USB MIDI", "power": "100-240 V AC, 50/60 Hz, 8-12 W, IEC", "weight_kg": 7.5, "weight_note": "16.5 lb (MusicRadar: 7.2 kg)",
    "dimensions_mm": {"width": 514, "depth": 368, "height": 159, "note": "20.25 x 14.5 x 6.25 in"}, "manual_date": "2013",
}
D["omitted_from_source"] = ["safety instructions", "basics of sound tutorial", "warranty and service text"]
D["not_in_source"] = ["program change mapping (bank select or PC 0-15) (not confirmed online)", "printed scales of most knobs (0-10 assumed except mixer 0-12)", "factory preset names (not found online)",
                      "sysex format (never published)", "filter envelope trigger mode default", "LFO rate in Hz per knob position", "glide time range (not found online)", "MultiDrive gain figures",
                      "headphone output level", "Shift-mode code for fast decay", "CV jack and USB connector types (not stated online)", "final public firmware version (2.1.x builds were betas)"]
D["source_inconsistencies"] = [
    "Envelope times: manual says 1 ms-10 s; Sound On Sound measured decay and release up to about 40 s.",
    "LFO range: launch spec sheet gives 0.1-100 Hz; manual specifications give 0.01 Hz-1 kHz (all three ranges).",
    "Warm-up: manual says up to 60 s from cold; launch material says no warm-up time.",
    "CC 95: firmware 1.2.1 notes assign it to decay speed; firmware 2.0 notes assign it to Activate Panel and put fast decay on CC 117/118.",
    "CC 88: Sub Phatty chart says 0=off, 64=on for Release on/off; Slim Phatty chart says 0=on, 64=off; a user reports it does nothing.",
    "CC 68 and CC 7: the chart and firmware notes list them (legato, output level); a user reports neither does anything.",
    "Firmware 2.0 CC chart: a user reports Filter and Amp EG decay speed both listed on CC 117 (likely a copy error; the change list gives 117 and 118).",
    "CC chart in the manual was not updated for firmware 2.0; Moog issued a separate SUB_PHATTY_MIDI_CC_2.0 chart.",
    "Price: SOS GBP 859 / USD 999; MusicRadar GBP 849 / EUR 1099 / USD 1099 (USD 1099 is MSRP).",
    "Weight: manual 16.5 lb (7.5 kg); MusicRadar 7.2 kg.",
    "Filter envelope delay: Shift-mode text says turn 'the amplifier envelope's ATTACK knob'; the heading gives the filter envelope ATTACK knob.",
    "Amplifier envelope delay 'only occurs when the envelope generator is in Looping mode (see Hidden Functions on pg.26)'; the filter version has no such limit and page 26 does not cover it.",
    "MIDI CC resolution uses Shift + BANK 4 + PATCH 4, the same code as amplifier envelope keyboard amount; also low C selects 14-bit and C# selects 7-bit, the reverse of the usual off/on pattern.",
    "CC chart lists Glide on/off (CC 65), Legato (CC 68) and Release on/off (CC 88) that the manual text never describes; Glide legato has its own CC 94.",
    "CC chart Note Priority CC 111 includes '0 = Global', not mentioned in the Shift-mode text.",
    "Filter/amp envelope trigger mode CCs (114/115) use 0=off/64=on without saying which state is single trigger.",
    "LFO clock-divider table labels 49-54 'Dotted 1/4 Note Triplet' with code '1/4 DOT'.",
    "Initialise Global Parameters lists 'Knob Wheel' (should be Knob Mode).",
    "Specifications give transposition +/-2 octaves; the hidden keyboard transpose adds +/-12 semitones.",
    "EXT IN note says connect a footswitch to the '1/4 inch Gate jack'; the rear panel labels it KB GATE.",
    "Typos: 'Legaton Glide OFF', 'Linear Constatnt Time', 'Last-Note Priortiy', 'turn select single triggering'.",
    "Middle C note: the manual's 'middle C' is the keyboard's centre C, one octave below the usual middle C (stated by the manual).",
]
D["modelling_gaps"] = [
    {"topic": "Gate source", "detail": "'Gate open' (envelope always on) is a parameter value with no connection; keyboard/MIDI and KB GATE connections switch on the gate-source settings."},
    {"topic": "Velocity", "detail": "Velocity scales envelope amounts; modelled as connections into the envelope gate nodes with the velocity amount params."},
    {"topic": "Pitch bend", "detail": "Up and down ranges are separate params; the connection uses bend_up as the amount."},
    {"topic": "CC-only parameters", "detail": "CC 65 (glide on/off), 68 (legato pedal), 88 (release on/off), 64, 95, 117, 118 modelled with no panel access; 117/118 and 95 come from firmware 2.0 notes, not the manual chart."},
    {"topic": "Firmware", "detail": "Modelled at firmware 2.x: tuning, CC dump, pedals, fast decay, panic, polychain and delayed transpose added; mixer is audio taper from 2.0."},
    {"topic": "Knob scales", "detail": "Most knob scales assumed 0-10; manual examples use values such as LFO RATE 8 and PITCH AMT 2."},
    {"topic": "Kick example values", "detail": "Kick settings mix units (seconds, Hz) as the manual gives them."},
]

with open("/mnt/user-data/outputs/moog-sub-phatty_synth.json", "w", encoding="utf-8") as fh:
    json.dump({k: D[k] for k in ORDER}, fh, indent=2, ensure_ascii=False)
    fh.write("\n")
print("written", len(M), "modules", len(P), "parameters", len(J), "ports", len(C), "connections", len(CC), "CCs")
