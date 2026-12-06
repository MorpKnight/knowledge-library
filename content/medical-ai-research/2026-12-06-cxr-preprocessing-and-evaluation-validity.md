---
title: Auditing CXR Preprocessing Before Comparing Models or Sites
description: What paired pixel audits revealed about a historical PadChest failure, external stress tests, and the evidence needed for selective correction.
date: 2026-12-06
tags: [medical-imaging, preprocessing, domain-shift, reproducibility]
publish: true
draft: false
---

The December 5–6 Monash experiments started with a practical question. Could a broken image conversion make an effusion classifier look weak and exaggerate cross-site differences? The PadChest replay showed that it could. The follow-up asked whether comparing input and output pixels adds value over checking only output images, and whether repairing the flagged images improves evaluation against independent labels. That second question remained open.

## A historical failure in PadChest

The historical loader sent 16-bit PNGs directly through Pillow's RGB conversion. Values above 255 collapsed to the same output value. The corrected path explicitly mapped the source intensities into an 8-bit range before conversion. The source bit depth was the same in both conditions. The failure came from how the values were mapped.

The temporal replay held the DenseNet121 feature extractor, logistic-regression head, decision threshold, and 4,419-patient cohort fixed. Changing the preprocessing raised AUROC from **0.500 to 0.953** and detected **196/230** effusions compared with **2/230** before correction. Positive calls among the 4,189 report-labelled normal comparators also went up, from **30 to 234**. AUROC describes ranking, while the call counts show what happened at the fixed threshold. Separately, median MMD² between historical PA cohorts from PadChest and RAIT fell from **1.00140 to 0.04759** under the same kernel and resampling. Technical inputs can inflate measured distribution shift, and the remaining discrepancy can still reflect multiple site and cohort differences. [1]

## What external tests established

| Source and comparison | Observation | Scope |
| --- | --- | --- |
| TAIX-Ray, 240 AP bedside test patients balanced by label | With deliberate clipping, 233/240 met the historical contrast-loss rule. Switching to explicit 8-bit mapping raised AUROC from 0.548 to 0.799 for the public DenseNet and from 0.507 to 0.941 for the TAIX-Ray ViT. At their fixed cutoffs, FPR rose from 5.8% to 45.8% for DenseNet and fell from 74.2% to 25.8% for ViT. | The two frozen models demonstrate different threshold trade-offs. The balanced subset and single-radiologist labels limit interpretation. [2] |
| TAIX-Ray, replay of the author's PNG loader on the same sample | The author loader preserved decoded pixels in 240/240. The forced RGB path met a separate rule for merging source intensities at 255 in 240/240. | The two counts use different pixel rules. This replay covers reading released PNGs. Steps before PNG release were outside the test. [3] |
| RAIT, historical DICOM renderer and reference render on 767 PA images from 767 patients | The historical renderer showed 0/767 unsupported saturations. Against the reference render, one effusion call changed (0.13%, Wilson 95% CI 0.02–0.73%). | A private-staging attempt on a separate 110-image roster stopped when access failed. The later 767-image run used staged DICOMs and a frozen CheXpert-weighted TorchXRayVision DenseNet121 because the exact PadChest head was unavailable there. [4] |
| RAIT, deliberately clipped render | The paired audit caught 767/767 versus 762/767 for the output-only alarm. The injected condition shifted 543/767 calls from negative to positive (70.8%, Wilson 95% CI 67.5–73.9%). | These are changes in model calls under deliberate corruption. Independent image-linked labels were unavailable, leaving changes in diagnostic performance unmeasured. [4] |
| Open-i and X-Raydar UK, additional controls | Both detectors stayed quiet on 15 paired Open-i DICOM and preview images. In the UK sample, 979 released 8-bit PNGs passed the RGB read check. | The Open-i renderer was unknown. The UK check began at the released PNG, with no matched source DICOM for the original export. [3] |

## Why the research decision changed

The first pilot answered whether the PadChest conversion error could damage images from another source. The external loader checks asked whether the error had happened in a pipeline that was actually used. The pilot met its feasibility gate on December 5. By December 6, the stronger paper question still lacked a verified external failure that the output-only alarm missed. The resulting decision was **NO-GO for this audit as the main MICCAI 2027 topic**. The PadChest replay remains a reproducibility finding. [2–4]

For a future evaluation, start by matching image identity, geometry, projection, polarity, and intended intensity mapping. Treat documented windowing as a control. Compare frozen alarms on the same images and verify any additional cases against the specified transform. To test selective correction, replace only flagged images and evaluate paired AUROC, sensitivity, and specificity at a fixed operating point against independent image-linked labels. Patient-level resampling should preserve paired comparisons. The proposed correction study has yet to be run on a qualifying external cohort. [3–4]

The concurrent transfer analysis gave another reason to report thresholds and label provenance. In UK development data, a mixed-negative training intervention lowered FPR from 55.7% to 33.8% while sensitivity fell from 86.1% to 64.6%, missing the prespecified five-point margin. In the PadChest temporal calendar control, weather plus PM10 added an AUROC difference of −0.00025 (95% CI −0.00116 to +0.00091) over image plus calendar. These results concern the tested cohorts and comparisons. [1]

## Related notes and evidence

- [[projects/monash-research-learning-map|Monash workspace learning map]]
- [[medical-ai-research/cxr-models-domain-shift-and-report-generation|CXR models and domain shift]]
- [[medical-ai-research/cxr-datasets-labels-and-provenance|CXR datasets, labels, and provenance]]

The numbered references identify the dated project records behind the aggregate results. The project’s case-level material and internal run artifacts are kept in the research workspace, so the aggregate results can be interpreted here but the full analysis cannot be reproduced from this page alone.

1. December 5 supervisor brief and frozen-model replay. The reported PadChest intervention changes preprocessing for the same temporal cohort, head, and threshold. The brief also records the negative-spectrum and calendar-control analyses.
2. December 5 TAIX-Ray feasibility protocol and paired aggregates. Selection was patient-grouped on the official test split, with a target of 120 patients per class. AUROC comparisons used 2,000 label-stratified paired bootstrap draws.
3. December 6 external pipeline review. The published TAIX-Ray code loads released PNG pixels into a floating-point array. The project replay compares that loader with direct RGB conversion. [TAIX-Ray loader at the reviewed revision](https://github.com/TruhnLab/TAIX-Ray/blob/65b6cc310cbcb4ead339b567faf955f51218a9f3/cxr/data/datasets/cxr_dataset.py)
4. December 6 RAIT pixel audit and scoring report. Selection used one PA image per patient with consistent patient and image metadata. The full pixel and scoring aggregates passed a consistency check for denominators, the selected roster, and model call counts.
