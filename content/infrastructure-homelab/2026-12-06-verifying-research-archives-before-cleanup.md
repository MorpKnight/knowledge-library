---
title: Verifying Research Archives Before Cloud Cleanup
description: Lessons from restoring research disks and snapshots, checking the material needed for reproducibility, and retiring temporary compute.
date: 2026-12-06
tags: [gcp, backups, research-infrastructure, reproducibility]
publish: true
draft: false
---

On December 4–6, the Monash workspace moved ageing cloud resources into smaller research archives and removed temporary compute. The operating question was which resources could be retired while retaining the material needed to inspect and resume the research.

## A smaller disk still needs a recovery test

The Climate-CXR and RAIT archive held selected code, model weights, checkpoints, project results, and restricted research material. Two MedGemma model copies matched by checksum and could share physical storage through hard links. Copies of the 60 GB and replacement 40 GB disks were compared by checksum, with zero differences in the audited scope. The replacement was also successfully mounted. The archive index maps original disks to directories and records excluded images, environments, and caches. The replacement disk preserves selected files for read-only recovery. Recreating the environment and rerunning an experiment remain additional checks. [1–2]

A hard link preserves both directory entries while sharing the same underlying file. Editing either path in place can change what the other path sees. Mounting the archive read-only and copying required files to a working disk keeps shared originals intact. A package inventory helps reconstruction, while a pinned environment or validated redeployment supplies stronger evidence that the experiment is runnable. [2]

## Inventory counts should come from a restore

Two JHIR standard snapshots were replaced with regional archive snapshots. Both replacements were restored, and checksum comparisons for the scoped project directories showed zero differences. The second restore contained **606 checkpoint files**. That count mattered because the checked local aggregate output directory held no checkpoint files. Four historical file versions were preserved separately and verified against the earlier snapshot. The comparison covered project code, models, and outputs. Dataset inputs, virtual environments, and runtime caches were outside its scope, and training was not rerun. Regional storage also changed the geographic coverage of the backups. [1, 3]

## Temporary compute and the source data have different lifecycles

An earlier private RAIT VM could not read the source objects during its staging attempt. The successful run used a separate CPU environment. The December 6 record distinguishes removal of the two temporary VM and boot-disk pairs from retention of the source data and the research archive. Before the successful run's VM was removed, exported aggregates were checked against the VM copy. Cloud cleanup verifies resource state. It also needs a separate readback for any access grants created during staging, since the closeout record did not confirm the final access policy. [4]

The reusable sequence is to name the items required for recovery, restore a candidate copy, check the relevant files and their expected counts, record exclusions and access requirements, and verify the authorized cleanup separately. Evidence that a file survived helps with restoration. A successful experiment rerun takes additional evidence.

## Related notes and evidence

- [[infrastructure-homelab/gcp-gpu-tpu-research-environments|GCP GPU and TPU research environments]]
- [[projects/monash-research-learning-map|Monash workspace learning map]]
- [[medical-ai-research/federated-cxr-evaluation-and-reproducibility|Federated CXR evaluation and reproducibility]]

The numbered references summarize dated internal audit records. Resource identifiers, access details, and recovery mappings are kept in the project workspace. This page documents the verification method and scope.

1. December 4 snapshot audit. Restored copies were examined read-only and scoped project directories were compared before retiring source snapshots.
2. December 4 Climate-CXR archive index. The disk comparison covered the archived file set, including linked model files. The index recorded what was excluded and how to mount the replacement.
3. December 4 JHIR archive index and historical file checks. Both archive snapshots were restored for comparison, and historical files retained separately were checked against the earlier snapshot.
4. December 6 RAIT closeout and reproduction notes. The completed run’s exported aggregates were checked before deleting temporary compute.
