# Synth data

The owner’s research for each synth, one folder per synth: the spec (`<id>.synth.json`, in the
synth-blueprint schema) and the script that built it, which are committed, and the manuals, photos and
older spec versions it was built from, which are local only.

- **Committed:** each folder’s spec, build script(s) and `README.md`; here, the newest
  `synth-blueprint.schema.json` (0.13.0; specs at earlier versions remain valid), `synth-effects.schema.json`
  and `validate_synth.py`.
- **Local only:** each folder’s `raw/`, ignored by `.gitignore` and `.prettierignore`. The repo is public, and
  the manuals and photos are the makers’ copyright, so they are never pushed. A fresh clone has the specs
  but not `raw/`; the originals are in `~/Documents/Synth Models and raw data/`.
- A synth in the app has a folder named by its app id; one not in the app yet, by its spec’s device id.

Check every spec:

```bash
cd .context/app/synth-data
python3 validate_synth.py --schema synth-blueprint.schema.json */*.synth.json
```

Without `jsonschema` installed it runs the referential checks only.

## In the app (77)

| Folder                                                     | Synth                                                                                                                                                            | Spec schema |
| ---------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- |
| [`0-coast`](./0-coast/README.md)                           | Make Noise 0-COAST                                                                                                                                               | 0.13.0      |
| [`2-xm`](./2-xm/README.md)                                 | Behringer 2-XM                                                                                                                                                   | 0.7.0       |
| [`b2600`](./b2600/README.md)                               | Behringer 2600                                                                                                                                                   | 0.5.0       |
| [`behringer-odyssey`](./behringer-odyssey/README.md)       | Behringer ODYSSEY                                                                                                                                                | 0.10.0      |
| [`behringer-syncussion`](./behringer-syncussion/README.md) | Behringer SYNCUSSION SY-1                                                                                                                                        | 0.10.0      |
| [`behringer-wave`](./behringer-wave/README.md)             | Behringer WAVE Legendary 8-Voice Multi-Timbral Hybrid Synthesizer                                                                                                | 0.13.0      |
| [`buchla-easel`](./buchla-easel/README.md)                 | Buchla and Associates (Berkeley, California) Music Easel: Model 208 Stored Program Sound Source and Model 218 Touch Activated Voltage Source (original, 1973-74) | 0.10.0      |
| [`cat`](./cat/README.md)                                   | Behringer CAT                                                                                                                                                    | 0.7.0       |
| [`crave`](./crave/README.md)                               | Behringer CRAVE                                                                                                                                                  | 0.13.0      |
| [`crema`](./crema/README.md)                               | Waldorf Crema Ensemble                                                                                                                                           | 0.13.0      |
| [`cs-80`](./cs-80/README.md)                               | Yamaha CS-80 Polyphonic Synthesizer                                                                                                                              | 0.13.0      |
| [`d-mini`](./d-mini/README.md)                             | Behringer D MINI                                                                                                                                                 | 0.13.0      |
| [`dark-energy`](./dark-energy/README.md)                   | Doepfer Dark Energy                                                                                                                                              | 0.13.0      |
| [`dark-energy-ii`](./dark-energy-ii/README.md)             | Doepfer Dark Energy II                                                                                                                                           | 0.13.0      |
| [`dark-energy-iii`](./dark-energy-iii/README.md)           | Doepfer Dark Energy III                                                                                                                                          | 0.13.0      |
| [`deckards-dream`](./deckards-dream/README.md)             | Black Corporation Deckard's Dream MK2                                                                                                                            | 0.13.0      |
| [`deepmind-12d`](./deepmind-12d/README.md)                 | Behringer DeepMind 12D                                                                                                                                           | 0.7.0       |
| [`dfam`](./dfam/README.md)                                 | Moog DFAM (Drummer From Another Mother)                                                                                                                          | 0.13.0      |
| [`donner-b1`](./donner-b1/README.md)                       | Donner Essential B1 Analog Bass Sequencer                                                                                                                        | 0.11.0      |
| [`e7`](./e7/README.md)                                     | GS Music e7 Polyphonic Analog Synthesizer                                                                                                                        | 0.12.0      |
| [`east-beast`](./east-beast/README.md)                     | Cre8audio East Beast                                                                                                                                             | 0.13.0      |
| [`edge`](./edge/README.md)                                 | Behringer EDGE                                                                                                                                                   | 0.13.0      |
| [`ems-vcs3`](./ems-vcs3/README.md)                         | EMS (Electronic Music Studios, London) VCS3 Mk 1 (Voltage Controlled Studio Mk 3)                                                                                | 0.9.0       |
| [`grandmother`](./grandmother/README.md)                   | Moog Music Grandmother                                                                                                                                           | 0.10.0      |
| [`jp-8080`](./jp-8080/README.md)                           | Roland JP-8080                                                                                                                                                   | 0.13.0      |
| [`jupiter-4`](./jupiter-4/README.md)                       | Roland Jupiter-4 Compuphonic (JP-4)                                                                                                                              | 0.10.0      |
| [`jupiter-6`](./jupiter-6/README.md)                       | Roland Jupiter-6 (JP-6) Programmable Polyphonic Synthesizer                                                                                                      | 0.10.0      |
| [`jupiter-8`](./jupiter-8/README.md)                       | Roland Jupiter-8 (JP-8) 8 Voice Polyphonic Synthesizer                                                                                                           | 0.10.0      |
| [`k2`](./k2/README.md)                                     | Behringer K-2                                                                                                                                                    | 0.5.0       |
| [`kobol`](./kobol/README.md)                               | Behringer Kobol Expander                                                                                                                                         | 0.7.0       |
| [`labyrinth`](./labyrinth/README.md)                       | Moog Labyrinth                                                                                                                                                   | 0.13.0      |
| [`malevolent`](./malevolent/README.md)                     | PWM (Paul Whittington Group) Malevolent Modular Pure Analogue Synthesiser                                                                                        | 0.13.0      |
| [`mantis`](./mantis/README.md)                             | PWM (Paul Whittington Group) Mantis Hybrid-Analogue Synthesiser                                                                                                  | 0.13.0      |
| [`matriarch`](./matriarch/README.md)                       | Moog Matriarch                                                                                                                                                   | 0.12.0      |
| [`microfreak`](./microfreak/README.md)                     | Arturia MicroFreak                                                                                                                                               | 0.13.0      |
| [`minilogue-xd`](./minilogue-xd/README.md)                 | Korg minilogue xd                                                                                                                                                | 0.12.0      |
| [`minimoog-model-d`](./minimoog-model-d/README.md)         | Moog Minimoog Model D (reissue)                                                                                                                                  | 0.13.0      |
| [`model-15`](./model-15/README.md)                         | Behringer MODEL 15 Analog Semi-Modular Synthesizer                                                                                                               | 0.10.0      |
| [`model-d`](./model-d/README.md)                           | Behringer MODEL D                                                                                                                                                | 0.1.0       |
| [`mono-lancet-15`](./mono-lancet-15/README.md)             | Vermona Mono Lancet '15                                                                                                                                          | 0.13.0      |
| [`mother-32`](./mother-32/README.md)                       | Moog Mother-32                                                                                                                                                   | 0.13.0      |
| [`perfourmer-mk2`](./perfourmer-mk2/README.md)             | Vermona PERfourMER MKII                                                                                                                                          | 0.13.0      |
| [`motor-synth-mkii`](./motor-synth-mkii/README.md)         | Gamechanger Audio MOTOR Synth MKII                                                                                                                               | 0.13.0      |
| [`ms-1`](./ms-1/README.md)                                 | Behringer MS-1                                                                                                                                                   | 0.13.0      |
| [`ms-5`](./ms-5/README.md)                                 | Behringer MS-5                                                                                                                                                   | 0.13.0      |
| [`neutron`](./neutron/README.md)                           | Behringer NEUTRON                                                                                                                                                | 0.2.0       |
| [`nymphes`](./nymphes/README.md)                           | Dreadbox Nymphes                                                                                                                                                 | 0.12.0      |
| [`oscar`](./oscar/README.md)                               | Oxford Synthesiser Company OSCar                                                                                                                                 | 0.13.0      |
| [`pearl-syncussion`](./pearl-syncussion/README.md)         | Pearl Syncussion SY-1 (Syncussion-1) control board                                                                                                               | 0.10.0      |
| [`polivoks`](./polivoks/README.md)                         | Formanta Polivoks (Поливокс) electronic music synthesizer                                                                                                        | 0.13.0      |
| [`poly-d`](./poly-d/README.md)                             | Behringer Poly D                                                                                                                                                 | 0.7.0       |
| [`pro-1`](./pro-1/README.md)                               | Behringer PRO-1                                                                                                                                                  | 0.5.0       |
| [`pro-800`](./pro-800/README.md)                           | Behringer PRO-800                                                                                                                                                | 0.7.0       |
| [`prophet-5`](./prophet-5/README.md)                       | Sequential Circuits Prophet-5 (Model 1000), Revision 3.3                                                                                                         | 0.12.0      |
| [`protein`](./protein/README.md)                           | Waldorf Protein                                                                                                                                                  | 0.13.0      |
| [`proton`](./proton/README.md)                             | Behringer PROTON                                                                                                                                                 | 0.13.0      |
| [`se-02`](./se-02/README.md)                               | Roland SE-02 (designed with Studio Electronics)                                                                                                                  | 0.13.0      |
| [`sh-09`](./sh-09/README.md)                               | Roland SH-09                                                                                                                                                     | 0.13.0      |
| [`sh-5`](./sh-5/README.md)                                 | Roland SH-5                                                                                                                                                      | 0.13.0      |
| [`sh-101`](./sh-101/README.md)                             | Roland SH-101                                                                                                                                                    | 0.13.0      |
| [`solar-42n`](./solar-42n/README.md)                       | Elta Music SOLAR 42N (spec: the original SOLAR 42 Ambient Machine)                                                                                               | 0.12.0      |
| [`sub-37`](./sub-37/README.md)                             | Moog Music Sub 37 Tribute Edition                                                                                                                                | 0.11.0      |
| [`sub-phatty`](./sub-phatty/README.md)                     | Moog Sub Phatty                                                                                                                                                  | 0.13.0      |
| [`subharmonicon`](./subharmonicon/README.md)               | Moog Music Subharmonicon                                                                                                                                         | 0.13.0      |
| [`super-gemini`](./super-gemini/README.md)                 | UDO Audio Super Gemini                                                                                                                                           | 0.13.0      |
| [`syntrx-ii`](./syntrx-ii/README.md)                       | Erica Synths SYNTRX II                                                                                                                                           | 0.12.0      |
| [`system-15`](./system-15/README.md)                       | Behringer System 15                                                                                                                                              | 0.10.0      |
| [`system-35`](./system-35/README.md)                       | Behringer System 35                                                                                                                                              | 0.10.0      |
| [`system-55`](./system-55/README.md)                       | Behringer System 55                                                                                                                                              | 0.10.0      |
| [`take-5`](./take-5/README.md)                             | Sequential Take 5                                                                                                                                                | 0.13.0      |
| [`tb-303`](./tb-303/README.md)                             | Roland TB-303 Computer Controlled Bass Line                                                                                                                      | 0.10.0      |
| [`td-3`](./td-3/README.md)                                 | Behringer TD-3 Analog Bass Line Synthesizer                                                                                                                      | 0.10.0      |
| [`teo-5`](./teo-5/README.md)                               | Oberheim TEO-5                                                                                                                                                   | 0.12.0      |
| [`transcendent-2000`](./transcendent-2000/README.md)       | Powertran Transcendent 2000                                                                                                                                      | 0.13.0      |
| [`ub-xa-d`](./ub-xa-d/README.md)                           | Behringer UB-Xa D                                                                                                                                                | 0.7.0       |
| [`wasp-deluxe`](./wasp-deluxe/README.md)                   | Behringer WASP Deluxe                                                                                                                                            | 0.7.0       |
| [`west-pest`](./west-pest/README.md)                       | Cre8audio West Pest                                                                                                                                              | 0.13.0      |

## Not in the app yet (8)

| Folder                                                             | Synth                                                                                                      | Spec schema |
| ------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------- | ----------- |
| [`behringer-bds-3`](./behringer-bds-3/README.md)                   | Behringer BDS-3 Classic 4-Channel Analog Drum Synthesizer with Special Effects Channel and Eurorack Format | 0.10.0      |
| [`behringer-jn-80`](./behringer-jn-80/README.md)                   | Behringer JN-80 Classic Analog 8-Voice Programmable Polyphonic Synth                                       | 0.12.0      |
| [`morphor-echon-6`](./morphor-echon-6/README.md)                   | Morphor ECHON 6                                                                                            | 0.12.0      |
| [`novation-bass-station-ii`](./novation-bass-station-ii/README.md) | Novation Bass Station II                                                                                   | 0.11.0      |
| [`novation-peak`](./novation-peak/README.md)                       | Novation Peak                                                                                              | 0.12.0      |
| [`sequential-fourm`](./sequential-fourm/README.md)                 | Sequential Fourm                                                                                           | 0.12.0      |
| [`udo-audio-super-6`](./udo-audio-super-6/README.md)               | UDO Audio Super 6                                                                                          | 0.12.0      |
| [`yamaha-dx7`](./yamaha-dx7/README.md)                             | Yamaha DX7 Digital Programmable Algorithm Synthesizer                                                      | 0.11.0      |

## Not synths

- [`_shared`](./_shared/README.md): older schemas, validators and download packs.
- [`_other`](./_other/README.md): the electronics component data model.
