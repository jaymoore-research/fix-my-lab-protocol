import type { AnalysisResult } from "@/types/analysis";
import type { PotentialIssuesResult } from "@/app/api/potential-issues/route";
import type { ChaseEmail } from "@/app/api/chase-for-me/route";

export const PROBE_SEQ_V4_TEXT = "Probe-Seq \n\nProtocol from Amamoto et al, 2020.\n\n\n\nReagents\n\nUltraPure Water (Thermo Fisher Scientific, catalog number: 10977015 ). Store at RT\n\n10x PBS (Thermo Fisher Scientific, catalog number: AM9624 ). Store at RT \n\nBSA (MilliporeSigma, catalog number: A9418 ). Store at 4 °C \n\n20x SSC (Thermo Fisher Scientific, catalog number: 15557044 ). Store at RT \n\nDeionized formamide (MilliporeSigma, catalog number: S4117 ). \n\nAliquot and store at -20 °C. Do not thaw and refreeze.\n\nDextran sulfate sodium salt (MilliporeSigma, catalog number: D8906 ). Store powder at 4 °C\n\nTo make a 50% solution, dissolve 5 g of powdered dextran sulfate in 8 ml of UltraPure water overnight, then bring total volume to 10 ml. Store 50% dextran sulfate at -20 °C \n\nRNasin Plus (Promega, catalog number: N2615 ). Store at -20 °C\n\n\n\nEquipment\n\nHybridization oven\n\nCentrifuge\n\nFACS machine\n\nThermal cycler\n\n5 ml round-bottom polysterene test tube with 35 µm cell strainer cap (Corning, catalog number: 352235 ). Store at RT. (i.e. FACS cell strainer tube)\n\n\n\nAim: To label and isolate specific cell populations using SABER-FISH for RNA markers and FACS, respectively, for subsequent profiling.\n\n\n\nProtocol\n\nProbe-Seq Day 1 (following nuclei isolation)\n\nPrepare all solutions\n\nEnsure RNasin is added to all solutions: Add 1 µl of RNasin Plus for every 1 ml of every solution used. Incubate for at least 10 min with the RNasin before use.\n\n40% wHyb (warm 500 µl per sample) and Probe Mix should be warmed to 43 °C. \n\nMake Probe mix fresh from stored (-20°C) probe set + Hyb1. \n\nPer pellet: \n\n500 µl 40% wHyb, 0.5 µl RNasin.\n\n100 µl Probe mix, 0.1 µl RNasin.\n\n\n\n40% wHyb20x SSC                                      2.5 mlUltraPure Water                          12.5 mlDeionized formamide                  10 mlTotal Volume                               25 mlStore at -20 °C. This solution should not freeze at -20 °C.500 µl for each pellet (50 experiments) Note: Compared to the original SABER-FISH paper (Kishi et al., 2019), these solutions do not contain Tween-20. This is because we have found that Tween-20 causes clumping in dissociated cells. \n\nHyb120x SSC                       \t1 mlUltraPure Water             \t1 ml\tDeionized formamide     \t4 ml\t50% Dextran sulfate       \t2 mlTotal Volume                   \t8 mlStore aliquots of 120 µl at -20 °C. This solution should not freeze at -20 °C \n\nProbe MixHyb1                               \t96 µlPurified Probe set          \t1 µgUltraPure Water              \tup to 120 µlPre-warm to 43 °C before use100 µl for each pelletNotes:\n\nIncreasing the amount of purified probe set to 2 µg has shown to increase fluorescence intensity. It is unclear if, with 2 µg, a point of saturation has been achieved. Therefore, more probe set may improve fluorescence intensity. \n\nThe total volume of purified probe sets cannot exceed 24 µl.\n\n\n\nProbe Hybridization (~1 h)\n\nRemove supernatant. Add 500 µl of pre-warmed (43 °C) 40% wHyb. Resuspend. Incubate for at least 30 min at 43 °C in the oven (or water bath but this was not tested).\n\nCell pellet becomes transparent.\n\nSpin 2,000 x g for 5 min at RT.\n\nWhen changing liquids, it is critical to perform every step quickly to minimize change in temperature. Ideally, the oven and the centrifuge are close together. \n\nRemove supernatant. Add 100 µl of pre-warmed (43 °C) Probe Mix. Incubate for at least 16 h (16-24 h) at 43 °C in the oven.\n\n\n\nProbe-Seq Day 2 \n\nPrepare all solutions\n\nEnsure RNasin is added to all solutions.\n\n30 min before starting, warm the 40% wHyb (1 ml/sample) and 2x SSC (1 ml/sample) to 43 °C. \n\nAnother oven should be set to 37 °C for the fluorescent oligo hybridization and washes. Warm the Fluorescent Oligo Mix and PBS (1.5 ml/sample) to 37 °C.\n\nPer sample:\n\nMake Fluorescent oligo mix fresh?\n\nPre-warm to 43°C: (1 µl RNasin) 1 ml 40% wHyb, (1 µl RNasin) 1 ml 2x SSC\n\nPre-warm to 37°C: (1.5 µl RNasin) 1.5 ml PBS, (0.1 µl RNasin) 100 µl Fluorescent oligo mix\n\n\n\n40% wHyb (from Day 1)\n\nFluorescent Oligo MixPBS                                                     100 µl10 µM Fluorescent oligo                      2 µl (each)Pre-warm to 37 °C before use\n\n\n\nFACS Collection Solution (1% BSA/PBS)BSA                                       10 mgPBS                                       1,000 µl Total Volume                         1,000 µlMake fresh before experiment 500 µl per population in collection tube.\n\n\n\nFluorescent oligo hybridization (~2 h)\n\nAdd 500 µl of pre-warmed (43 °C) 40% wHyb. Spin 2,000 x g for 5 min at RT.\n\nThe pellet might become transparent after incubation in the 40% wHyb.\n\nRemove supernatant. Add 500 µl of pre-warmed (43 °C) 40% wHyb. Incubate for 15 min at 43 °C.\n\nSpin 2,000 x g for 5 min at RT.\n\nRemove supernatant. Add 1 ml of pre-warmed (43 °C) 2x SSC. Incubate for 5 min at 43 °C.\n\nSpin 2,000 x g for 5 min at RT.\n\nRemove supernatant. Add 500 µl of pre-warmed (37 °C) PBS.\n\nSpin 2,000 x g for 5 min at RT.\n\nRemove supernatant. Add 100 µl of pre-warmed (37 °C) Fluorescent Oligo Mix. Incubate for 10 min at 37 °C.\n\nAdd 500 µl of pre-warmed (37 °C) PBS. Spin 2,000 x g for 5 min at RT.\n\nRemove supernatant. Add 500 µl of pre-warmed (37 °C) PBS. Incubate for 5 min at 37 °C.\n\nSpin 2,000 x g for 5 min at RT.\n\nBefore resuspending, pipette up and down with FACS Collection Solution (BSA/PBS) to coat the inside of the pipette tip with BSA to help minimize cells sticking inside the pipette tip.\n\nTrue positive check: proceed to immunostaining with NeuN.\n\n\n\nResuspend in 500-1,000 µl of PBS depending on the number of cells. Keep tubes on ice.\n\nFilter into FACS cell strainer tube and proceed to FACS.\n\nFor FACS, prepare microcentrifuge tubes with 500 µl of FACS Collection Solution per population.\n\n\n\nFACS (~30 min for 1 million cells)\n\nGate the 2N single cell peak first based on Hoechst histogram. Make sure to NOT include doublets. You can also gate based on FSC/SSC for cells vs. debris, but this step is likely unnecessary as debris will be negative for Hoechst. \n\nGate using a 2D plot (one axis being the fluorescent channel of interest and another axis that is empty) with appropriate wavelengths to identify the population of interest. The negative population will likely run diagonal. The positive population will be left- or right-shifted compared to the diagonal events (i.e., the Vsx2+ cells). Often, the separation will not be as obvious as GFP or well characterized cell surface markers. Thus, it’s a good idea to run a negative control (fluorescent oligo only control). \n\nFACS isolated cells are sorted into FACS Collection Solution in a microcentrifuge tube (start with 500 µl per population already in the tube) and kept at 4 °C. Proceed immediately.\n\n";

export const PROBE_SEQ_V4_ANALYSIS: AnalysisResult = {
  "protocolTitle": "Probe-Seq: SABER-FISH RNA Labeling and FACS Isolation",
  "summary": "A protocol for labeling and isolating specific cell populations using SABER-FISH for RNA markers followed by fluorescence-activated cell sorting (FACS) for subsequent cellular profiling.",
  "steps": [
    {
      "number": 1,
      "description": "Prepare hybridization solutions (40% wHyb, Hyb1, Probe Mix) with RNasin and warm to 43°C",
      "duration": "10 min minimum incubation with RNasin",
      "temperature": "43°C",
      "reagents": [
        "40% wHyb",
        "Hyb1",
        "Probe Mix",
        "RNasin Plus",
        "20x SSC",
        "UltraPure Water",
        "Deionized formamide",
        "50% Dextran sulfate",
        "Purified Probe set"
      ]
    },
    {
      "number": 2,
      "description": "Initial probe hybridization - resuspend cell pellet in pre-warmed 40% wHyb",
      "duration": "30 min minimum",
      "temperature": "43°C",
      "reagents": [
        "40% wHyb"
      ]
    },
    {
      "number": 3,
      "description": "Centrifuge and add Probe Mix for overnight hybridization",
      "duration": "16-24 hours",
      "temperature": "43°C",
      "reagents": [
        "Probe Mix"
      ]
    },
    {
      "number": 4,
      "description": "Prepare fluorescent oligo solutions and warm ovens (Day 2)",
      "duration": "30 min",
      "temperature": "43°C and 37°C",
      "reagents": [
        "40% wHyb",
        "2x SSC",
        "Fluorescent Oligo Mix",
        "PBS",
        "RNasin Plus"
      ]
    },
    {
      "number": 5,
      "description": "Fluorescent oligo hybridization with sequential washes",
      "duration": "~2 hours",
      "temperature": "43°C then 37°C",
      "reagents": [
        "40% wHyb",
        "2x SSC",
        "PBS",
        "Fluorescent Oligo Mix",
        "10 µM Fluorescent oligo"
      ]
    },
    {
      "number": 6,
      "description": "Prepare cells for FACS - resuspend and filter",
      "temperature": "4°C (on ice)",
      "reagents": [
        "PBS",
        "FACS Collection Solution"
      ]
    },
    {
      "number": 7,
      "description": "FACS sorting and collection",
      "duration": "~30 min for 1 million cells",
      "temperature": "4°C",
      "reagents": [
        "FACS Collection Solution"
      ]
    }
  ],
  "issues": [
    {
      "severity": "critical",
      "step": 1,
      "description": "Missing 2x SSC buffer preparation recipe despite being used in Day 2",
      "suggestion": "Add recipe for 2x SSC buffer preparation from 20x SSC stock",
      "excerpt": "2x SSC (1 ml/sample) to 43 °C",
      "replacement": "2x SSC (prepare by diluting 20x SSC stock 1:10 with UltraPure Water, 1 ml/sample) to 43 °C"
    },
    {
      "severity": "warning",
      "step": 4,
      "description": "Unclear instruction about making fluorescent oligo mix fresh",
      "suggestion": "Clarify whether fluorescent oligo mix should be made fresh and provide reasoning",
      "excerpt": "Make Fluorescent oligo mix fresh?",
      "replacement": "Make Fluorescent oligo mix fresh to ensure optimal fluorescence intensity"
    },
    {
      "severity": "warning",
      "step": 5,
      "description": "Vague timing for some incubation steps",
      "suggestion": "Specify exact timing for all incubation steps",
      "excerpt": "Incubate for 5 min at 43 °C",
      "replacement": "Incubate for exactly 5 min at 43 °C"
    },
    {
      "severity": "info",
      "step": 7,
      "description": "Missing negative control details",
      "suggestion": "Provide more specific guidance on negative control preparation and expected results",
      "excerpt": "it's a good idea to run a negative control (fluorescent oligo only control)",
      "replacement": "Include a negative control sample processed identically but with fluorescent oligo only (no probe set) to establish background fluorescence baseline"
    },
    {
      "severity": "warning",
      "step": 6,
      "description": "Safety consideration for BSA pipette coating not clearly emphasized",
      "suggestion": "Add this as a critical step to prevent cell loss",
      "excerpt": "pipette up and down with FACS Collection Solution (BSA/PBS) to coat the inside of the pipette tip",
      "replacement": "**Critical**: Pre-coat pipette tips by pipetting FACS Collection Solution (BSA/PBS) up and down several times before cell handling to prevent cell adhesion and loss"
    }
  ],
  "optimizations": [
    {
      "step": 1,
      "description": "Consider increasing probe concentration based on author's note",
      "impact": "May improve fluorescence intensity and signal-to-noise ratio",
      "excerpt": "Increasing the amount of purified probe set to 2 µg has shown to increase fluorescence intensity",
      "replacement": "Use 2 µg purified probe set per sample (or test higher concentrations up to the 24 µl volume limit) to maximize fluorescence intensity"
    },
    {
      "step": 5,
      "description": "Add quality control checkpoint",
      "impact": "Allows troubleshooting before proceeding to expensive FACS step",
      "excerpt": "True positive check: proceed to immunostaining with NeuN",
      "replacement": "**Quality Control Checkpoint**: Perform true positive check by immunostaining a small aliquot with NeuN or examine fluorescence under microscope before proceeding to FACS"
    },
    {
      "step": 7,
      "description": "Provide more specific gating strategy guidance",
      "impact": "Improves reproducibility and success rate of cell sorting",
      "excerpt": "Gate using a 2D plot (one axis being the fluorescent channel of interest and another axis that is empty)",
      "replacement": "Gate using a 2D plot with fluorescent channel of interest on x-axis and SSC-A or an empty channel on y-axis. Set gates based on negative control to distinguish true positive from autofluorescence"
    },
    {
      "description": "Add equipment warm-up time recommendations",
      "impact": "Ensures proper temperature stability during critical steps"
    }
  ],
  "improvedProtocol": "# Probe-Seq: SABER-FISH RNA Labeling and FACS Isolation\n\n**Protocol adapted from Amamoto et al, 2020**\n\n## Aim\nTo label and isolate specific cell populations using SABER-FISH for RNA markers and FACS, respectively, for subsequent profiling.\n\n## Equipment Setup\n- Pre-warm hybridization oven to **43°C** (allow 30 min for stabilization)\n- Set second oven to **37°C** for Day 2 steps\n- Ensure centrifuge and ovens are positioned close together\n- Prepare FACS machine and collection setup\n\n## Day 1: Probe Hybridization\n\n### Solution Preparation\n\n**Critical**: Add **1 µl RNasin Plus per 1 ml** to ALL solutions. Incubate **≥10 min** before use.\n\n#### 40% wHyb (25 ml total, store at -20°C)\n- **2.5 ml** 20x SSC\n- **12.5 ml** UltraPure Water  \n- **10 ml** Deionized formamide\n\n#### Hyb1 (8 ml total, aliquot 120 µl at -20°C)\n- **1 ml** 20x SSC\n- **1 ml** UltraPure Water\n- **4 ml** Deionized formamide\n- **2 ml** 50% Dextran sulfate\n\n#### 2x SSC Buffer\n- Dilute 20x SSC stock **1:10** with UltraPure Water\n- Store at room temperature\n\n#### Probe Mix (prepare fresh, 120 µl total)\n- **96 µl** Hyb1\n- **2 µg** Purified Probe set (recommended, up to 24 µl max)\n- UltraPure Water to **120 µl** total\n\n**Per sample requirements:**\n- **500 µl** 40% wHyb + **0.5 µl** RNasin\n- **100 µl** Probe mix + **0.1 µl** RNasin\n\n### Hybridization Steps\n\n1. **Initial Hybridization** (**30+ min, 43°C**)\n   - Remove supernatant from cell pellet\n   - Add **500 µl** pre-warmed (**43°C**) 40% wHyb\n   - Resuspend thoroughly\n   - Incubate **≥30 min at 43°C**\n   - *Note: Cell pellet becomes transparent*\n\n2. **Probe Addition** (**16-24 hrs, 43°C**)\n   - Centrifuge **2,000 × g, 5 min, RT**\n   - **Work quickly** to maintain temperature\n   - Remove supernatant\n   - Add **100 µl** pre-warmed (**43°C**) Probe Mix\n   - Incubate **16-24 hrs at 43°C**\n\n## Day 2: Fluorescent Labeling and FACS\n\n### Solution Preparation (30 min before starting)\n\n**Add RNasin to all solutions as above**\n\nPre-warm to **43°C**:\n- **1 ml** 40% wHyb + **1 µl** RNasin per sample\n- **1 ml** 2x SSC + **1 µl** RNasin per sample\n\nPre-warm to **37°C**:\n- **1.5 ml** PBS + **1.5 µl** RNasin per sample\n- **100 µl** Fluorescent oligo mix + **0.1 µl** RNasin per sample\n\n#### Fluorescent Oligo Mix (prepare fresh)\n- **100 µl** PBS\n- **2 µl each** 10 µM Fluorescent oligo\n\n#### FACS Collection Solution (1% BSA/PBS)\n- **10 mg** BSA\n- **1,000 µl** PBS\n- Prepare fresh, **500 µl per collection tube**\n\n### Fluorescent Labeling Steps (~2 hours)\n\n3. **Buffer Exchange**\n   - Add **500 µl** pre-warmed (**43°C**) 40% wHyb\n   - Centrifuge **2,000 × g, 5 min, RT**\n   - Remove supernatant\n   - Add **500 µl** pre-warmed (**43°C**) 40% wHyb\n   - Incubate **15 min at 43°C**\n   - Centrifuge **2,000 × g, 5 min, RT**\n\n4. **SSC Wash**\n   - Remove supernatant\n   - Add **1 ml** pre-warmed (**43°C**) 2x SSC\n   - Incubate **5 min at 43°C**\n   - Centrifuge **2,000 × g, 5 min, RT**\n\n5. **PBS Equilibration**\n   - Remove supernatant\n   - Add **500 µl** pre-warmed (**37°C**) PBS\n   - Centrifuge **2,000 × g, 5 min, RT**\n\n6. **Fluorescent Oligo Hybridization**\n   - Remove supernatant\n   - Add **100 µl** pre-warmed (**37°C**) Fluorescent Oligo Mix\n   - Incubate **10 min at 37°C**\n\n7. **Final Washes**\n   - Add **500 µl** pre-warmed (**37°C**) PBS\n   - Centrifuge **2,000 × g, 5 min, RT**\n   - Remove supernatant\n   - Add **500 µl** pre-warmed (**37°C**) PBS\n   - Incubate **5 min at 37°C**\n   - Centrifuge **2,000 × g, 5 min, RT**\n\n8. **Cell Preparation for FACS**\n   - **Critical**: Pre-coat pipette tips with FACS Collection Solution\n   - Remove supernatant\n   - Resuspend in **500-1,000 µl** PBS (based on cell count)\n   - Keep on **ice**\n   - Filter through FACS cell strainer tube\n\n### **Quality Control Checkpoint**\nPerform true positive check by immunostaining small aliquot with NeuN or examine under fluorescence microscope before FACS.\n\n## FACS Sorting (~30 min per million cells)\n\n### Gating Strategy\n1. **Primary Gate**: Hoechst histogram for 2N single cells (exclude doublets)\n2. **Secondary Gate**: FSC/SSC if needed to exclude debris\n3. **Fluorescence Gate**: 2D plot with target fluorescent channel vs. SSC-A or empty channel\n   - Use negative control to set baseline\n   - Positive cells will shift from diagonal distribution\n\n### Collection\n- Sort into microcentrifuge tubes containing **500 µl** FACS Collection Solution\n- Maintain at **4°C** throughout\n- Process immediately after sorting\n\n## Notes\n- Solutions containing formamide will not freeze at -20°C\n- Tween-20 omitted to prevent cell clumping\n- Work quickly during temperature transitions\n- Include fluorescent oligo-only negative control",
  "references": [
    {
      "title": "Original SABER-FISH methodology paper",
      "relevance": "Foundational method for signal amplification by exchange reaction for fluorescence in situ hybridization",
      "protocolExcerpt": "Compared to the original SABER-FISH paper (Kishi et al., 2019)",
      "searchQuery": "SABER-FISH Kishi signal amplification exchange reaction fluorescence in situ hybridization"
    },
    {
      "title": "Probe-Seq method development and validation",
      "relevance": "Original publication describing this specific protocol combining SABER-FISH with FACS",
      "protocolExcerpt": "Protocol from Amamoto et al, 2020",
      "searchQuery": "Probe-Seq Amamoto 2020 SABER-FISH FACS RNA labeling"
    },
    {
      "title": "FACS gating strategies for fluorescent-labeled cells",
      "relevance": "Best practices for sorting cells with variable fluorescence intensity",
      "protocolExcerpt": "Often, the separation will not be as obvious as GFP or well characterized cell surface markers",
      "searchQuery": "FACS gating strategies fluorescent cells RNA FISH sorting optimization"
    },
    {
      "title": "RNase inhibitor optimization in RNA FISH protocols",
      "relevance": "Importance of RNase inhibitors in maintaining RNA integrity during hybridization",
      "protocolExcerpt": "Add 1 µl of RNasin Plus for every 1 ml of every solution used",
      "searchQuery": "RNase inhibitor RNA FISH protocols RNasin optimization"
    }
  ],
  "reagentProducts": [
    {
      "name": "UltraPure Water",
      "supplier": "Thermo Fisher Scientific",
      "catalogNumber": "10977015",
      "purpose": "Preparation of all buffers and solutions",
      "storageConditions": "RT"
    },
    {
      "name": "10x PBS",
      "supplier": "Thermo Fisher Scientific",
      "catalogNumber": "AM9624",
      "purpose": "Buffer preparation and cell washes",
      "storageConditions": "RT"
    },
    {
      "name": "BSA",
      "supplier": "MilliporeSigma",
      "catalogNumber": "A9418",
      "purpose": "FACS collection solution to prevent cell adhesion",
      "storageConditions": "4°C"
    },
    {
      "name": "20x SSC",
      "supplier": "Thermo Fisher Scientific",
      "catalogNumber": "15557044",
      "purpose": "Hybridization buffer component and washing solution",
      "storageConditions": "RT"
    },
    {
      "name": "Deionized formamide",
      "supplier": "MilliporeSigma",
      "catalogNumber": "S4117",
      "purpose": "Hybridization buffer component to reduce hybridization temperature",
      "storageConditions": "-20°C in aliquots, do not thaw and refreeze",
      "hazards": "teratogenic"
    },
    {
      "name": "Dextran sulfate sodium salt",
      "supplier": "MilliporeSigma",
      "catalogNumber": "D8906",
      "purpose": "Hybridization enhancer to increase probe binding efficiency",
      "storageConditions": "4°C (powder), -20°C (50% solution)"
    },
    {
      "name": "RNasin Plus",
      "supplier": "Promega",
      "catalogNumber": "N2615",
      "purpose": "RNase inhibitor to protect RNA during hybridization",
      "storageConditions": "-20°C"
    },
    {
      "name": "FACS cell strainer tube",
      "supplier": "Corning",
      "catalogNumber": "352235",
      "purpose": "5 ml round-bottom polystyrene test tube with 35 µm cell strainer cap for FACS sample preparation",
      "storageConditions": "RT"
    }
  ]
} as AnalysisResult;

export const PROBE_SEQ_V4_POTENTIAL_ISSUES: PotentialIssuesResult = {
  "success": true,
  "protocolType": "FISH / FACS Cell Sorting",
  "stages": [
    {
      "stage": "Nuclei/Cell Preparation & RNA Integrity",
      "issues": [
        {
          "id": "rna_deg_nuclei",
          "title": "RNA degradation during nuclei isolation",
          "description": "SABER-FISH RNA labeling depends entirely on intact target RNA. Nuclei isolation procedures involving mechanical disruption, detergents, or extended incubation times commonly cause significant RNA degradation before hybridization even begins. RNasin added downstream cannot rescue already-degraded RNA.",
          "causes": [
            "Insufficient RNase inhibitor during upstream nuclei isolation steps not covered in this protocol",
            "Nuclei isolation performed at room temperature rather than on ice",
            "Extended processing time between tissue dissociation and fixation/pelleting"
          ],
          "solutions": [
            "Verify RNA integrity of a small aliquot using Bioanalyzer or TapeStation before committing to hybridization",
            "Ensure all nuclei isolation buffers are supplemented with RNasin Plus and performed on ice",
            "Minimize time between tissue dissociation and nuclei pelleting; process samples in parallel batches rather than sequentially"
          ],
          "severity": "high",
          "searchQuery": "RNA degradation during nuclei isolation FISH single cell sequencing RIN score"
        },
        {
          "id": "fixation_over_under",
          "title": "Over- or under-fixation blocking RNA hybridization",
          "description": "Fixation crosslinks RNA in place but excessive crosslinking (over-fixation) physically blocks probe access to target sequences, while under-fixation allows RNA to leach out during washes. Both conditions produce low or absent signal that is indistinguishable without controls.",
          "causes": [
            "Paraformaldehyde concentration too high (>4%) or fixation time too long",
            "Incomplete fixation due to tissue size or cold temperatures slowing crosslinking",
            "Batch-to-batch variability in PFA stock concentration or freshness"
          ],
          "solutions": [
            "Standardize fixation to exactly 4% PFA for 15 minutes on ice and avoid extending times",
            "Use fresh PFA solution prepared from sealed ampules rather than powder dissolved in-house",
            "Include a proteinase K permeabilization step if signal is consistently low despite good RNA integrity"
          ],
          "severity": "high",
          "searchQuery": "smFISH over-fixation low signal paraformaldehyde RNA probe access"
        }
      ]
    },
    {
      "stage": "Hybridization Buffer & Probe Preparation",
      "issues": [
        {
          "id": "formamide_degradation",
          "title": "Degraded formamide causing inconsistent stringency",
          "description": "Deionized formamide degrades over time into formic acid and ammonia, shifting the effective pH and altering hybridization stringency unpredictably. This is one of the most commonly reported silent failure modes in FISH protocols — the experiment appears to proceed normally but signal-to-noise is poor or variable between experiments.",
          "causes": [
            "Formamide aliquots stored incorrectly or thawed and refrozen multiple times",
            "Opened stock bottle exposed to air and moisture over months",
            "Using formamide that was not originally deionized (incorrect product substitution)"
          ],
          "solutions": [
            "Check formamide pH with narrow-range pH strips; discard if pH is below 7.0 (should be 7.0–7.5)",
            "Prepare single-use aliquots from a fresh bottle and store at -20°C, never refreeze",
            "Verify lot numbers when ordering and use within 6 months of opening"
          ],
          "severity": "high",
          "searchQuery": "formamide degradation FISH hybridization pH formic acid signal variability"
        },
        {
          "id": "dextran_sulfate_incomplete",
          "title": "Incompletely dissolved dextran sulfate causing clumping",
          "description": "50% dextran sulfate is extremely viscous and notoriously difficult to dissolve completely. Undissolved polymer particles create localized concentration gradients in Hyb1 and cause cell or nuclei aggregation during hybridization, reducing probe access and creating false-positive spot clustering.",
          "causes": [
            "Insufficient overnight dissolving time or mixing at room temperature instead of 65°C",
            "Attempting to pipette viscous stock with standard tips causing inaccurate volumes",
            "Using dextran sulfate powder that has absorbed ambient moisture and clumped"
          ],
          "solutions": [
            "Heat dextran sulfate solution to 65°C with periodic vortexing to ensure complete dissolution before bringing to final volume",
            "Use wide-bore pipette tips or cut standard tips when handling 50% dextran sulfate to ensure accurate volumes",
            "Spin down Hyb1 aliquots briefly before use and visually inspect for turbidity indicating incomplete mixing"
          ],
          "severity": "medium",
          "searchQuery": "dextran sulfate FISH clumping dissolving protocol viscous pipetting"
        },
        {
          "id": "probe_set_concentration_error",
          "title": "Probe set concentration miscalculation or carry-over salt",
          "description": "Purified probe sets are often quantified by Nanodrop, which can overestimate DNA concentration due to salt carry-over from purification buffers. Using an overestimated concentration results in insufficient probe in the hybridization, while using too much wastes expensive reagents and can increase background.",
          "causes": [
            "Nanodrop reading inflated by residual salts or ethanol from probe purification",
            "Probe set not fully resuspended after freeze-drying or ethanol precipitation",
            "Using OD 260 without subtracting background from buffer components"
          ],
          "solutions": [
            "Use a fluorometry-based quantification method (Qubit) rather than Nanodrop for probe set concentration",
            "Run a dilution series (0.1, 0.5, 1, 2 µg per reaction) on a test sample to empirically determine optimal probe concentration",
            "Ensure probe set is fully resuspended by heating to 65°C for 5 minutes and vortexing before quantification"
          ],
          "severity": "medium",
          "searchQuery": "FISH probe quantification Nanodrop overestimate salt contamination concentration"
        }
      ]
    },
    {
      "stage": "Hybridization & Washing",
      "issues": [
        {
          "id": "hybridization_oven_temp_uniformity",
          "title": "Temperature non-uniformity in hybridization oven",
          "description": "Hybridization ovens frequently have significant temperature gradients across the chamber, particularly near doors or heating elements. For SABER-FISH, a 2–3°C deviation from the 43°C target meaningfully alters hybridization stringency and can cause high background (too cool) or reduced signal (too warm), with variation between tubes in the same run.",
          "causes": [
            "Oven not calibrated; displayed temperature differs from actual chamber temperature",
            "Tubes placed near door or edges where temperature is less stable",
            "Oven overloaded with samples causing airflow disruption"
          ],
          "solutions": [
            "Verify oven temperature with a calibrated thermometer placed at tube-rack level before running samples",
            "Place samples in the center of the oven and avoid opening the door during hybridization",
            "Allow oven to equilibrate for at least 30 minutes at target temperature before loading samples"
          ],
          "severity": "medium",
          "searchQuery": "hybridization oven temperature uniformity FISH inconsistent results between samples"
        },
        {
          "id": "wash_stringency_carryover",
          "title": "Insufficient washing leaving high background fluorescence",
          "description": "Residual unbound probe or fluorescent oligo carried into FACS produces high background fluorescence that compresses the dynamic range of the sort gate, causing misclassification of target and non-target populations. This is particularly problematic for low-abundance cell types.",
          "causes": [
            "Wash steps performed too briefly or with insufficient volume",
            "Pellet not fully resuspended between washes, leaving probe trapped in aggregates",
            "SSC concentration in wash buffer too high (insufficient stringency), failing to remove non-specifically bound probes"
          ],
          "solutions": [
            "Perform at least 3 wash steps with adequate volume (≥500 µl) and full resuspension by pipetting between each wash",
            "Include a brief 5-minute room-temperature incubation during each wash step rather than immediate centrifugation",
            "Monitor background fluorescence by running an unstained negative control through FACS before committing labeled samples"
          ],
          "severity": "high",
          "searchQuery": "FISH high background FACS sorting wash steps fluorescent probe carryover"
        }
      ]
    },
    {
      "stage": "FACS Sorting & Sample Integrity",
      "issues": [
        {
          "id": "cell_clumping_sort_clog",
          "title": "Cell/nuclei clumping causing nozzle clogs and sort aborts",
          "description": "Dissociated cells or nuclei prepared for this protocol are prone to aggregation, particularly after multiple centrifugation steps and in the absence of Tween-20. Clumps cause repeated nozzle clogging events on the sorter, abort events that destroy sample, and skewed sorting statistics due to doublet-to-singlet ratio changes.",
          "causes": [
            "Insufficient BSA coating of tubes and pipettes before sample contact",
            "Samples left on ice too long causing cold-induced aggregation",
            "Centrifugation at excessive speed causing pellets that are difficult to fully resuspend"
          ],
          "solutions": [
            "Pre-coat all tubes and pipette tips with 1% BSA in PBS for at least 5 minutes and remove excess before use",
            "Filter sample through 35 µm cell strainer cap immediately before loading on the sorter, not earlier",
            "Centrifuge at the lowest effective speed (300–500 × g for nuclei) and resuspend pellets gently with a wide-bore tip"
          ],
          "severity": "high",
          "searchQuery": "nuclei FACS sorting clumping nozzle clog aggregation BSA coating dissociated cells"
        },
        {
          "id": "photobleaching_during_sort",
          "title": "Fluorescent signal loss due to photobleaching during sort",
          "description": "Extended FACS sorting runs expose labeled cells to repeated laser interrogation and ambient light, causing progressive photobleaching of the fluorescent oligo signal. Samples sorted late in a run may fall below the sort gate threshold set at the beginning, artificially reducing yield and purity of sorted populations.",
          "causes": [
            "Sort run time exceeding 30–45 minutes for photobleach-sensitive dyes",
            "Samples left in ambient light before or during sorting",
            "Using fluorophores with low photostability (e.g., certain Cy dyes) without considering bleaching kinetics"
          ],
          "solutions": [
            "Keep all labeled samples wrapped in foil and on ice until immediately before sorting",
            "Re-run a quality check sample mid-sort to confirm gates have not drifted due to signal loss",
            "Prefer photostable fluorophores (e.g., Alexa Fluor series) for SABER-FISH oligos when possible"
          ],
          "severity": "medium",
          "searchQuery": "FACS sorting photobleaching fluorescent signal loss gate drift long sort run"
        },
        {
          "id": "rnase_contamination_sorter",
          "title": "RNase contamination from FACS fluidics degrading sorted RNA",
          "description": "FACS sorters are shared instruments with fluidics systems that are not routinely treated for RNase removal. Sorted nuclei or cells collected into tubes are exposed to sorter sheath fluid, which can introduce RNases that degrade RNA in sorted fractions before downstream processing.",
          "causes": [
            "Shared instrument not decontaminated for RNase before use",
            "Sorter sheath fluid (PBS) not supplemented with RNase inhibitor",
            "Collection tubes lacking RNase inhibitor diluting out quickly with large sort volume"
          ],
          "solutions": [
            "Add RNasin Plus to the collection tube FACS Collection Solution immediately before sorting",
            "Request RNase decontamination of fluidics (RNaseZap flush) from core facility before your sort, or run it yourself if possible",
            "Immediately process or snap-freeze sorted fractions; avoid leaving sorted cells at room temperature"
          ],
          "severity": "high",
          "searchQuery": "FACS sorter RNase contamination sorted cells RNA integrity sequencing single cell"
        }
      ]
    }
  ],
  "communitySearchQueries": [
    "SABER-FISH low signal no signal troubleshooting dissociated cells",
    "Probe-Seq FACS sorting nuclei RNA integrity downstream sequencing",
    "smFISH high background after washing FACS single cell isolation",
    "formamide hybridization buffer pH degradation FISH protocol failure",
    "nuclei FACS sort RNase contamination sheath fluid RNA-seq quality"
  ]
} as PotentialIssuesResult;

export const PROBE_SEQ_V4_CHASE_EMAILS: ChaseEmail[] = [
  {
    "id": "email-001-thermo-ssc-preparation",
    "supplier": "Thermo Fisher Scientific",
    "contactEmail": "techsupport@thermofisher.com",
    "subject": "Technical inquiry: 20x SSC (Cat# 15557044) - Preparation of 2x SSC working solution for SABER-FISH",
    "body": "Dear Thermo Fisher Technical Support Team,\n\nI am writing regarding your 20x SSC buffer (catalog number: 15557044), which I am using as part of a Probe-Seq / SABER-FISH protocol for RNA labeling and cell isolation by FACS (based on Amamoto et al., 2020).\n\nThe protocol requires a 2x SSC working solution used during Day 2 wash steps (warmed to 43 °C, ~1 ml per sample), prepared by diluting from the 20x SSC stock. However, the protocol does not include an explicit recipe for this dilution, and I want to confirm the correct preparation approach.\n\nMy specific questions are:\n1. Is a standard 1:10 dilution of 20x SSC into UltraPure water (e.g., 1 ml 20x SSC + 9 ml UltraPure water) the appropriate method to prepare 2x SSC for RNA FISH wash applications?\n2. Should RNase-free water be used for this dilution, given that RNA integrity is critical in this application?\n3. Can 2x SSC be prepared in advance and stored, or should it be made fresh on the day of use?\n\nAny guidance on best practices for preparing and handling 2x SSC in RNA-sensitive applications would be greatly appreciated.\n\nThank you for your time and assistance.\n\nBest regards,\nA Researcher",
    "issueSummary": "The protocol references a 2x SSC working solution on Day 2 but provides no preparation recipe; clarification is needed on correct dilution from the 20x SSC stock.",
    "severity": "critical"
  },
  {
    "id": "email-002-promega-rnasin-incubation",
    "supplier": "Promega",
    "contactEmail": "techserv@promega.com",
    "subject": "Technical inquiry: RNasin Plus (Cat# N2615) - Minimum effective incubation time in FISH buffers",
    "body": "Dear Promega Technical Support Team,\n\nI am contacting you regarding RNasin Plus RNase Inhibitor (catalog number: N2615), which I am using in a Probe-Seq / SABER-FISH protocol for RNA labeling and subsequent FACS-based cell isolation (Amamoto et al., 2020).\n\nThe protocol instructs adding 1 µl of RNasin Plus per 1 ml of every solution used and incubating for \"at least 10 min\" before use. However, several downstream incubation steps specify only \"5 min at 43 °C,\" which raises a concern about whether RNase inhibition is fully established in these shorter steps.\n\nMy specific questions are:\n1. Is a 10-minute pre-incubation of RNasin Plus in aqueous buffers sufficient to ensure complete RNase inhibition before use?\n2. At 43 °C, is RNasin Plus activity maintained throughout the incubation, and for how long?\n3. Is there a risk of RNasin Plus losing efficacy in buffers containing 40% formamide, which are used in the hybridization steps of this protocol?\n4. Are there minimum effective concentrations of RNasin Plus (units/ml) you would recommend for protecting RNA in FISH hybridization buffers?\n\nThank you very much for your assistance.\n\nBest regards,\nA Researcher",
    "issueSummary": "Incubation timing instructions are vague in some steps, raising concern about whether the 10-minute RNasin Plus pre-incubation is sufficient, particularly in formamide-containing buffers at 43 °C.",
    "severity": "warning"
  },
  {
    "id": "email-003-milliporesigma-formamide-fluorescent-oligo",
    "supplier": "MilliporeSigma / Merck",
    "contactEmail": "techservice@merckgroup.com",
    "subject": "Technical inquiry: Deionized Formamide (Cat# S4117) - Stability of fluorescent oligo mix in formamide-based buffers",
    "body": "Dear MilliporeSigma Technical Support Team,\n\nI am writing regarding your Deionized Formamide (catalog number: S4117), used in hybridization buffers (Hyb1 and 40% wHyb) for a Probe-Seq / SABER-FISH RNA labeling protocol (Amamoto et al., 2020).\n\nThe protocol includes a step where a Fluorescent Oligo Mix is prepared and used in conjunction with Hyb1 buffer (which contains 50% formamide v/v). The protocol notes suggest making this mix \"fresh,\" but no clear reasoning or guidance is provided.\n\nMy specific questions are:\n1. Can fluorescently labeled oligonucleotides lose signal intensity or degrade when stored in formamide-containing buffers, even at -20 °C?\n2. Is there a known interaction between deionized formamide and common fluorophore chemistries (e.g., Cy3, Cy5, Alexa Fluor dyes) that would necessitate fresh preparation of fluorescent oligo mixes?\n3. What is the recommended maximum storage time for fluorescent oligo solutions prepared in formamide-based hybridization buffers?\n4. Does the quality or purity of deionized formamide affect fluorescent signal in RNA FISH applications, and how should we verify formamide quality before use?\n\nThank you for your guidance.\n\nBest regards,\nA Researcher",
    "issueSummary": "The protocol instructs preparing fluorescent oligo mix fresh without explaining why; clarification is needed on whether formamide-based buffers compromise fluorescent oligo stability.",
    "severity": "warning"
  },
  {
    "id": "email-004-milliporesigma-dextran-sulfate-hyb",
    "supplier": "MilliporeSigma / Merck",
    "contactEmail": "techservice@merckgroup.com",
    "subject": "Technical inquiry: Dextran Sulfate Sodium Salt (Cat# D8906) - Dissolution and performance in FISH hybridization buffers",
    "body": "Dear MilliporeSigma Technical Support Team,\n\nI am writing regarding your Dextran Sulfate Sodium Salt (catalog number: D8906), used in the preparation of Hyb1 hybridization buffer for a Probe-Seq / SABER-FISH RNA labeling protocol (Amamoto et al., 2020).\n\nThe protocol calls for preparation of a 50% (w/v) dextran sulfate solution by dissolving 5 g in 8 ml of UltraPure water overnight, then adjusting to 10 ml total volume, stored at -20 °C.\n\nI have a few technical questions:\n1. Is overnight dissolution at room temperature sufficient and recommended, or should gentle heating or stirring be applied to ensure complete dissolution of this product?\n2. At what molecular weight range does catalog number D8906 fall, and is this appropriate for RNA FISH hybridization applications where dextran sulfate acts as a volume excluder?\n3. The protocol notes that the Hyb1 buffer (containing 25% dextran sulfate) should not freeze at -20 °C — can you confirm whether a 50% dextran sulfate stock solution is expected to remain liquid at -20 °C?\n4. Are there any known lot-to-lot variability issues with this product that could affect hybridization efficiency?\n\nThank you for your assistance.\n\nBest regards,\nA Researcher",
    "issueSummary": "Clarification is needed on optimal dissolution conditions, molecular weight suitability, and freeze behavior of the 50% dextran sulfate solution used in FISH hybridization buffers.",
    "severity": "info"
  },
  {
    "id": "email-005-corning-facs-tube-cell-loss",
    "supplier": "Corning Life Sciences",
    "contactEmail": "cls_techsupport@corning.com",
    "subject": "Technical inquiry: FACS Strainer Tube (Cat# 352235) - Minimizing cell loss during transfer and BSA coating",
    "body": "Dear Corning Life Sciences Technical Support Team,\n\nI am writing regarding your 5 ml round-bottom polystyrene test tubes with 35 µm cell strainer caps (catalog number: 352235), used in a Probe-Seq / SABER-FISH cell isolation protocol involving FACS sorting of dissociated and labeled cells (Amamoto et al., 2020).\n\nThe protocol includes a step where the inside of the pipette tip is coated with FACS Collection Solution (BSA/PBS) prior to transferring cells, to prevent cell loss through adhesion. However, this step is not clearly emphasized as critical in the current protocol documentation.\n\nMy specific questions are:\n1. Is polystyrene known to cause significant non-specific cell adhesion compared to polypropylene alternatives, particularly for dissociated neural or other sensitive cell types?\n2. What is the recommended approach to minimize cell loss when transferring small cell populations into these tubes — for example, pre-wetting with BSA/PBS, using low-binding pipette tips, or other strategies?\n3. Does the 35 µm cell strainer cap retain meaningful numbers of cells in typical FACS workflows with dissociated single-cell suspensions? Should cells be pre-filtered before using these tubes?\n4. Are there surface-treated versions of these tubes (e.g., low-binding) that you would recommend for rare or fragile cell population sorting?\n\nThank you for your guidance.\n\nBest regards,\nA Researcher",
    "issueSummary": "The BSA pipette-coating step to prevent cell loss is not clearly flagged as critical, and guidance is needed on best practices for minimizing cell adhesion to these polystyrene FACS tubes.",
    "severity": "warning"
  },
  {
    "id": "email-006-thermo-ultrapure-water-rnase-risk",
    "supplier": "Thermo Fisher Scientific",
    "contactEmail": "techsupport@thermofisher.com",
    "subject": "Technical inquiry: UltraPure Water (Cat# 10977015) - RNase contamination risk in RNA FISH applications",
    "body": "Dear Thermo Fisher Technical Support Team,\n\nI am writing regarding your UltraPure Water (catalog number: 10977015), which is used extensively throughout a Probe-Seq / SABER-FISH RNA labeling protocol for preparing hybridization buffers, washes, and probe mixes (Amamoto et al., 2020).\n\nIn this protocol, RNA integrity is critical as the assay relies on detecting specific RNA transcripts in dissociated cells. All solutions also contain RNasin Plus as an RNase inhibitor.\n\nMy specific questions are:\n1. Is catalog number 10977015 certified RNase-free, or is it simply ultra-purified water without specific RNase testing?\n2. What is the recommended storage and handling approach once the bottle has been opened, to prevent RNase recontamination?\n3. Would you recommend using a dedicated RNase-free water product (such as your DEPC-treated water or nuclease-free water) instead of this product for RNA-sensitive FISH applications?\n4. Is there a certificate of analysis or quality specification available for this product that confirms absence of RNase, DNase, and protease activity?\n\nThis information will help us determine whether this product is the optimal choice for our RNA-sensitive workflow.\n\nThank you for your assistance.\n\nBest regards,\nA Researcher",
    "issueSummary": "Confirmation is needed that the UltraPure Water used throughout this RNA FISH protocol is certified RNase-free, to ensure RNA integrity is not compromised.",
    "severity": "info"
  },
  {
    "id": "email-007-promega-rnasin-formamide-compatibility",
    "supplier": "Promega",
    "contactEmail": "techserv@promega.com",
    "subject": "Technical inquiry: RNasin Plus (Cat# N2615) - Compatibility with formamide-containing hybridization buffers",
    "body": "Dear Promega Technical Support Team,\n\nI am writing regarding RNasin Plus RNase Inhibitor (catalog number: N2615) as used in a Probe-Seq / SABER-FISH protocol (Amamoto et al., 2020) for RNA-based cell labeling and FACS isolation.\n\nThis protocol requires adding 1 µl of RNasin Plus per 1 ml to every buffer, including the 40% wHyb solution (which contains 40% v/v deionized formamide) and Hyb1 (which contains 50% v/v deionized formamide). These buffers are also used at 43 °C.\n\nI would like to understand the performance of RNasin Plus under these conditions:\n1. Is RNasin Plus functional in buffers containing 40–50% formamide? Does formamide denature or inhibit the RNase inhibitor protein?\n2. At what formamide concentration does RNasin Plus begin to lose significant RNase inhibitory activity?\n3. Is there an alternative RNase inhibitor product you would recommend for high-formamide RNA FISH hybridization buffers?\n4. At 43 °C, what is the expected half-life or functional duration of RNasin Plus activity?\n\nUnderstanding these parameters is important for optimizing RNA protection throughout our hybridization workflow.\n\nThank you for your time.\n\nBest regards,\nA Researcher",
    "issueSummary": "It is unclear whether RNasin Plus retains RNase inhibitory activity in buffers containing 40–50% formamide at 43 °C, which are used throughout this protocol.",
    "severity": "warning"
  },
  {
    "id": "email-008-thermo-ssc-negative-control",
    "supplier": "Thermo Fisher Scientific",
    "contactEmail": "techsupport@thermofisher.com",
    "subject": "Technical inquiry: 20x SSC (Cat# 15557044) - Best practices for negative controls in RNA FISH workflows",
    "body": "Dear Thermo Fisher Technical Support Team,\n\nI am writing with a question related to negative control design in a Probe-Seq / SABER-FISH RNA labeling protocol using your 20x SSC buffer (catalog number: 15557044) as a key component of hybridization and wash buffers (Amamoto et al., 2020).\n\nThe protocol briefly mentions running a \"fluorescent oligo only\" negative control but provides limited guidance on preparation, expected signal levels, and interpretation of results. As a user new to this protocol, I need clearer guidance to establish meaningful baselines.\n\nMy specific questions are:\n1. In RNA FISH wash buffer contexts (2x SSC-based), what level of background fluorescence is typically considered acceptable for a no-probe negative control?\n2. Are there any known sources of non-specific fluorescent signal in SSC-based wash buffers that we should be aware of (e.g., salt precipitation affecting scatter or autofluorescence)?\n3. Do you have application notes or references for SABER-FISH or smFISH workflows using your SSC reagents that include negative control guidance?\n4. Should the SSC concentration in wash steps be adjusted when optimizing signal-to-noise ratio in RNA FISH on dissociated cells?\n\nThank you for any guidance you can provide.\n\nBest regards,\nA Researcher",
    "issueSummary": "The protocol lacks specific guidance on negative control preparation and expected results for the SABER-FISH RNA labeling workflow.",
    "severity": "info"
  },
  {
    "id": "email-009-milliporesigma-bsa-cell-coating",
    "supplier": "MilliporeSigma / Merck",
    "contactEmail": "techservice@merckgroup.com",
    "subject": "Technical inquiry: BSA (Cat# A9418) - Optimal concentration for preventing cell adhesion in FACS collection buffer",
    "body": "Dear MilliporeSigma Technical Support Team,\n\nI am writing regarding your Bovine Serum Albumin (catalog number: A9418), used as a component of the FACS Collection Solution (BSA/PBS) in a Probe-Seq / SABER-FISH cell sorting protocol (Amamoto et al., 2020).\n\nIn this protocol, BSA/PBS is used both as the FACS collection buffer and to coat pipette tips immediately before transferring cells, to prevent non-specific adhesion and cell loss. However, the protocol does not specify the exact concentration of BSA to use in this solution, nor does it clarify whether this grade of BSA is appropriate for downstream applications such as RNA sequencing.\n\nMy specific questions are:\n1. What BSA concentration (% w/v) in PBS do you recommend for minimizing non-specific cell adhesion to polystyrene surfaces and pipette tips during FACS workflows?\n2. Is catalog number A9418 (BSA fraction V) suitable for use in FACS collection buffers for sensitive downstream RNA-based applications, or would a lower-endotoxin or nuclease-tested grade be preferable?\n3. Does this BSA product carry any RNase contamination risk that could compromise RNA integrity in sorted cells destined for RNA sequencing?\n4. Would you recommend filter-sterilizing the BSA/PBS solution prior to use in cell sorting?\n\nThank you for your assistance.\n\nBest regards,\nA Researcher",
    "issueSummary": "The protocol does not specify the BSA concentration for the FACS Collection Solution, and it is unclear whether this BSA grade is suitable for RNA-sensitive downstream applications.",
    "severity": "warning"
  },
  {
    "id": "email-010-thermo-probe-set-optimization",
    "supplier": "Thermo Fisher Scientific",
    "contactEmail": "techsupport@thermofisher.com",
    "subject": "Technical inquiry: SABER-FISH probe sets - Optimization of probe concentration for fluorescence intensity",
    "body": "Dear Thermo Fisher Technical Support Team,\n\nI am writing with an optimization question related to purified probe sets used in a Probe-Seq / SABER-FISH RNA labeling protocol (Amamoto et al., 2020), in which hybridization buffers are prepared using your 20x SSC (catalog number: 15557044) and UltraPure Water (catalog number: 10977015).\n\nThe protocol notes that the standard probe amount is 1 µg per 100 µl Probe Mix (per sample pellet), but the authors observe that increasing to 2 µg improves fluorescence intensity. However, they note uncertainty about whether signal saturation has been reached at 2 µg.\n\nWhile probe sets are often custom or sourced from academic labs, I would like your guidance on general FISH probe optimization within these buffer conditions:\n1. In SSC/formamide-based hybridization buffers (40% formamide, 43 °C), what is the general relationship between probe concentration and hybridization signal — is there a predictable saturation curve?\n2. Is there a recommended approach to empirically determine the probe concentration at which signal saturation is achieved, without excessive background?\n3. Could excess probe (beyond saturation) contribute to increased non-specific background signal in FACS-based readouts?\n4. Are there technical application notes available for SABER-FISH or similar RNA FISH approaches on dissociated cells that address probe titration?\n\nThank you for any insights you can provide.\n\nBest regards,\nA Researcher",
    "issueSummary": "The protocol notes that increasing probe concentration from 1 µg to 2 µg improves fluorescence intensity but does not provide guidance on determining saturation point or risk of excess background.",
    "severity": "optimization"
  }
];
