import type { AnalysisResult } from "@/types/analysis";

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
