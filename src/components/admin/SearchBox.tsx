export const SearchBox = ({ value, onChange, label }: { value: string; onChange: (v: string) => void; label: string }) => (
  <input type="search" aria-label={label} placeholder={label} value={value} onChange={(e) => onChange(e.target.value)}
    className="h-10 w-full max-w-xs rounded-lg border border-line bg-surface px-3 text-sm" />
);
