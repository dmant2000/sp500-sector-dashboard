import type { TimeframeKey } from '../types/index.ts';

interface TimeframeSelectorProps {
  selected: TimeframeKey;
  onSelect: (tf: TimeframeKey) => void;
}

const OPTIONS: { value: TimeframeKey; label: string }[] = [
  { value: '1mo', label: '1M' },
  { value: '3mo', label: '3M' },
  { value: '6mo', label: '6M' },
  { value: '12mo', label: '12M' },
];

export function TimeframeSelector({ selected, onSelect }: TimeframeSelectorProps) {
  return (
    <div style={{ display: 'flex', gap: 6 }}>
      {OPTIONS.map(option => (
        <button
          key={option.value}
          onClick={() => onSelect(option.value)}
          style={{
            padding: '6px 14px',
            borderRadius: 14,
            border: selected === option.value ? '1px solid #3b82f6' : '1px solid #e5e7eb',
            backgroundColor: selected === option.value ? '#3b82f6' : '#ffffff',
            color: selected === option.value ? '#ffffff' : '#374151',
            fontWeight: 600,
            fontSize: 13,
            cursor: 'pointer',
          }}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
