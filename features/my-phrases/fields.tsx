'use client';

import constructions from '@/content/constructions.json';
import { CATEGORY_NAMES } from '@/features/personalization/preferences';
import { CATEGORY_IDS } from '@/lib/content-schema';

export const fieldStyle = 'mt-1 w-full rounded-2xl border border-input bg-background px-3';

type SelectProps = {
  label: string;
  value: string;
  emptyLabel?: string;
  onChange: (value: string) => void;
};

export function CategorySelect({ label, value, emptyLabel, onChange }: SelectProps) {
  return (
    <label className="block">
      <span className="label-text text-muted-foreground">{label}</span>
      <select className={fieldStyle} value={value} onChange={(e) => onChange(e.target.value)}>
        {emptyLabel && <option value="">{emptyLabel}</option>}
        {CATEGORY_IDS.map((id) => (
          <option key={id} value={id}>
            {CATEGORY_NAMES[id]}
          </option>
        ))}
      </select>
    </label>
  );
}

export function ConstructionSelect({ label, value, emptyLabel, onChange }: SelectProps) {
  return (
    <label className="block">
      <span className="label-text text-muted-foreground">{label}</span>
      <select className={fieldStyle} value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">{emptyLabel}</option>
        {constructions.map((construction) => (
          <option key={construction.id} value={construction.id}>
            {construction.pattern}
          </option>
        ))}
      </select>
    </label>
  );
}
