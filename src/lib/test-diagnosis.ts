import type {
  DataFile,
  DataInterpretation,
  DiagnosedProblem,
  PossibleSolution,
} from "@/types/diagnosis";

export const TEST_DIAGNOSIS_PROTOCOL_TEXT =
  "By: H M Arif Ullah, PhD student\n\nRNA extraction protocol\n\nTissue or cell suspension keep in RT 5 min\n\nAdd chloroform 200 uL > vortex > leave at RT 15 min\n\nCentrifuge at 12000 rpm, 15 min at 4C\n\nCollect the supernatant (upper phase) in e-tube\n\nMixing with isopropyl alcohol (2-propanol) 500 uL > vortex\n\nLeave at RT 10 min (optional)\n\nCentrifuge at 12000 rpm, 10 min at 4C\n\nRemove the supernatant and keep RNA pellet(bottom part, white color)\n\nWash the residue (RNA pellet) with 75% EtOH 1 mL > vortex\n\nCentrifuge at 7500 rpm, 5 min at 4C > remove the EtOH\n\nAir dry for 3-5 min > add 20 uL RNAse water\n\n Heat at 60C for 10 min > taking 2 uL sample measure RNA concentration\n\n RNA sample keep at -70C";

export const TEST_DIAGNOSIS_EXPERIMENT_SUMMARY =
  "I ran this RNA extraction on mouse cortex tissue (roughly 30mg per sample). I used TRIzol and followed the protocol above. My NanoDrop readings came back with really low concentrations for most samples and the 260/280 ratios are off. Sample 3 seemed OK-ish but the rest are bad. I also noticed sample 5 had a yellowish pellet instead of the usual white. I'm worried the RNA is degraded or contaminated with phenol. I need at least 500 ng of total RNA for downstream RT-qPCR.";

export const TEST_DIAGNOSIS_DATA_FILES: DataFile[] = [
  {
    name: "nanodrop_results.csv",
    type: "table",
    content: [
      "Sample,Nucleic Acid Conc. (ng/uL),A260,A280,260/280,260/230,Sample Type",
      "Sample_1_cortex,18.4,0.368,0.227,1.62,0.41,RNA",
      "Sample_2_cortex,12.1,0.242,0.158,1.53,0.38,RNA",
      "Sample_3_cortex,156.3,3.126,1.563,2.00,1.89,RNA",
      "Sample_4_cortex,8.7,0.174,0.098,1.78,0.29,RNA",
      "Sample_5_cortex,45.2,0.904,0.502,1.80,0.52,RNA",
      "Sample_6_cortex,5.3,0.106,0.071,1.49,0.22,RNA",
    ].join("\n"),
  },
];

export const TEST_DIAGNOSIS_DATA_INTERPRETATIONS: DataInterpretation[] = [
  {
    file: "nanodrop_results.csv",
    summary:
      "NanoDrop results for 6 RNA samples from mouse cortex tissue. Only Sample 3 has acceptable yield (156.3 ng/uL) and purity (260/280 = 2.00, 260/230 = 1.89). The remaining 5 samples show very low concentrations (5.3-45.2 ng/uL) with poor 260/280 ratios (1.49-1.80) and critically low 260/230 ratios (0.22-0.52), indicating significant contamination.",
    concerns: [
      "5 out of 6 samples have concentrations below 50 ng/uL — insufficient for most RT-qPCR workflows requiring 500 ng total input",
      "260/280 ratios below 1.8 in samples 1, 2, and 6 suggest protein or phenol contamination",
      "260/230 ratios are critically low (0.22-0.52) in all samples except Sample 3 — strong indicator of residual guanidinium thiocyanate, phenol, or ethanol carryover from TRIzol extraction",
      "Sample 6 at 5.3 ng/uL is essentially a failed extraction",
      "The wide variation between Sample 3 (156.3 ng/uL) and the rest suggests inconsistent technique rather than a systematic reagent issue",
    ],
  },
];

export const TEST_DIAGNOSIS_PROBLEMS: DiagnosedProblem[] = [
  {
    title: "Severe guanidinium/phenol carryover contamination",
    evidence:
      "260/230 ratios range from 0.22 to 0.52 in 5/6 samples (acceptable is >1.8). This is the hallmark signature of TRIzol/guanidinium thiocyanate or phenol contamination carried through the extraction.",
    likelyCause:
      "During phase separation (step 3-4), the aqueous phase was not collected cleanly — likely disturbed the interphase or took some of the organic phase. The protocol says to collect the 'supernatant (upper phase)' but doesn't warn about leaving a safety margin above the interphase.",
    severity: "high",
    relatedProtocolStep: 4,
  },
  {
    title: "Very low RNA yield in most samples",
    evidence:
      "5/6 samples yielded 5.3-45.2 ng/uL in 20 uL (total RNA: 106 ng to 904 ng). For 30 mg mouse cortex tissue with TRIzol, expected yield is typically 5-15 ug total RNA. Actual yields are 10-50x lower than expected.",
    likelyCause:
      "Multiple factors: (1) The protocol omits the initial TRIzol homogenisation step — without adequate tissue disruption, RNA is not fully released. (2) The 75% EtOH wash with vortexing (step 9) may dislodge and lose the small RNA pellet. (3) Air drying for only 3-5 min may leave residual ethanol that interferes with resuspension.",
    severity: "high",
    relatedProtocolStep: 1,
  },
  {
    title: "Inconsistent results across samples",
    evidence:
      "Sample 3 yielded 156.3 ng/uL with good purity (260/280=2.00, 260/230=1.89) while other samples from the same tissue type were 10-30x lower with poor purity. This rules out a systematic reagent or kit problem.",
    likelyCause:
      "Technique variation in the aqueous phase collection step. Sample 3 likely had a clean collection avoiding the interphase, while others were contaminated. Without a standardised pipetting approach and clear visual guidance, results depend on operator judgement.",
    severity: "medium",
    relatedProtocolStep: 4,
  },
  {
    title: "Potential RNA degradation from heating step",
    evidence:
      "The protocol heats RNA at 60C for 10 minutes after resuspension. While brief heating can help dissolve the pellet, 60C for 10 minutes is excessive and may partially degrade RNA, especially if RNase contamination is present.",
    likelyCause:
      "60C for 10 minutes is longer than recommended. Standard practice is 55-60C for 5 minutes maximum, or simply letting the pellet dissolve at room temperature for 10 minutes with gentle pipetting.",
    severity: "medium",
    relatedProtocolStep: 11,
  },
  {
    title: "Sample 5 shows possible genomic DNA contamination",
    evidence:
      "Sample 5 has a yellowish pellet (noted by researcher) and an intermediate concentration of 45.2 ng/uL with 260/280=1.80 but very low 260/230=0.52. A yellowish pellet after TRIzol extraction typically indicates genomic DNA co-precipitation or incomplete phase separation.",
    likelyCause:
      "The interphase (containing DNA) was disturbed during aqueous phase collection. The yellowish colour is characteristic of DNA and protein contamination in the RNA pellet. No DNase treatment step is included in the protocol.",
    severity: "medium",
    relatedProtocolStep: 4,
  },
];

export const TEST_DIAGNOSIS_SOLUTIONS: PossibleSolution[] = [
  {
    problem: "Guanidinium/phenol carryover contamination (low 260/230)",
    solutions: [
      "When collecting the aqueous phase after chloroform separation, leave a 2-3mm safety margin above the interphase — do NOT try to collect every last drop of the aqueous layer",
      "Perform a second chloroform extraction: add another 200 uL chloroform to the collected aqueous phase, vortex, centrifuge again, and collect the upper phase",
      "Add a second 75% ethanol wash step to better remove residual guanidinium salts",
      "Consider using an RNA cleanup column (e.g. Qiagen RNeasy MinElute) as a polishing step after TRIzol extraction if 260/230 remains low",
    ],
    protocolChanges:
      "Add after step 4: 'Perform a second chloroform extraction by adding 200 uL chloroform to collected aqueous phase, vortex 15s, centrifuge 12000 rpm 10 min 4C, collect upper phase leaving 2-3mm above interphase.' Add a second ethanol wash after step 9.",
  },
  {
    problem: "Very low RNA yield",
    solutions: [
      "Add a proper homogenisation step: for 30mg tissue, add 1 mL TRIzol and homogenise with a rotor-stator homogeniser or pass through a 20G needle 10x until no visible tissue remains",
      "After adding TRIzol, incubate at RT for 5 minutes to ensure complete dissociation of nucleoprotein complexes — the current protocol has this step but the homogenisation is missing",
      "Do NOT vortex during the ethanol wash — instead, gently invert the tube 3-4 times to avoid dislodging the pellet",
      "After the final ethanol wash, briefly pulse-spin and carefully remove residual ethanol with a fine pipette tip before air drying",
    ],
    protocolChanges:
      "Add as new step 1: 'Homogenise tissue in 1 mL TRIzol using a rotor-stator homogeniser (30s) or by passing through a 20G needle 10x. Tissue should be fully disrupted with no visible pieces remaining.' Change step 9 from 'vortex' to 'gently invert tube 3-4 times'.",
  },
  {
    problem: "Potential RNA degradation from excessive heating",
    solutions: [
      "Reduce heating to 55C for 5 minutes, or dissolve pellet at RT for 10 minutes with gentle pipetting every 2-3 minutes",
      "If the pellet is difficult to dissolve, it may be over-dried — reduce air drying to 2-3 minutes (the pellet should appear translucent, not white and cracked)",
      "Ensure all labware and surfaces are RNase-free — wipe bench and pipettes with RNaseZap before starting",
    ],
    protocolChanges:
      "Change step 11 from 'Heat at 60C for 10 min' to 'Incubate at 55C for 5 min, then gently pipette up and down 10x to fully dissolve pellet'. Change air dry from '3-5 min' to '2-3 min (pellet should appear translucent, not white/cracked)'.",
  },
  {
    problem: "Genomic DNA contamination in Sample 5",
    solutions: [
      "Add an on-column or in-solution DNase I treatment step after RNA resuspension (e.g. TURBO DNase, 2U per sample, 37C for 30 min, then inactivate)",
      "Be more careful during aqueous phase collection — the interphase contains genomic DNA and protein; never pipette into or through it",
      "If working with tissues where DNA contamination is a concern, consider using TRIzol with a Phase Lock Gel tube which physically separates the phases",
    ],
    protocolChanges:
      "Add after step 12: 'Treat with DNase I (e.g. TURBO DNase, 2U) at 37C for 30 min. Inactivate per kit instructions or re-extract with phenol-chloroform.' Consider using Phase Lock Gel tubes for the chloroform separation step.",
  },
];

export const TEST_DIAGNOSIS_UPDATED_PROTOCOL = `# Revised TRIzol RNA Extraction Protocol
*Based on troubleshooting of original protocol by H M Arif Ullah*

## Materials needed
- TRIzol Reagent (Invitrogen, cat# 15596026)
- Chloroform (molecular biology grade)
- Isopropanol (2-propanol)
- 75% Ethanol (made with DEPC-treated or nuclease-free water)
- RNase-free water
- RNaseZap or equivalent surface decontaminant
- Rotor-stator homogeniser or 20G needles with syringes
- **Optional:** Phase Lock Gel Heavy tubes, TURBO DNase kit

## Protocol

### Preparation
- Wipe bench, pipettes, and tube racks with RNaseZap
- Pre-chill centrifuge to 4°C
- Label all tubes with RNase-free markers

### Extraction

1. **Homogenise tissue** in 1 mL TRIzol per 30 mg tissue using a rotor-stator homogeniser (30 seconds) or by passing through a 20G needle 10x. *No visible tissue pieces should remain.* **[NEW STEP]**

2. Incubate homogenate at **RT for 5 min** to allow complete dissociation of nucleoprotein complexes.

3. Add **200 µL chloroform**, cap tightly, and shake vigorously by hand for 15 seconds. Incubate at **RT for 3 min** (reduced from 15 min — 2-3 min is sufficient and reduces degradation risk). **[CHANGED: reduced incubation]**

4. Centrifuge at **12,000 × g for 15 min at 4°C**. *(Note: 12,000 rpm ≠ 12,000 × g — check your rotor; for most microcentrifuges 12,000 rpm ≈ 13,000-15,000 × g)*

5. **Carefully** transfer the **upper aqueous phase** to a new tube, leaving a **2-3 mm margin above the interphase**. Do NOT disturb the white interphase. *Expect to recover ~500 µL from 1 mL TRIzol.* **[CHANGED: added safety margin]**

6. **Second chloroform extraction** *(new step)*: Add 200 µL chloroform to the collected aqueous phase. Shake 15 seconds, centrifuge at 12,000 × g for 10 min at 4°C. Collect upper phase. **[NEW STEP — removes residual phenol/guanidinium]**

7. Add **500 µL isopropanol** to the aqueous phase. Mix by **gently inverting** 8-10 times (do not vortex). Incubate at **RT for 10 min**. *For low-input samples, incubate at -20°C for 1 hour or overnight to improve precipitation.*

8. Centrifuge at **12,000 × g for 10 min at 4°C**. The RNA pellet should be visible as a small white/translucent gel-like spot.

9. Carefully remove the supernatant without disturbing the pellet.

10. **First wash**: Add **1 mL 75% ethanol**. **Gently invert** the tube 3-4 times (do NOT vortex — this can dislodge small pellets). **[CHANGED: no vortexing]**

11. Centrifuge at **7,500 × g for 5 min at 4°C**. Remove ethanol.

12. **Second wash** *(new step)*: Repeat ethanol wash — add 1 mL 75% ethanol, gently invert, centrifuge, remove ethanol. **[NEW STEP]**

13. Pulse-spin briefly, then remove residual ethanol with a fine (10 µL) pipette tip. **[NEW STEP]**

14. Air dry for **2-3 min** only. The pellet should look **translucent**, not white and cracked. Over-drying makes resuspension difficult. **[CHANGED: reduced time, added visual guide]**

15. Add **20 µL RNase-free water**. Incubate at **55°C for 5 min**, then gently pipette up and down 10x to dissolve. **[CHANGED: reduced from 60°C/10 min]**

16. **Optional DNase treatment**: Add 2U TURBO DNase, incubate at 37°C for 30 min, inactivate per kit instructions. **[NEW STEP]**

17. Take 2 µL for NanoDrop measurement. Expected results:
    - Concentration: **250-750 ng/µL** (5-15 µg total from 30 mg cortex)
    - 260/280: **1.9-2.1** (pure RNA)
    - 260/230: **>1.8** (no guanidinium/phenol carryover)

18. Aliquot remaining RNA to avoid freeze-thaw cycles. Store at **-80°C**.

---

### Key changes from original protocol
| Issue | Original | Revised |
|-------|----------|---------|
| No homogenisation | Missing | Added rotor-stator / needle step |
| Single chloroform extraction | 1x | 2x (removes phenol carryover) |
| Chloroform incubation | 15 min | 3 min |
| Ethanol wash vortexing | Vortex | Gentle inversion only |
| Single ethanol wash | 1x | 2x |
| Heating for resuspension | 60°C, 10 min | 55°C, 5 min |
| Air dry time | 3-5 min | 2-3 min with visual check |
| DNase treatment | None | Optional TURBO DNase step |
`;

export const TEST_DIAGNOSIS_FOLLOW_UP_QUESTIONS = [
  "How did you homogenise the tissue before adding TRIzol? Did you use a homogeniser, needle, or just pipetting?",
  "Were all 6 samples processed at the same time, or in batches? This could explain why Sample 3 was different.",
  "How long were the samples sitting between tissue collection and TRIzol addition? RNA degrades rapidly in unfixed tissue.",
  "Did you notice any colour in the aqueous phase after chloroform separation? A pink/red tinge indicates phenol contamination.",
  "What centrifuge and rotor are you using? 12,000 rpm can mean different g-forces depending on the rotor radius.",
];
