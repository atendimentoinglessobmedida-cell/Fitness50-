export interface EffortEvidence {
  completed: number;
  reps: number;
  load: number;
  feeling?: 'facil' | 'ok' | 'pesado' | 'dor';
  declining?: boolean;
  rpe?: number;
  rir?: number;
}

export function needsRecovery(evidence: Iterable<EffortEvidence>, planned: boolean) {
  if (planned) return true;
  for (const record of evidence) {
    if (record.declining === true) return true;
  }
  return false;
}

export function supportsProgression(
  evidence: EffortEvidence | undefined,
  targetSets: number,
  targetReps: number,
) {
  if (!evidence || evidence.declining || evidence.completed !== targetSets ||
      !Number.isFinite(evidence.reps) || evidence.reps < targetReps ||
      !Number.isFinite(evidence.load) || evidence.load < 0 ||
      (evidence.feeling !== 'facil' && evidence.feeling !== 'ok')) return false;

  const {rpe, rir} = evidence;
  if (rpe !== undefined && (!Number.isFinite(rpe) || rpe < 0 || rpe > 8)) return false;
  if (rir !== undefined && (!Number.isFinite(rir) || rir < 2 || rir > 10)) return false;
  return true;
}
