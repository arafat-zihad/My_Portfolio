'use client';

import { Plus, Trash2 } from 'lucide-react';
import type { ReactNode } from 'react';

export function FormCard({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <section className="admin-card">
      <div className="admin-card-head"><div><h2>{title}</h2>{description && <p>{description}</p>}</div></div>
      <div className="admin-form-stack">{children}</div>
    </section>
  );
}

export function Field({ label, value, change, type = 'text', multiline = false, placeholder }: {
  label: string; value: string; change: (value: string) => void; type?: 'text' | 'email' | 'date'; multiline?: boolean;
  placeholder?: string;
}) {
  return <label className="admin-field">{label}{multiline
    ? <textarea rows={3} value={value} placeholder={placeholder} onChange={(event) => change(event.target.value)} />
    : <input type={type} value={value} placeholder={placeholder} onChange={(event) => change(event.target.value)} />}</label>;
}

export function NumberField({ label, value, min, max, change }: {
  label: string; value: number; min: number; max?: number; change: (value: number) => void;
}) {
  return <label className="admin-field">{label}
    <input type="number" min={min} max={max} value={value} onChange={(event) => change(Number(event.target.value))} />
  </label>;
}

export function Toggle({ label, value, change }: { label: string; value: boolean; change: (value: boolean) => void }) {
  return <label className="admin-toggle">
    <input type="checkbox" checked={value} onChange={(event) => change(event.target.checked)} />
    <span>{label}</span>
  </label>;
}

export function Lines({ label, values, change, rows = 3 }: {
  label: string; values: string[]; change: (values: string[]) => void; rows?: number;
}) {
  return <label className="admin-field">{label}
    <textarea rows={rows} defaultValue={values.join('\n')}
      onChange={(event) => change(event.target.value.split('\n').map((line) => line.trim()).filter(Boolean))} />
  </label>;
}

export function AddButton({ label, onClick }: { label: string; onClick: () => void }) {
  return <button type="button" className="admin-button admin-primary" onClick={onClick}><Plus size={16} />{label}</button>;
}

export function RemoveButton({ label, onClick }: { label: string; onClick: () => void }) {
  return <button type="button" className="admin-button admin-quiet" onClick={onClick}><Trash2 size={15} />{label}</button>;
}
