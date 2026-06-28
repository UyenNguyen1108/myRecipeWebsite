import { useState } from 'react';
import { X, Plus } from 'lucide-react';
import dayjs from 'dayjs';
import type { MealPlan, MealType, Recipe } from '@recipe-management/shared';

interface MealCalendarProps {
  weekStart: dayjs.Dayjs;
  mealPlans: MealPlan[];
  recipes: Recipe[];
  onAdd: (date: string, mealType: MealType, recipeId: string) => void;
  onDelete: (id: string) => void;
}

const MEAL_TYPES: MealType[] = ['breakfast', 'lunch', 'dinner', 'snack'];

const MEAL_STYLE: Record<MealType, { text: string; bg: string; label: string }> = {
  breakfast: { text: '#C77A1F', bg: '#FFF1DC', label: 'Breakfast' },
  lunch:     { text: '#2E7D4F', bg: '#E5F1EA', label: 'Lunch' },
  dinner:    { text: '#1E6FA0', bg: '#E1F1FB', label: 'Dinner' },
  snack:     { text: '#B23E6B', bg: '#FCE3EC', label: 'Snack' },
};

export default function MealCalendar({ weekStart, mealPlans, recipes, onAdd, onDelete }: MealCalendarProps) {
  const [addingCell, setAddingCell] = useState<{ date: string; mealType: MealType } | null>(null);
  const [selectedRecipeId, setSelectedRecipeId] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const today = dayjs().format('YYYY-MM-DD');
  const days = Array.from({ length: 7 }, (_, i) => weekStart.add(i, 'day'));

  const getPlansForCell = (date: string, mealType: MealType) =>
    mealPlans.filter((p) => p.date === date && p.mealType === mealType);

  const filteredRecipes = recipes.filter((r) =>
    r.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleAdd = (recipeId: string) => {
    if (addingCell) {
      onAdd(addingCell.date, addingCell.mealType, recipeId);
      setAddingCell(null);
      setSelectedRecipeId('');
      setSearchQuery('');
    }
  };

  const handleCancelAdd = () => {
    setAddingCell(null);
    setSelectedRecipeId('');
    setSearchQuery('');
  };

  return (
    <div style={{ overflowX: 'auto' }}>
      <div style={{ minWidth: 860 }}>
        {/* Header row: empty label col + 7 day columns */}
        <div style={styles.headerRow}>
          {/* Meal type label column header (empty) */}
          <div style={styles.labelCol} />
          {days.map((day) => {
            const dateStr = day.format('YYYY-MM-DD');
            const isToday = dateStr === today;
            return (
              <div key={dateStr} style={{ ...styles.dayHeader, ...(isToday ? styles.todayHeader : {}) }}>
                <div style={{ ...styles.dayName, ...(isToday ? styles.todayText : {}) }}>
                  {day.format('ddd')}
                </div>
                <div
                  style={{
                    ...styles.dayDate,
                    ...(isToday ? styles.todayDateBubble : {}),
                  }}
                >
                  {day.format('D')}
                </div>
              </div>
            );
          })}
        </div>

        {/* Meal rows */}
        {MEAL_TYPES.map((mealType) => {
          const ms = MEAL_STYLE[mealType];
          return (
            <div key={mealType} style={styles.mealRow}>
              {/* Meal type label */}
              <div style={{ ...styles.labelCol, ...styles.mealLabel }}>
                <span
                  style={{
                    backgroundColor: ms.bg,
                    color: ms.text,
                    padding: '3px 10px',
                    borderRadius: 20,
                    fontSize: 12,
                    fontWeight: 600,
                    letterSpacing: '0.2px',
                    display: 'inline-block',
                  }}
                >
                  {ms.label}
                </span>
              </div>

              {/* Day cells */}
              {days.map((day) => {
                const dateStr = day.format('YYYY-MM-DD');
                const plans = getPlansForCell(dateStr, mealType);
                const isAdding =
                  addingCell?.date === dateStr && addingCell?.mealType === mealType;
                const isToday = dateStr === today;

                return (
                  <div
                    key={`${dateStr}-${mealType}`}
                    style={{
                      ...styles.cell,
                      ...(isToday ? styles.todayCell : {}),
                    }}
                  >
                    {/* Recipe chips */}
                    {plans.map((plan) => (
                      <div key={plan.id} style={{ ...styles.chip, backgroundColor: ms.bg }}>
                        <span style={{ color: ms.text, fontSize: 11, fontWeight: 500, flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {plan.recipe?.title || 'Recipe'}
                        </span>
                        <button
                          onClick={() => onDelete(plan.id)}
                          style={styles.chipDelete}
                          title="Remove"
                        >
                          <X size={10} color={ms.text} strokeWidth={2} />
                        </button>
                      </div>
                    ))}

                    {/* Inline add UI */}
                    {isAdding ? (
                      <div style={styles.addDropdown}>
                        <input
                          autoFocus
                          type="text"
                          placeholder="Search recipes..."
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          style={styles.searchInput}
                        />
                        <div style={styles.recipeList}>
                          {filteredRecipes.length === 0 ? (
                            <div style={styles.noResults}>No recipes found</div>
                          ) : (
                            filteredRecipes.slice(0, 8).map((r) => (
                              <button
                                key={r.id}
                                style={{
                                  ...styles.recipeOption,
                                  ...(selectedRecipeId === r.id ? styles.recipeOptionSelected : {}),
                                }}
                                onClick={() => handleAdd(r.id)}
                                onMouseEnter={(e) => {
                                  if (selectedRecipeId !== r.id) {
                                    (e.currentTarget as HTMLButtonElement).style.backgroundColor = '#F4F7F0';
                                  }
                                }}
                                onMouseLeave={(e) => {
                                  if (selectedRecipeId !== r.id) {
                                    (e.currentTarget as HTMLButtonElement).style.backgroundColor = 'transparent';
                                  }
                                }}
                              >
                                {r.title}
                              </button>
                            ))
                          )}
                        </div>
                        <button onClick={handleCancelAdd} style={styles.cancelBtn}>
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setAddingCell({ date: dateStr, mealType })}
                        style={styles.addBtn}
                        title="Add meal"
                      >
                        <Plus size={14} color="#8E9D93" strokeWidth={1.8} />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  headerRow: {
    display: 'grid',
    gridTemplateColumns: '90px repeat(7, 1fr)',
    gap: 4,
    marginBottom: 4,
  },
  labelCol: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayHeader: {
    textAlign: 'center',
    padding: '8px 4px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 4,
  },
  todayHeader: {},
  dayName: {
    fontSize: 12,
    fontWeight: 600,
    color: '#8E9D93',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  todayText: {
    color: '#2B5748',
  },
  dayDate: {
    width: 28,
    height: 28,
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: 14,
    fontWeight: 500,
    color: '#48564E',
  },
  todayDateBubble: {
    backgroundColor: '#2B5748',
    color: '#FFFFFF',
    fontWeight: 700,
  },
  mealRow: {
    display: 'grid',
    gridTemplateColumns: '90px repeat(7, 1fr)',
    gap: 4,
    marginBottom: 4,
  },
  mealLabel: {
    justifyContent: 'flex-end',
    paddingRight: 8,
  },
  cell: {
    backgroundColor: '#FFFFFF',
    border: '1px solid #DEE5D8',
    borderRadius: 10,
    padding: 6,
    minHeight: 80,
    display: 'flex',
    flexDirection: 'column',
    gap: 4,
    position: 'relative',
  },
  todayCell: {
    borderColor: '#2B5748',
    borderWidth: 1.5,
  },
  chip: {
    display: 'flex',
    alignItems: 'center',
    gap: 4,
    borderRadius: 6,
    padding: '3px 6px',
    fontSize: 11,
  },
  chipDelete: {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    padding: 0,
    display: 'flex',
    alignItems: 'center',
    flexShrink: 0,
  },
  addBtn: {
    marginTop: 'auto',
    background: 'none',
    border: '1.5px dashed #DEE5D8',
    borderRadius: 6,
    cursor: 'pointer',
    padding: '4px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    transition: 'border-color 140ms ease-out',
  },
  addDropdown: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    zIndex: 10,
    backgroundColor: '#FFFFFF',
    border: '1px solid #DEE5D8',
    borderRadius: 10,
    boxShadow: '0 4px 16px rgba(43,87,72,0.12)',
    overflow: 'hidden',
    marginTop: 2,
    minWidth: 160,
  },
  searchInput: {
    width: '100%',
    border: 'none',
    borderBottom: '1px solid #E7EDE2',
    padding: '8px 10px',
    fontSize: 12,
    color: '#273338',
    outline: 'none',
    fontFamily: 'Montserrat, sans-serif',
    boxSizing: 'border-box',
  },
  recipeList: {
    maxHeight: 160,
    overflowY: 'auto',
  },
  recipeOption: {
    display: 'block',
    width: '100%',
    textAlign: 'left',
    border: 'none',
    background: 'transparent',
    padding: '7px 10px',
    fontSize: 12,
    color: '#48564E',
    cursor: 'pointer',
    fontFamily: 'Montserrat, sans-serif',
    transition: 'background-color 120ms ease-out',
  },
  recipeOptionSelected: {
    backgroundColor: '#E5F1EA',
    color: '#2B5748',
    fontWeight: 600,
  },
  noResults: {
    padding: '10px',
    fontSize: 12,
    color: '#8E9D93',
    textAlign: 'center',
  },
  cancelBtn: {
    display: 'block',
    width: '100%',
    border: 'none',
    borderTop: '1px solid #E7EDE2',
    background: 'transparent',
    padding: '6px 10px',
    fontSize: 11,
    color: '#8E9D93',
    cursor: 'pointer',
    fontFamily: 'Montserrat, sans-serif',
    textAlign: 'center',
  },
};
