export const DETAIL_PRIMARY_CTA_EXPERIMENT = 'detail_primary_cta';

export type DetailPrimaryCtaVariant = 'control' | 'value_first';

const VISITOR_ID_KEY = 'anvara_visitor_id';
const ASSIGNMENTS_KEY = 'anvara_ab_assignments';

function hashString(value: string): number {
  let hash = 0;
  for (let index = 0; index < value.length; index += 1) {
    hash = (hash << 5) - hash + value.charCodeAt(index);
    hash |= 0;
  }
  return Math.abs(hash);
}

function getVisitorId(): string {
  if (typeof window === 'undefined') return 'server-render';

  const existing = window.localStorage.getItem(VISITOR_ID_KEY);
  if (existing) return existing;

  const created = `v_${Math.random().toString(36).slice(2, 11)}`;
  window.localStorage.setItem(VISITOR_ID_KEY, created);
  return created;
}

function readAssignments(): Record<string, string> {
  if (typeof window === 'undefined') return {};

  try {
    return JSON.parse(window.localStorage.getItem(ASSIGNMENTS_KEY) || '{}') as Record<string, string>;
  } catch {
    return {};
  }
}

function writeAssignments(assignments: Record<string, string>) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(ASSIGNMENTS_KEY, JSON.stringify(assignments));
}

export function assignVariant<TVariant extends string>(
  experimentName: string,
  variants: readonly TVariant[],
): TVariant {
  if (variants.length === 0) {
    throw new Error('assignVariant requires at least one variant.');
  }

  if (typeof window === 'undefined') {
    return variants[0];
  }

  const assignments = readAssignments();
  const saved = assignments[experimentName];
  if (saved && variants.includes(saved as TVariant)) {
    return saved as TVariant;
  }

  const visitorId = getVisitorId();
  const bucket = hashString(`${experimentName}:${visitorId}`) % variants.length;
  const assigned = variants[bucket];

  assignments[experimentName] = assigned;
  writeAssignments(assignments);
  return assigned;
}

export function getDetailPrimaryCtaVariant(): DetailPrimaryCtaVariant {
  return assignVariant(DETAIL_PRIMARY_CTA_EXPERIMENT, ['control', 'value_first'] as const);
}
