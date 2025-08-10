interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  onClear?: () => void;
  placeholder?: string;
}

export const SearchInput: React.FC<SearchInputProps> = ({
  value,
  onChange,
  onClear,
  placeholder = 'Search...',
}) => {
  return (
    <div style={{ position: 'relative', display: 'inline-block' }}>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        style={{ paddingRight: value ? '2rem' : undefined }}
      />
      {value && onClear && (
        <button
          onClick={onClear}
          className="absolute right-1 top-1/2 -translate-y-1/2 bg-transparent border-none cursor-pointer text-xl leading-none"
          aria-label="Clear search"
        >
          ×
        </button>
      )}
    </div>
  );
};
