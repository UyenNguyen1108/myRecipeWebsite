import { useRef } from 'react';
import { Select } from 'antd';
import { Search } from 'lucide-react';
import type { Category, Tag } from '@recipe-management/shared';

interface SearchBarProps {
  onSearch: (value: string) => void;
  onCategoryChange: (categoryId: string | undefined) => void;
  onTagChange: (tagId: string | undefined) => void;
  categories: Category[];
  tags: Tag[];
  searchValue?: string;
}

export default function SearchBar({
  onSearch,
  onCategoryChange,
  onTagChange,
  categories,
  tags,
  searchValue = '',
}: SearchBarProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      onSearch((e.target as HTMLInputElement).value);
    }
  };

  const handleClear = () => {
    if (inputRef.current) inputRef.current.value = '';
    onSearch('');
  };

  return (
    <div style={styles.row}>
      {/* Search input */}
      <div style={styles.searchWrap}>
        <Search size={15} color="#8E9D93" strokeWidth={1.8} style={{ flexShrink: 0 }} />
        <input
          ref={inputRef}
          type="text"
          placeholder="Search recipes..."
          defaultValue={searchValue}
          onKeyDown={handleKeyDown}
          onChange={(e) => {
            if (e.target.value === '') onSearch('');
          }}
          style={styles.searchInput}
        />
        {searchValue && (
          <button onClick={handleClear} style={styles.clearBtn} aria-label="Clear search">
            ×
          </button>
        )}
      </div>

      {/* Category dropdown */}
      <Select
        placeholder="All categories"
        allowClear
        style={styles.select}
        onChange={(val) => onCategoryChange(val)}
        options={categories.map((c) => ({ value: c.id, label: c.name }))}
        size="large"
        variant="outlined"
      />

      {/* Tag dropdown */}
      <Select
        placeholder="All tags"
        allowClear
        style={styles.select}
        onChange={(val) => onTagChange(val)}
        options={tags.map((t) => ({ value: t.id, label: t.name }))}
        size="large"
        variant="outlined"
      />
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  row: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    flexWrap: 'wrap',
    marginBottom: 24,
  },
  searchWrap: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FFFFFF',
    border: '1px solid #DEE5D8',
    borderRadius: 10,
    padding: '0 12px',
    height: 40,
    flex: '1 1 260px',
    minWidth: 200,
    maxWidth: 340,
  },
  searchInput: {
    flex: 1,
    border: 'none',
    outline: 'none',
    background: 'transparent',
    fontSize: 14,
    color: '#273338',
    fontFamily: 'Montserrat, sans-serif',
  },
  clearBtn: {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    color: '#8E9D93',
    fontSize: 18,
    lineHeight: 1,
    padding: 0,
  },
  select: {
    minWidth: 180,
  },
};
