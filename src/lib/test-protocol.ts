import type { AnalysisResult } from "@/types/analysis";
import type { PotentialIssuesResult } from "@/app/api/potential-issues/route";
import type { ChaseEmail } from "@/app/api/chase-for-me/route";

export const TEST_PROTOCOL_TEXT = "By: H M Arif Ullah, PhD student\n\nRNA extraction protocol\n\nTissue or cell suspension keep in RT 5 min\n\nAdd chloroform 200 uL > vortex > leave at RT 15 min\n\nCentrifuge at 12000 rpm, 15 min at 4C\n\nCollect the supernatant (upper phase) in e-tube\n\nMixing with isopropyl alcohol (2-propanol) 500 uL > vortex\n\nLeave at RT 10 min (optional)\n\nCentrifuge at 12000 rpm, 10 min at 4C\n\nRemove the supernatant and keep RNA pellet(bottom part, white color)\n\nWash the residue (RNA pellet) with 75% EtOH 1 mL > vortex\n\nCentrifuge at 7500 rpm, 5 min at 4C > remove the EtOH\n\nAir dry for 3-5 min > add 20 uL RNAse water\n\n Heat at 60C for 10 min > taking 2 uL sample measure RNA concentration\n\n RNA sample keep at -70C\n\n\n\n";

export const TEST_PROTOCOL_ANALYSIS: AnalysisResult = {
  "protocolTitle": "TRIzol-based RNA Extraction Protocol",
  "summary": "A basic single-phase phenol-chloroform (TRIzol-type) RNA extraction protocol for tissue or cell suspensions. The protocol involves phase separation with chloroform, RNA precipitation with isopropanol, ethanol washing, and resuspension in RNase-free water. The protocol appears to assume the use of TRIzol or similar guanidinium thiocyanate-phenol reagent but critically omits the initial lysis/homogenization step and reagent details.",
  "steps": [
    {
      "number": 1,
      "description": "Keep tissue or cell suspension at room temperature for 5 minutes (implied: after addition of TRIzol or similar lysis reagent)",
      "duration": "5 min",
      "temperature": "RT",
      "reagents": [
        "TRIzol or guanidinium thiocyanate-phenol reagent (implied)"
      ]
    },
    {
      "number": 2,
      "description": "Add 200 µL chloroform, vortex, and leave at room temperature for 15 minutes",
      "duration": "15 min",
      "temperature": "RT",
      "reagents": [
        "Chloroform (200 µL)"
      ]
    },
    {
      "number": 3,
      "description": "Centrifuge at 12,000 rpm for 15 minutes at 4°C",
      "duration": "15 min",
      "temperature": "4°C",
      "reagents": []
    },
    {
      "number": 4,
      "description": "Collect the supernatant (upper aqueous phase) into a new microcentrifuge tube",
      "reagents": []
    },
    {
      "number": 5,
      "description": "Mix collected aqueous phase with 500 µL isopropyl alcohol (2-propanol) and vortex",
      "reagents": [
        "Isopropyl alcohol / 2-propanol (500 µL)"
      ]
    },
    {
      "number": 6,
      "description": "Leave at room temperature for 10 minutes (optional)",
      "duration": "10 min (optional)",
      "temperature": "RT",
      "reagents": []
    },
    {
      "number": 7,
      "description": "Centrifuge at 12,000 rpm for 10 minutes at 4°C",
      "duration": "10 min",
      "temperature": "4°C",
      "reagents": []
    },
    {
      "number": 8,
      "description": "Remove the supernatant carefully and keep the RNA pellet (bottom, white color)",
      "reagents": []
    },
    {
      "number": 9,
      "description": "Wash the RNA pellet with 1 mL of 75% ethanol and vortex",
      "reagents": [
        "75% Ethanol (1 mL)"
      ]
    },
    {
      "number": 10,
      "description": "Centrifuge at 7,500 rpm for 5 minutes at 4°C, then remove the ethanol",
      "duration": "5 min",
      "temperature": "4°C",
      "reagents": []
    },
    {
      "number": 11,
      "description": "Air dry the pellet for 3-5 minutes, then add 20 µL RNase-free water",
      "duration": "3-5 min",
      "temperature": "RT",
      "reagents": [
        "RNase-free water (20 µL)"
      ]
    },
    {
      "number": 12,
      "description": "Heat at 60°C for 10 minutes to dissolve RNA, then take 2 µL sample to measure RNA concentration",
      "duration": "10 min",
      "temperature": "60°C",
      "reagents": []
    },
    {
      "number": 13,
      "description": "Store RNA sample at -70°C",
      "temperature": "-70°C",
      "reagents": []
    }
  ],
  "issues": [
    {
      "severity": "critical",
      "description": "The initial lysis/homogenization step with TRIzol (or equivalent phenol-guanidinium reagent) is completely missing. Without this step, the protocol cannot be performed. Typically 1 mL TRIzol is added per 50-100 mg tissue or per 5-10 × 10^6 cells, followed by homogenization.",
      "suggestion": "Add a complete Step 0: 'Homogenize tissue in 1 mL TRIzol reagent (or lyse cell pellet in 1 mL TRIzol by pipetting up and down) and incubate at RT for 5 minutes to ensure complete dissociation of nucleoprotein complexes.'",
      "excerpt": "Tissue or cell suspension keep in RT 5 min",
      "replacement": "Homogenize tissue in 1 mL TRIzol reagent (or lyse cells by pipetting in 1 mL TRIzol). Incubate at RT for 5 min."
    },
    {
      "severity": "critical",
      "step": 2,
      "description": "The RT incubation after chloroform addition is listed as 15 minutes, which is excessively long. The standard TRIzol protocol calls for only 2-3 minutes at RT. Extended incubation may lead to protein contamination of the aqueous phase.",
      "suggestion": "Reduce incubation time to 2-3 minutes at room temperature after chloroform addition, as per the manufacturer's protocol.",
      "excerpt": "leave at RT 15 min",
      "replacement": "leave at RT for 2-3 min"
    },
    {
      "severity": "critical",
      "step": 3,
      "description": "Centrifuge speed is given in rpm rather than relative centrifugal force (× g / RCF). 12,000 rpm can correspond to vastly different g-forces depending on rotor type. The standard TRIzol protocol specifies 12,000 × g.",
      "suggestion": "Specify centrifugal force as 12,000 × g (RCF) instead of rpm, or specify the rotor used. For most microcentrifuges, 12,000 × g ≈ 12,000-13,000 rpm, but this should be explicitly stated.",
      "excerpt": "12000 rpm, 15 min at 4C",
      "replacement": "12,000 × g, 15 min at 4°C"
    },
    {
      "severity": "warning",
      "step": 9,
      "description": "Vortexing the RNA pellet during the ethanol wash is too aggressive and may shear the RNA or dislodge/fragment the pellet. The standard protocol recommends gently inverting the tube or flicking it to wash the pellet.",
      "suggestion": "Replace vortexing with gentle inversion of the tube (4-6 times) or brief flicking to dislodge the pellet.",
      "excerpt": "75% EtOH 1 mL > vortex",
      "replacement": "75% EtOH 1 mL > gently invert tube 4-6 times"
    },
    {
      "severity": "warning",
      "step": 10,
      "description": "The centrifugation speed for the wash step is given as 7,500 rpm. The standard TRIzol protocol specifies 7,500 × g for 5 min at 4°C. Same rpm vs. × g issue as above.",
      "suggestion": "Specify as 7,500 × g instead of rpm.",
      "excerpt": "7500 rpm, 5 min at 4C",
      "replacement": "7,500 × g, 5 min at 4°C"
    },
    {
      "severity": "warning",
      "step": 11,
      "description": "The protocol says 'RNAse water' which is ambiguous and likely a typo. It should be 'RNase-free water' (nuclease-free water). Using water containing RNase would destroy the RNA.",
      "suggestion": "Correct to 'RNase-free water' (DEPC-treated or nuclease-free water).",
      "excerpt": "add 20 uL RNAse water",
      "replacement": "add 20 µL RNase-free (nuclease-free) water"
    },
    {
      "severity": "warning",
      "step": 12,
      "description": "Heating RNA at 60°C for 10 minutes is higher than recommended for dissolution. The standard recommendation is 55-60°C for 10-15 minutes, but prolonged heating at 60°C can degrade RNA. Consider 55°C or reducing time.",
      "suggestion": "Use 55-60°C for 10 minutes, or pipette gently at 55°C to facilitate dissolution without thermal degradation.",
      "excerpt": "Heat at 60C for 10 min",
      "replacement": "Heat at 55-60°C for 10 min (pipette gently to dissolve)"
    },
    {
      "severity": "warning",
      "step": 6,
      "description": "Marking the isopropanol incubation as 'optional' is misleading. For low-abundance RNA samples, this incubation step (or even overnight at -20°C) significantly improves yield. It should be recommended rather than marked optional.",
      "suggestion": "Recommend the 10-minute incubation as standard practice. For low-yield samples, extend to overnight at -20°C.",
      "excerpt": "Leave at RT 10 min (optional)",
      "replacement": "Leave at RT for 10 min (recommended; for low-yield samples, incubate overnight at -20°C)"
    },
    {
      "severity": "warning",
      "description": "No mention of DNase treatment. Genomic DNA contamination is a common issue with TRIzol extraction, especially for downstream RT-qPCR applications.",
      "suggestion": "Add an optional on-column or in-solution DNase I treatment step, or note that DNase treatment may be required depending on downstream application."
    },
    {
      "severity": "info",
      "description": "The protocol does not specify volumes of TRIzol relative to tissue/cell amounts, nor does it mention the starting material quantity, making it difficult to reproduce.",
      "suggestion": "Specify starting material amounts (e.g., 50-100 mg tissue, or 5-10 × 10^6 cells) and corresponding TRIzol volume (typically 1 mL)."
    },
    {
      "severity": "info",
      "description": "No mention of working in an RNase-free environment, using gloves, or cleaning surfaces with RNaseZap or similar decontaminant.",
      "suggestion": "Add a note at the beginning about maintaining an RNase-free environment: clean workspace, wear gloves, use RNase decontaminant spray, and use certified RNase-free consumables."
    },
    {
      "severity": "info",
      "description": "No quality assessment step is mentioned (e.g., A260/A280 ratio, A260/A230 ratio, or gel electrophoresis for RNA integrity).",
      "suggestion": "Add RNA quality assessment: measure A260/A280 (expect ~2.0) and A260/A230 (expect 2.0-2.2) ratios, and optionally run on agarose gel or Bioanalyzer to assess integrity."
    },
    {
      "severity": "info",
      "step": 9,
      "description": "Only a single ethanol wash is performed. A second wash can improve purity, especially for downstream applications sensitive to salt or phenol contamination.",
      "suggestion": "Consider adding a second wash step with 75% ethanol to improve RNA purity."
    }
  ],
  "optimizations": [
    {
      "step": 6,
      "description": "For improved RNA yield, especially from low-abundance samples, incubate the isopropanol-RNA mixture at -20°C for 30 min to overnight instead of RT for 10 min.",
      "impact": "Can increase RNA yield by 20-50% for low-abundance samples; particularly beneficial for small tissue biopsies or limited cell numbers.",
      "excerpt": "Leave at RT 10 min (optional)",
      "replacement": "Incubate at -20°C for at least 30 min (or overnight for maximum yield)"
    },
    {
      "step": 9,
      "description": "Perform two sequential 75% ethanol washes instead of one to remove residual guanidinium salts and phenol, which can inhibit downstream enzymatic reactions.",
      "impact": "Improved RNA purity (higher A260/A230 ratios), better performance in RT-PCR and sequencing applications.",
      "excerpt": "Wash the residue (RNA pellet) with 75% EtOH 1 mL",
      "replacement": "Wash the RNA pellet twice with 1 mL 75% EtOH (prepared with RNase-free water)"
    },
    {
      "step": 11,
      "description": "Adjust the air-drying time carefully. Over-drying (>5 min) makes the pellet very difficult to resuspend. Under-drying leaves residual ethanol that inhibits downstream reactions. Dry until the pellet transitions from glossy/translucent to matte but not completely opaque/cracked.",
      "impact": "Prevents both ethanol carryover (inhibits enzymes) and over-drying (reduces solubility), improving RNA recovery and quality.",
      "excerpt": "Air dry for 3-5 min",
      "replacement": "Air dry for 3-5 min (until pellet appears translucent/matte but not cracked; do not over-dry)"
    },
    {
      "step": 5,
      "description": "Avoid vigorous vortexing after adding isopropanol. Instead, mix by gentle inversion 8-10 times to prevent RNA shearing.",
      "impact": "Preserves RNA integrity, especially for long transcripts; reduces risk of mechanical degradation.",
      "excerpt": "Mixing with isopropyl alcohol (2-propanol) 500 uL > vortex",
      "replacement": "Add 500 µL isopropanol, mix by gentle inversion 8-10 times"
    },
    {
      "description": "Add a DNase I treatment step after RNA extraction (either in-solution using commercial DNase I + subsequent heat inactivation, or via column-based cleanup) for applications requiring DNA-free RNA.",
      "impact": "Eliminates genomic DNA contamination, critical for RT-qPCR accuracy and RNA-seq library preparation."
    },
    {
      "step": 4,
      "description": "When collecting the upper aqueous phase, avoid pipetting near the interphase to prevent DNA and protein contamination. Collect only ~80% of the aqueous phase.",
      "impact": "Reduces DNA and protein contamination, improving A260/A280 and A260/A230 ratios.",
      "excerpt": "Collect the supernatant (upper phase)",
      "replacement": "Carefully collect the upper aqueous phase (~80% of total aqueous volume), avoiding the interphase and organic phase"
    }
  ],
  "references": [
    {
      "title": "Chomczynski P, Sacchi N. Single-step method of RNA isolation by acid guanidinium thiocyanate-phenol-chloroform extraction. Analytical Biochemistry. 1987;162(1):156-9.",
      "relevance": "The foundational paper describing the acid guanidinium-phenol-chloroform RNA extraction method upon which TRIzol-based protocols are based.",
      "protocolExcerpt": "Add chloroform 200 uL > vortex",
      "searchQuery": "Chomczynski Sacchi RNA guanidinium extraction 1987"
    },
    {
      "title": "TRIzol Reagent User Guide (Thermo Fisher Scientific, Pub. No. MAN0001271)",
      "relevance": "The manufacturer's official protocol for TRIzol-based RNA extraction, which serves as the gold standard for volumes, incubation times, and centrifugation parameters.",
      "searchQuery": "TRIzol reagent RNA extraction protocol optimization"
    },
    {
      "title": "Rio DC, Ares M Jr, Hannon GJ, Nilsen TW. Purification of RNA using TRIzol (TRI reagent). Cold Spring Harb Protoc. 2010.",
      "relevance": "Comprehensive reference protocol with detailed troubleshooting for TRIzol RNA extraction from Cold Spring Harbor Protocols.",
      "searchQuery": "Rio TRIzol TRI reagent RNA purification 2010"
    },
    {
      "title": "Tan SC, Yiap BC. DNA, RNA, and protein extraction: the past and the present. J Biomed Biotechnol. 2009;2009:574398.",
      "relevance": "Review covering principles and optimization of nucleic acid extraction methods including phenol-chloroform approaches, useful for understanding the chemistry behind each step.",
      "searchQuery": "Tan Yiap nucleic acid extraction review 2009"
    },
    {
      "title": "Livak KJ, Schmittgen TD. Analysis of relative gene expression data using real-time quantitative PCR and the 2(-Delta Delta C(T)) Method. Methods. 2001;25(4):402-8.",
      "relevance": "Relevant for downstream RT-qPCR applications, emphasizing the importance of high-quality RNA input for accurate gene expression analysis.",
      "protocolExcerpt": "taking 2 uL sample measure RNA concentration",
      "searchQuery": "Livak Schmittgen delta-delta CT qPCR 2001"
    }
  ],
  "reagentProducts": [
    {
      "name": "TRIzol Reagent",
      "supplier": "Thermo Fisher Scientific (Invitrogen)",
      "catalogNumber": "15596026",
      "purpose": "Monophasic solution of phenol and guanidine isothiocyanate for cell lysis and initial RNA extraction (implied but not explicitly stated in protocol)",
      "storageConditions": "2-8°C, protect from light",
      "hazards": "Toxic, corrosive. Contains phenol and guanidine isothiocyanate. Causes burns. Harmful if inhaled or absorbed through skin. Use in fume hood."
    },
    {
      "name": "Chloroform (molecular biology grade)",
      "supplier": "Sigma-Aldrich",
      "catalogNumber": "C2432",
      "purpose": "Phase separation agent; addition to TRIzol homogenate enables separation of RNA (aqueous phase) from DNA and protein",
      "storageConditions": "RT, away from light, flammable cabinet",
      "hazards": "Harmful if inhaled, possible carcinogen. Use in fume hood. Irritant to skin and eyes."
    },
    {
      "name": "Isopropyl alcohol (2-Propanol, molecular biology grade)",
      "supplier": "Sigma-Aldrich",
      "catalogNumber": "I9516",
      "purpose": "RNA precipitation from the aqueous phase",
      "storageConditions": "RT, flammable cabinet",
      "hazards": "Flammable, irritant. Keep away from heat sources."
    },
    {
      "name": "Ethanol, 200 proof (molecular biology grade)",
      "supplier": "Sigma-Aldrich",
      "catalogNumber": "E7023",
      "purpose": "Used to prepare 75% ethanol wash solution for removing residual salts and organic contaminants from the RNA pellet",
      "storageConditions": "RT, flammable cabinet",
      "hazards": "Highly flammable, irritant."
    },
    {
      "name": "Nuclease-Free Water (RNase-free)",
      "supplier": "Thermo Fisher Scientific (Ambion)",
      "catalogNumber": "AM9937",
      "purpose": "Resuspension of RNA pellet; preparation of 75% ethanol wash",
      "storageConditions": "RT",
      "hazards": "None"
    },
    {
      "name": "RNaseZap RNase Decontamination Solution",
      "supplier": "Thermo Fisher Scientific (Invitrogen)",
      "catalogNumber": "AM9780",
      "purpose": "Surface and equipment decontamination to maintain RNase-free environment (recommended addition)",
      "storageConditions": "RT",
      "hazards": "Irritant, corrosive to skin/eyes"
    }
  ],
  "improvedProtocol": "# TRIzol-Based RNA Extraction Protocol\n\n**Author:** H M Arif Ullah (PhD student) — *Revised and optimized*\n\n---\n\n## Overview\n\nThis protocol describes RNA extraction from tissue or cell suspensions using TRIzol reagent (acid guanidinium thiocyanate-phenol-chloroform method). It yields total RNA suitable for RT-qPCR, RNA-seq, Northern blotting, and other downstream applications.\n\n---\n\n## Materials & Reagents\n\n| Reagent | Volume/Amount | Supplier | Catalog # |\n|---|---|---|---|\n| TRIzol Reagent | 1 mL per sample | Thermo Fisher (Invitrogen) | 15596026 |\n| Chloroform (molecular biology grade) | 200 µL per sample | Sigma-Aldrich | C2432 |\n| Isopropyl alcohol (2-propanol) | 500 µL per sample | Sigma-Aldrich | I9516 |\n| 75% Ethanol (in RNase-free water) | 2 × 1 mL per sample | Sigma-Aldrich | E7023 |\n| RNase-free water | 20–50 µL per sample | Thermo Fisher (Ambion) | AM9937 |\n| RNaseZap (recommended) | As needed | Thermo Fisher | AM9780 |\n\n## Equipment\n\n- Microcentrifuge (refrigerated, capable of ≥12,000 × g)\n- Vortex mixer\n- Tissue homogenizer (for tissue samples)\n- Heat block or water bath (55–60°C)\n- NanoDrop or UV spectrophotometer\n- 1.5 mL RNase-free microcentrifuge tubes\n- Chemical fume hood\n- Gloves (powder-free, RNase-free)\n\n---\n\n## Before You Begin\n\n- **Work in an RNase-free environment.** Clean bench surfaces, pipettes, and tube racks with RNaseZap or 0.1% DEPC-treated water.\n- **Wear gloves at all times** and change frequently.\n- **Prepare 75% ethanol** fresh using absolute ethanol and RNase-free water.\n- **Perform all TRIzol and chloroform steps in a chemical fume hood.**\n- All centrifugation speeds are given in **× g (RCF)**, not rpm.\n\n---\n\n## Procedure\n\n### Step 1: Tissue/Cell Lysis and Homogenization\n\n1. **For tissue:** Add **1 mL TRIzol** per **50–100 mg tissue**. Homogenize using a tissue homogenizer until no visible tissue fragments remain.\n2. **For cell suspensions:** Pellet cells by centrifugation (300 × g, 5 min). Remove supernatant. Add **1 mL TRIzol** per **5–10 × 10⁶ cells**. Lyse by pipetting up and down 10–15 times.\n3. Incubate the homogenate at **room temperature (RT) for 5 minutes** to ensure complete dissociation of nucleoprotein complexes.\n\n### Step 2: Phase Separation\n\n4. Add **200 µL chloroform** per 1 mL TRIzol used.\n5. **Cap tubes securely** and shake vigorously by hand for **15 seconds** (do NOT vortex — manual shaking is preferred to avoid excessive emulsification).\n6. Incubate at **RT for 2–3 minutes**.\n\n### Step 3: Centrifugation for Phase Separation\n\n7. Centrifuge at **12,000 × g for 15 minutes at 4°C**.\n8. The mixture separates into three phases:\n   - **Upper aqueous phase (clear)** — contains RNA\n   - **Interphase (white)** — contains DNA\n   - **Lower organic phase (pink/red)** — contains protein\n\n### Step 4: Collect Aqueous Phase\n\n9. **Carefully** transfer the upper aqueous phase (~**80% of the volume only**) to a new RNase-free 1.5 mL tube using a pipette.\n   - ⚠️ **Do NOT disturb the interphase or organic phase.** Contamination will reduce RNA purity.\n   - Typical aqueous phase volume: ~400–500 µL per 1 mL TRIzol.\n\n### Step 5: RNA Precipitation\n\n10. Add **500 µL isopropyl alcohol** (per 1 mL TRIzol originally used).\n11. Mix by **gentle inversion 8–10 times** (do not vortex).\n12. Incubate at **RT for 10 minutes**.\n    - *For low-yield samples:* Incubate at **-20°C for 30 min to overnight** for maximum recovery.\n\n### Step 6: Pellet RNA\n\n13. Centrifuge at **12,000 × g for 10 minutes at 4°C**.\n14. The RNA pellet should be visible as a **small white/translucent pellet** at the bottom of the tube.\n15. **Carefully remove and discard** the supernatant without disturbing the pellet.\n\n### Step 7: Wash RNA Pellet\n\n16. Add **1 mL of 75% ethanol** (prepared with RNase-free water).\n17. **Gently invert the tube 4–6 times** to wash the pellet (do not vortex).\n18. Centrifuge at **7,500 × g for 5 minutes at 4°C**.\n19. **Carefully remove and discard** the ethanol supernatant.\n20. **Repeat wash** (Steps 16–19) for improved purity (recommended).\n\n### Step 8: Air-Dry the Pellet\n\n21. Briefly pulse-spin to collect residual ethanol, and remove with a fine pipette tip.\n22. Air-dry the pellet for **3–5 minutes** at RT with the tube cap open.\n    - ⚠️ **Do NOT over-dry** (pellet should be translucent/matte, not cracked or opaque). Over-drying makes resuspension very difficult.\n    - ⚠️ **Do NOT dry in a vacuum concentrator** as this causes over-drying.\n\n### Step 9: Resuspend RNA\n\n23. Add **20–50 µL RNase-free water** (adjust volume based on expected yield and downstream application needs).\n24. Pipette gently up and down 5–10 times.\n25. Incubate at **55–60°C for 10 minutes** on a heat block to fully dissolve the RNA, pipetting gently every 2–3 minutes.\n\n### Step 10: Quantification and Quality Assessment\n\n26. Take **1–2 µL** and measure RNA concentration and purity using a NanoDrop or spectrophotometer.\n27. **Expected quality metrics:**\n\n| Parameter | Acceptable Range | Ideal |\n|---|---|---|\n| A260/A280 | 1.8–2.1 | ~2.0 |\n| A260/A230 | 1.8–2.2 | ~2.0–2.2 |\n\n28. *(Optional but recommended)* Assess RNA integrity by:\n    - Agarose gel electrophoresis (look for sharp 28S and 18S rRNA bands, 2:1 ratio)\n    - Agilent Bioanalyzer or TapeStation (RIN ≥ 7 for most applications)\n\n### Step 11: Storage\n\n29. Aliquot RNA to avoid repeated freeze-thaw cycles.\n30. Store at **-70°C (or -80°C)** for long-term storage.\n    - For short-term storage (< 1 week): -20°C is acceptable.\n\n---\n\n## Optional: DNase I Treatment\n\nIf genomic DNA contamination is a concern (e.g., for RT-qPCR):\n\n1. After Step 25, add **1 µL DNase I** (RNase-free, e.g., Thermo Fisher EN0521) and **2 µL 10× DNase I buffer** to the RNA.\n2. Incubate at **37°C for 30 minutes**.\n3. Add **1 µL 50 mM EDTA** and heat at **65°C for 10 minutes** to inactivate.\n4. Proceed to quantification.\n\n---\n\n## Troubleshooting\n\n| Problem | Possible Cause | Solution |\n|---|---|---|\n| Low yield | Over-dried pellet | Reduce drying time; do not let pellet crack |\n| Low yield | Insufficient lysis | Ensure thorough homogenization |\n| Low yield | Aqueous phase loss | Collect less aggressively near interphase |\n| Low A260/A280 (<1.8) | Protein contamination | Re-extract with TRIzol; avoid interphase |\n| Low A260/A230 (<1.8) | Organic/salt contamination | Add second ethanol wash; ensure pellet drying |\n| Pellet won't dissolve | Over-dried | Increase RNase-free water volume; heat longer at 55°C |\n| Degraded RNA (smear on gel) | RNase contamination | Improve RNase-free technique; use RNaseZap |\n\n---\n\n## Safety Notes\n\n- **TRIzol** contains phenol and guanidine isothiocyanate — toxic, corrosive. Use in fume hood.\n- **Chloroform** — possible carcinogen, harmful if inhaled. Use in fume hood.\n- **Isopropanol and ethanol** — flammable. Keep away from open flames.\n- Dispose of all organic waste (TRIzol, chloroform, phenol) according to institutional chemical waste guidelines.\n- Wear lab coat, safety goggles, and gloves at all times.\n\n---\n\n## References\n\n1. Chomczynski P, Sacchi N. *Anal Biochem.* 1987;162(1):156-9.\n2. TRIzol Reagent User Guide, Thermo Fisher Scientific (Pub. No. MAN0001271).\n3. Rio DC et al. *Cold Spring Harb Protoc.* 2010;2010(6):pdb.prot5439.\n"
} as AnalysisResult;

export const TEST_PROTOCOL_POTENTIAL_ISSUES: PotentialIssuesResult = {
  "success": true,
  "protocolType": "RNA Extraction (TRIzol/Phenol-Chloroform)",
  "stages": [
    {
      "stage": "Sample Collection & Homogenization",
      "issues": [
        {
          "id": "rna-smpl-01",
          "title": "RNA degradation before lysis is complete",
          "description": "Endogenous RNases are released immediately upon tissue disruption or cell lysis and can degrade RNA within seconds to minutes if lysis is incomplete or slow. This is especially problematic for RNase-rich tissues (pancreas, liver, spleen) and is a leading cause of poor RNA integrity scores that researchers incorrectly attribute to later protocol steps.",
          "causes": [
            "Tissue thawed too slowly or incompletely before adding lysis reagent",
            "Insufficient mechanical disruption leaving intact cells that release RNases gradually",
            "Working with RNase-rich organs without immediate submersion in TRIzol"
          ],
          "solutions": [
            "Drop frozen tissue directly into pre-measured TRIzol volume — never allow tissue to thaw on the bench before lysis",
            "For tough tissues, use bead-beating or rotor-stator homogenization in TRIzol rather than manual grinding",
            "Process one sample at a time and keep all samples on dry ice until the moment of lysis"
          ],
          "severity": "high",
          "searchQuery": "RNA degradation during TRIzol homogenization RNase-rich tissue pancreas liver"
        },
        {
          "id": "rna-smpl-02",
          "title": "Incomplete phase separation due to insufficient homogenization",
          "description": "If tissue or cell clumps remain after homogenization, the TRIzol/chloroform centrifugation step will produce a turbid or poorly defined aqueous phase and a diffuse interphase. This forces the researcher to either collect less aqueous phase (reduced yield) or risk contaminating the sample with genomic DNA and proteins from the interphase.",
          "causes": [
            "Tissue pieces too large or incompletely disrupted before chloroform addition",
            "High-fat or fibrous samples that resist homogenization",
            "Sample:TRIzol ratio too high (overloaded)"
          ],
          "solutions": [
            "Ensure complete homogenization — the lysate should be viscous but homogeneous with no visible tissue fragments before adding chloroform",
            "For fatty tissue, remove excess lipid layer that floats after the first centrifugation by aspirating from the side",
            "Do not exceed 50–100 mg tissue per 1 mL TRIzol; scale up TRIzol volume for larger samples"
          ],
          "severity": "high",
          "searchQuery": "TRIzol incomplete phase separation turbid aqueous phase genomic DNA contamination"
        },
        {
          "id": "rna-smpl-03",
          "title": "Cell culture samples over-trypsinized before extraction",
          "description": "Prolonged trypsin exposure during cell detachment causes cellular stress and can trigger RNase release, activate stress-response gene expression changes, and damage cell membranes non-uniformly. RNA extracted from over-trypsinized cells may not reflect the true in-culture transcriptome and may show signs of degradation.",
          "causes": [
            "Trypsin incubation left too long before quenching",
            "Cells lysed directly in the culture dish with TRIzol after extended trypsin exposure",
            "Centrifugation pellet washed with PBS but left at room temperature too long before lysis"
          ],
          "solutions": [
            "Lyse adherent cells directly in the culture dish with TRIzol without trypsinization whenever possible",
            "If detachment is required, minimize trypsin time and immediately add TRIzol to the cell pellet after a brief PBS wash",
            "Keep cell pellets on ice and add TRIzol within 30 seconds of removing PBS"
          ],
          "severity": "medium",
          "searchQuery": "RNA extraction cell culture trypsin effect transcriptome TRIzol adherent cells"
        }
      ]
    },
    {
      "stage": "Phase Separation & Aqueous Phase Collection",
      "issues": [
        {
          "id": "rna-phase-01",
          "title": "No inversion step before chloroform centrifugation",
          "description": "The protocol states to vortex after chloroform addition, then wait 15 minutes, but does not specify vigorous manual inversion (or the standard 15-second hand-shaking) recommended in the TRIzol manufacturer protocol. Inadequate mixing means chloroform does not fully partition the organic and aqueous phases, leaving nucleic acid and protein partitioning incomplete.",
          "causes": [
            "Researcher substitutes a brief vortex for the recommended vigorous shaking",
            "Pink-to-clear color change of the aqueous phase not achieved, indicating incomplete mixing",
            "Use of vortex at low speed insufficient to emulsify the biphasic mixture"
          ],
          "solutions": [
            "After adding chloroform, cap tube securely and shake vigorously by hand for 15 seconds, then allow to stand at RT for 2–3 minutes before centrifugation",
            "Confirm the aqueous phase has turned from pink/red to colorless after phase separation — persistent pink color indicates phenol contamination",
            "Never use a rotary mixer alone as it generates insufficient shear for complete emulsification"
          ],
          "severity": "medium",
          "searchQuery": "TRIzol chloroform phase separation incomplete pink aqueous phase phenol contamination RNA"
        },
        {
          "id": "rna-phase-02",
          "title": "Aqueous phase volume collected is inconsistent between samples",
          "description": "Researchers commonly collect variable volumes of the aqueous phase across samples, either taking too little (underestimating yield) or accidentally aspirating into the interphase. Because the isopropanol volume added in the next step is fixed at 500 µL, variable aqueous phase collection changes the isopropanol:sample ratio and precipitation efficiency, introducing systematic variability across samples.",
          "causes": [
            "Aqueous phase volume varies with sample type and RNA content but researcher uses a fixed collection volume",
            "Rushing during collection and aspirating into the white interphase",
            "Angling the tube incorrectly during aspiration, disturbing the phase boundary"
          ],
          "solutions": [
            "Record the approximate volume of aqueous phase collected and adjust isopropanol volume proportionally (use equal volume isopropanol to aqueous phase)",
            "Stop collection at least 2–3 mm above the visible interphase; it is better to sacrifice yield than to contaminate with DNA/protein",
            "Transfer aqueous phase to a fresh RNase-free tube carefully by pipetting against the tube wall away from the interphase"
          ],
          "severity": "high",
          "searchQuery": "TRIzol aqueous phase collection interphase contamination DNA RNA purity A260/A280"
        },
        {
          "id": "rna-phase-03",
          "title": "Residual phenol carryover causing downstream inhibition",
          "description": "Even trace amounts of phenol carried over into the aqueous phase strongly absorb at 270 nm and can suppress A260/A280 ratios and inhibit reverse transcriptase and polymerases. Phenol inhibition is a common reason RT-qPCR fails or gives dramatically elevated Ct values despite apparently adequate RNA concentrations by NanoDrop.",
          "causes": [
            "Aqueous phase collected too close to the interphase",
            "Only one phase separation performed (a second chloroform extraction is sometimes needed for difficult samples)",
            "Centrifugation temperature too warm, causing partial re-mixing of phases"
          ],
          "solutions": [
            "If A260/A230 ratio is below 1.8, perform a second chloroform extraction on the collected aqueous phase before proceeding to precipitation",
            "Ensure centrifugation is performed at exactly 4°C — centrifuge pre-cooling is essential",
            "Consider a lithium chloride precipitation instead of isopropanol if phenol contamination is suspected, as it selects RNA with higher purity"
          ],
          "severity": "high",
          "searchQuery": "phenol carryover TRIzol RNA inhibition RT-PCR low A260/A230 ratio troubleshooting"
        }
      ]
    },
    {
      "stage": "RNA Precipitation & Washing",
      "issues": [
        {
          "id": "rna-ppt-01",
          "title": "Ethanol concentration of wash solution incorrect",
          "description": "The protocol specifies 75% ethanol but does not clarify that it must be prepared in RNase-free or DEPC-treated water, not tap water or standard distilled water. Many labs prepare 75% ethanol in ordinary water and introduce RNase contamination at the wash step — one of the last points of potential contamination before elution. Additionally, using 100% ethanol by mistake will not properly remove guanidinium salts.",
          "causes": [
            "75% ethanol prepared with non-RNase-free water",
            "Shared 75% ethanol stock contaminated by other users pipetting directly into the bottle",
            "Ethanol stock left uncapped, evaporating and increasing concentration beyond 75%"
          ],
          "solutions": [
            "Prepare 75% ethanol fresh using molecular-biology-grade 100% ethanol and certified RNase-free water; label clearly with date and % concentration",
            "Never pipette directly into the ethanol stock bottle — aliquot into a dedicated tube for each experiment",
            "Store 75% ethanol in a sealed tube at −20°C and discard after 1 month"
          ],
          "severity": "medium",
          "searchQuery": "75% ethanol wash RNA pellet RNase contamination TRIzol guanidinium salt removal"
        },
        {
          "id": "rna-ppt-02",
          "title": "RNA pellet lost during ethanol wash removal",
          "description": "After the 75% ethanol wash centrifugation, the RNA pellet is often small, translucent, and weakly adherent to the tube wall. Researchers commonly aspirate too aggressively or fail to identify the pellet position, resulting in complete or partial pellet loss. This is a silent failure — the tube appears empty after drying and the researcher may not realize the pellet has been discarded.",
          "causes": [
            "Pellet position not noted before aspiration (pellet should be at the base/side of tube relative to centrifuge rotor orientation)",
            "Using an automatic pipette set to maximum aspiration speed",
            "Pellet loosened from tube wall due to insufficient centrifugation during wash step"
          ],
          "solutions": [
            "Mark the outside of the tube with a marker to indicate expected pellet location based on centrifuge rotor orientation before each spin",
            "Remove ethanol in two stages: aspirate the bulk with a pipette, then use a fine-tipped pipette or Kimwipe corner to remove the last few microliters without touching the pellet area",
            "If working with low-yield samples, avoid the ethanol wash centrifugation step at 7500 rpm — use 12,000 × g to ensure the pellet is firmly adhered"
          ],
          "severity": "high",
          "searchQuery": "RNA pellet lost during ethanol wash TRIzol extraction translucent pellet low yield"
        },
        {
          "id": "rna-ppt-03",
          "title": "Isopropanol co-precipitation of polysaccharides and glycogen",
          "description": "Isopropanol precipitation is non-selective and co-precipitates carbohydrates, glycogen, and proteoglycans from certain sample types (liver, muscle, plant tissue, bacteria). These contaminants form a gelatinous white pellet that looks like a successful RNA pellet but dramatically reduces purity and inhibits downstream enzymes. NanoDrop readings will appear high due to light scattering from these contaminants.",
          "causes": [
            "Working with glycogen-rich tissues (liver, skeletal muscle) without modified precipitation conditions",
            "High-carbohydrate plant samples or bacteria without additional deproteinization steps",
            "Mistaking glycogen/polysaccharide co-precipitate for a large RNA pellet"
          ],
          "solutions": [
            "For liver or muscle tissue, add 0.25 mL of 0.8 M sodium citrate/1.2 M NaCl per 1 mL TRIzol to the isopropanol before precipitation to selectively precipitate RNA",
            "Perform a lithium chloride (LiCl) precipitation step (2–3 M LiCl, overnight at 4°C) after resuspension to selectively purify RNA away from glycogen",
            "Validate pellet identity by running a small aliquot on a 1% agarose gel — glycogen contamination appears as a diffuse smear near the loading well"
          ],
          "severity": "high",
          "searchQuery": "TRIzol isopropanol co-precipitation glycogen polysaccharide liver muscle RNA contamination false high yield"
        }
      ]
    },
    {
      "stage": "Resuspension, Quantification & Storage",
      "issues": [
        {
          "id": "rna-elut-01",
          "title": "RNA pellet not fully dissolved causing underestimated concentration",
          "description": "Even after heating at 60°C for 10 minutes, RNA pellets from high-yield samples or those that have been over-dried may not fully dissolve in 20 µL of RNase-free water. Quantification of a partially dissolved pellet will significantly underestimate true yield and misrepresent sample concentration, leading to incorrectly loaded downstream reactions.",
          "causes": [
            "Air drying for too long, causing the pellet to become glassy and insoluble",
            "20 µL volume insufficient to dissolve a large pellet from high-yield samples",
            "Heating at 60°C insufficient for very large or compact pellets"
          ],
          "solutions": [
            "Pipette up and down vigorously in the resuspension volume after heating and check for residual pellet fragments before measuring concentration",
            "If pellet appears incompletely dissolved, add an additional 10–20 µL RNase-free water and repeat heating at 65°C for 5 minutes",
            "Limit air drying to the point where the pellet transitions from shiny/wet to just barely matte — do not allow it to crack or whiten"
          ],
          "severity": "medium",
          "searchQuery": "TRIzol RNA pellet not dissolving over-dried resuspension incomplete 60C heating"
        },
        {
          "id": "rna-elut-02",
          "title": "NanoDrop overestimates RNA concentration in degraded samples",
          "description": "NanoDrop spectrophotometry measures absorbance at 260 nm and cannot distinguish intact RNA from degraded RNA fragments, free nucleotides, or single-stranded oligonucleotides. A sample showing a 'good' concentration and A260/A280 ratio of 2.0 can still be completely degraded. Researchers frequently proceed to RT-qPCR or RNA-seq with fully degraded RNA and only discover the problem after costly downstream failures.",
          "causes": [
            "RNase contamination during protocol producing small fragments that still absorb at 260 nm",
            "Relying solely on NanoDrop without gel or bioanalyzer verification",
            "Degraded RNA from poor sample storage or slow lysis mistaken for intact RNA"
          ],
          "solutions": [
            "Always run at least 1 µL on a 1% native agarose gel to visually confirm the presence of distinct 28S and 18S rRNA bands before proceeding",
            "If available, use Bioanalyzer or TapeStation to obtain an RNA Integrity Number (RIN ≥ 7 is generally acceptable for most applications)",
            "Treat NanoDrop readings as a minimum quality check only — a good NanoDrop result is necessary but not sufficient to confirm RNA integrity"
          ],
          "severity": "high",
          "searchQuery": "NanoDrop RNA overestimate degraded sample RIN integrity gel electrophoresis 28S 18S bands TRIzol"
        },
        {
          "id": "rna-elut-03",
          "title": "Freeze-thaw cycles degrading RNA in storage",
          "description": "The protocol provides no guidance on aliquoting RNA before storage. Repeated freeze-thaw cycles progressively degrade RNA, and researchers who store all extracted RNA in a single tube and retrieve it for multiple experiments accumulate freeze-thaw damage. This is a common and underappreciated source of RNA quality decline that appears gradually over weeks.",
          "causes": [
            "All RNA stored in a single tube and repeatedly thawed for different experiments",
            "No instruction to aliquot RNA at time of extraction",
            "Freezer temperature fluctuations in auto-defrost freezers causing micro-thaw cycles"
          ],
          "solutions": [
            "Immediately after quantification, aliquot RNA into single-use volumes (e.g., 3–5 µL per tube) before freezing; keep one working aliquot and archive the rest",
            "Store in a non-frost-free (manual defrost) −80°C freezer to avoid temperature cycling",
            "Add an RNase inhibitor (e.g., RNasin, 1 U/µL) to RNA stored for longer than 3 months or samples expected to undergo multiple uses"
          ],
          "severity": "medium",
          "searchQuery": "RNA degradation freeze thaw cycles storage aliquoting TRIzol extracted RNA -80C"
        },
        {
          "id": "rna-elut-04",
          "title": "Genomic DNA contamination falsely elevating yield and inhibiting qPCR",
          "description": "Genomic DNA contamination is common in TRIzol extractions when the interphase is disturbed or when high-molecular-weight RNA co-precipitates with DNA at the interface. Contaminating gDNA inflates NanoDrop A260 readings, can amplify in RT-qPCR reactions without reverse transcriptase (generating false-positive results), and causes smearing on gels. This is one of the most frequently reported issues in TRIzol RNA extraction forum discussions.",
          "causes": [
            "Aqueous phase collected too close to the white DNA/protein interphase",
            "Vigorous vortexing rather than gentle inversion during phase separation causing interphase disruption",
            "Samples with very high cell density overloading the separation capacity"
          ],
          "solutions": [
            "Always include a no-RT control in RT-qPCR reactions to detect gDNA amplification; unexpected amplification in the no-RT control confirms DNA contamination",
            "Treat RNA with DNase I (e.g., Ambion TURBO DNase, 1 U per 10 µg RNA, 37°C 30 min) followed by heat inactivation or column clean-up before sensitive downstream applications",
            "Perform an additional chloroform extraction on the aqueous phase if DNA contamination is suspected based on viscous texture or gel smearing"
          ],
          "severity": "high",
          "searchQuery": "genomic DNA contamination TRIzol RNA extraction no-RT control DNase treatment false positive qPCR"
        }
      ]
    }
  ],
  "communitySearchQueries": [
    "TRIzol RNA extraction no pellet low yield troubleshooting researchgate forum",
    "RNA extraction 260/230 ratio low phenol contamination TRIzol fix reddit protocols",
    "TRIzol RNA degraded good nanodrop reading gel shows smear RIN low causes",
    "genomic DNA contamination TRIzol RNA extraction DNase treatment RT-PCR no-RT control",
    "TRIzol isopropanol white pellet glycogen liver muscle RNA purity problem"
  ]
} as PotentialIssuesResult;

export const TEST_PROTOCOL_CHASE_EMAILS: ChaseEmail[] = [
  {
    "id": "email-001-thermofisher-trizol-missing-lysis-reagent",
    "supplier": "Thermo Fisher Scientific / Invitrogen",
    "contactEmail": "techsupport@thermofisher.com",
    "subject": "Question re: TRIzol Reagent – missing lysis step in protocol",
    "body": "We are using TRIzol Reagent (Cat# 15596026) for RNA extraction from tissue and cell suspensions and have a protocol that begins directly at the chloroform addition step without specifying lysis reagent volume or homogenization details. Can you confirm the recommended volume of TRIzol per milligram of tissue and per number of cells, and whether a homogenization step is required before chloroform addition to ensure complete phase separation and maximum RNA yield?",
    "issueSummary": "The lysis reagent and volume are not specified in the protocol, making the chloroform ratio uninterpretable and the protocol non-reproducible.",
    "severity": "critical"
  },
  {
    "id": "email-002-thermofisher-chloroform-ratio",
    "supplier": "Thermo Fisher Scientific / Invitrogen",
    "contactEmail": "techsupport@thermofisher.com",
    "subject": "Question re: TRIzol Reagent – chloroform volume ratio for phase separation",
    "body": "We are using TRIzol Reagent (Cat# 15596026) and want to confirm the correct chloroform-to-TRIzol ratio for phase separation. Our protocol states 200 µL chloroform without specifying the TRIzol volume used. Is the standard 0.2 mL chloroform per 1 mL TRIzol a strict requirement, and what are the consequences for RNA purity and yield if this ratio is not maintained?",
    "issueSummary": "The chloroform volume is given without reference to lysis reagent volume, making the critical phase-separation ratio undefined.",
    "severity": "critical"
  },
  {
    "id": "email-003-thermofisher-aqueous-phase-collection",
    "supplier": "Thermo Fisher Scientific / Invitrogen",
    "contactEmail": "techsupport@thermofisher.com",
    "subject": "Question re: TRIzol Reagent – aqueous phase collection best practice",
    "body": "We are using TRIzol Reagent (Cat# 15596026) and our protocol provides no guidance on avoiding the interphase or lower organic phase during aqueous phase collection after centrifugation. What is the recommended maximum volume of aqueous phase to collect to avoid interphase contamination, and how significantly does phenol or DNA carryover from the interphase affect A260/A280 ratios and downstream RT-qPCR performance?",
    "issueSummary": "No instruction is given to avoid the DNA-containing white interphase or phenol-containing lower phase, risking RNA contamination.",
    "severity": "critical"
  },
  {
    "id": "email-004-thermofisher-rnasefree-water-resuspension",
    "supplier": "Thermo Fisher Scientific / Invitrogen",
    "contactEmail": "techsupport@thermofisher.com",
    "subject": "Question re: Nuclease-Free Water – RNA pellet resuspension suitability",
    "body": "We are using Nuclease-Free Water (Cat# AM9937) to resuspend RNA pellets following TRIzol-based extraction, heated at 60°C for 10 minutes. Can you confirm whether nuclease-free water is the preferred resuspension vehicle over DEPC-treated water for samples destined for RT-qPCR, and whether the 60°C heating step poses any risk of RNA degradation if trace phenol or salt contamination is present in the pellet?",
    "issueSummary": "The protocol uses an ambiguously described 'RNAse water' for resuspension with no catalog reference, and DEPC-treated alternatives could inhibit downstream RT-qPCR.",
    "severity": "warning"
  },
  {
    "id": "email-005-thermofisher-trizol-rnasequality-assessment",
    "supplier": "Thermo Fisher Scientific / Invitrogen",
    "contactEmail": "techsupport@thermofisher.com",
    "subject": "Question re: TRIzol Reagent – recommended purity ratio thresholds",
    "body": "We are extracting RNA using TRIzol Reagent (Cat# 15596026) and currently only measure RNA concentration without assessing A260/A280 or A260/A230 ratios. What purity ratio thresholds do you recommend for TRIzol-extracted RNA intended for RT-qPCR and RNA-seq, and what are the most common contaminants that depress the A260/A230 ratio specifically with this reagent?",
    "issueSummary": "RNA quality assessment is limited to concentration only, with no purity ratio measurements, risking undetected phenol or salt contamination.",
    "severity": "warning"
  },
  {
    "id": "email-006-thermofisher-glycogen-coprecipitant-low-yield",
    "supplier": "Thermo Fisher Scientific / Invitrogen",
    "contactEmail": "techsupport@thermofisher.com",
    "subject": "Question re: GlycoBlue Coprecipitant – use in TRIzol isopropanol precipitation",
    "body": "We are using TRIzol Reagent (Cat# 15596026) for RNA extraction from low-input samples and are considering adding GlycoBlue Coprecipitant (Cat# AM9516) to the isopropanol precipitation step to improve pellet visibility and recovery. What is the recommended concentration of GlycoBlue per precipitation reaction, and does its use affect downstream RT-qPCR efficiency or RNA integrity measurements on the Bioanalyzer?",
    "issueSummary": "Low-yield samples may produce invisible or loosely adherent RNA pellets; a coprecipitant such as GlycoBlue could improve recovery but its impact on downstream assays needs confirmation.",
    "severity": "optimization"
  },
  {
    "id": "email-007-thermofisher-isopropanol-precipitation-temperature",
    "supplier": "Thermo Fisher Scientific / Invitrogen",
    "contactEmail": "techsupport@thermofisher.com",
    "subject": "Question re: TRIzol Reagent – isopropanol precipitation time and temperature",
    "body": "We are using TRIzol Reagent (Cat# 15596026) and our protocol marks the 10-minute room temperature isopropanol incubation as optional. Can you confirm whether overnight precipitation at −20°C versus 10 minutes at room temperature meaningfully improves RNA yield and pellet formation for low-abundance or small-tissue samples, and whether there is a risk of co-precipitating contaminants with extended incubation?",
    "issueSummary": "The isopropanol incubation step is incorrectly labelled optional, and the protocol does not guide users on when extended precipitation is needed for low-yield samples.",
    "severity": "warning"
  },
  {
    "id": "email-008-sigma-chloroform-safety-fume-hood",
    "supplier": "Sigma-Aldrich / Merck",
    "contactEmail": "techservice@merckgroup.com",
    "subject": "Question re: Chloroform – PPE and fume hood requirements for RNA extraction",
    "body": "We are using chloroform (Cat# 288306) in a TRIzol-based RNA extraction protocol and our current SOP contains no safety precautions for chloroform handling. Can you confirm the minimum PPE requirements and whether all chloroform handling steps, including vortexing, must be performed inside a certified chemical fume hood to comply with safe handling guidelines for this reagent?",
    "issueSummary": "The protocol contains no safety precautions, PPE requirements, or ventilation guidance for chloroform, a hepatotoxic volatile carcinogen.",
    "severity": "critical"
  },
  {
    "id": "email-009-sigma-isopropanol-sodium-citrate-precipitation",
    "supplier": "Sigma-Aldrich / Merck",
    "contactEmail": "techservice@merckgroup.com",
    "subject": "Question re: Sodium Citrate / NaCl solution – RNA precipitation from difficult tissues",
    "body": "We are extracting RNA from polysaccharide-rich tissues using a TRIzol-based protocol and are considering supplementing the isopropanol precipitation with a 0.8 M sodium citrate / 1.2 M NaCl solution to reduce polysaccharide co-precipitation. Can you confirm the recommended preparation and storage conditions for this solution, and whether Sigma-Aldrich supplies a ready-made formulation suitable for RNA extraction applications?",
    "issueSummary": "RNA extraction from polysaccharide-rich tissues may require a salt-supplemented isopropanol precipitation step that is not described in the current protocol.",
    "severity": "optimization"
  },
  {
    "id": "email-010-thermofisher-ethanol-wash-rnase-contamination",
    "supplier": "Thermo Fisher Scientific / Invitrogen",
    "contactEmail": "techsupport@thermofisher.com",
    "subject": "Question re: TRIzol Reagent – ethanol wash steps and RNase prevention",
    "body": "We are using TRIzol Reagent (Cat# 15596026) and our protocol performs only a single 75% ethanol wash with no RNase decontamination steps for bench surfaces or pipettes described. Does Thermo Fisher recommend performing two consecutive ethanol washes to adequately remove guanidinium salts and phenol that inhibit reverse transcription, and what RNase decontamination reagent is recommended for bench and pipette treatment prior to extraction?",
    "issueSummary": "The protocol performs only one ethanol wash and contains no RNase prevention measures, risking residual inhibitors and RNA degradation.",
    "severity": "warning"
  }
];
