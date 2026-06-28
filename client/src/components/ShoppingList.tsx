import { useState } from 'react';
import { Check } from 'lucide-react';
import type { ShoppingListItem } from '@recipe-management/shared';

interface ShoppingListProps {
  items: ShoppingListItem[];
}

export default function ShoppingList({ items }: ShoppingListProps) {
  const [checked, setChecked] = useState<Set<string>>(new Set());

  const toggle = (key: string) => {
    setChecked((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  if (!items.length) {
    return (
      <div style={styles.empty}>
        <div style={styles.emptyIcon}>🛒</div>
        <div style={styles.emptyText}>No ingredients yet</div>
        <div style={styles.emptySubtext}>Add meals to your planner to generate a shopping list</div>
      </div>
    );
  }

  // Group items alphabetically by first letter of name
  const grouped: Record<string, ShoppingListItem[]> = {};
  const sorted = [...items].sort((a, b) => a.name.localeCompare(b.name));
  for (const item of sorted) {
    const letter = item.name[0]?.toUpperCase() ?? '#';
    if (!grouped[letter]) grouped[letter] = [];
    grouped[letter].push(item);
  }

  return (
    <div style={styles.container}>
      {Object.entries(grouped).map(([letter, groupItems]) => (
        <div key={letter} style={styles.group}>
          {/* Letter header */}
          <div style={styles.letterHeader}>{letter}</div>

          {/* Items */}
          {groupItems.map((item) => {
            const key = `${item.name}-${item.unit}`;
            const isChecked = checked.has(key);

            return (
              <div
                key={key}
                style={{
                  ...styles.row,
                  ...(isChecked ? styles.rowChecked : {}),
                }}
                onClick={() => toggle(key)}
              >
                {/* Checkbox */}
                <div
                  style={{
                    ...styles.checkbox,
                    ...(isChecked ? styles.checkboxChecked : {}),
                  }}
                >
                  {isChecked && <Check size={11} color="#FFFFFF" strokeWidth={2.5} />}
                </div>

                {/* Content */}
                <div style={styles.rowContent}>
                  <span style={{ ...styles.quantity, ...(isChecked ? styles.textStruck : {}) }}>
                    {item.totalQuantity !== null && item.unit
                      ? `${item.totalQuantity} ${item.unit} `
                      : item.totalQuantity !== null
                      ? `${item.totalQuantity} `
                      : ''}
                  </span>
                  <span style={{ ...styles.ingredientName, ...(isChecked ? styles.textStruck : {}) }}>
                    {item.name}
                  </span>
                </div>

                {/* Recipe source chips */}
                {item.recipes.length > 0 && (
                  <div style={styles.chipRow}>
                    {item.recipes.map((recipeName) => (
                      <span key={recipeName} style={styles.recipeChip}>
                        {recipeName}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: 0,
  },
  group: {
    marginBottom: 8,
  },
  letterHeader: {
    fontSize: 12,
    fontWeight: 700,
    color: '#2B5748',
    letterSpacing: '0.8px',
    textTransform: 'uppercase',
    padding: '8px 0 4px',
    borderBottom: '1.5px solid #DEE5D8',
    marginBottom: 2,
  },
  row: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    padding: '10px 8px',
    borderRadius: 8,
    cursor: 'pointer',
    transition: 'background-color 120ms ease-out',
    userSelect: 'none',
  },
  rowChecked: {
    opacity: 0.7,
  },
  checkbox: {
    width: 18,
    height: 18,
    border: '1.5px solid #DEE5D8',
    borderRadius: 4,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    backgroundColor: '#FFFFFF',
    transition: 'background-color 120ms ease-out, border-color 120ms ease-out',
  },
  checkboxChecked: {
    backgroundColor: '#2B5748',
    borderColor: '#2B5748',
  },
  rowContent: {
    flex: 1,
    fontSize: 14,
    color: '#48564E',
  },
  quantity: {
    fontWeight: 700,
    color: '#273338',
  },
  ingredientName: {
    color: '#48564E',
    fontWeight: 400,
  },
  textStruck: {
    textDecoration: 'line-through',
    color: '#AFBCB0',
  },
  chipRow: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 4,
    flexShrink: 0,
  },
  recipeChip: {
    backgroundColor: '#EBEFE5',
    color: '#5E6B61',
    fontSize: 10,
    fontWeight: 500,
    padding: '2px 7px',
    borderRadius: 20,
    whiteSpace: 'nowrap',
  },
  empty: {
    textAlign: 'center',
    padding: '60px 24px',
    color: '#8E9D93',
  },
  emptyIcon: {
    fontSize: 40,
    marginBottom: 12,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: 600,
    color: '#5B6B61',
    marginBottom: 6,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#8E9D93',
  },
};
