import { useState } from 'react';
import { ShoppingCart, ChevronLeft, ChevronRight } from 'lucide-react';
import dayjs from 'dayjs';
import { useShoppingList } from '../hooks/useMealPlans';
import ShoppingList from '../components/ShoppingList';

export default function ShoppingListPage() {
  const [weekStart, setWeekStart] = useState(() => dayjs().startOf('week'));
  const weekEnd = weekStart.add(6, 'day');

  const startStr = weekStart.format('YYYY-MM-DD');
  const endStr = weekEnd.format('YYYY-MM-DD');

  const { data: items = [], isLoading } = useShoppingList(startStr, endStr);

  const isCurrentWeek = weekStart.isSame(dayjs().startOf('week'), 'day');

  const dateRangeLabel = `${weekStart.format('MMM D')} – ${weekEnd.format('MMM D, YYYY')}`;

  return (
    <div style={{ maxWidth: 720 }}>
      {/* Page header */}
      <div style={styles.pageHeader}>
        <div style={styles.titleBlock}>
          <div style={styles.titleRow}>
            <div style={styles.iconChip}>
              <ShoppingCart size={20} color="#2B5748" strokeWidth={1.8} />
            </div>
            <h1 style={styles.title}>Shopping List</h1>
          </div>
          <div style={styles.subtitle}>
            {isLoading
              ? 'Loading...'
              : items.length > 0
              ? `${items.length} ingredient${items.length !== 1 ? 's' : ''} for ${dateRangeLabel}`
              : `No ingredients for ${dateRangeLabel}`}
          </div>
        </div>

        {/* Week navigation */}
        <div style={styles.weekNav}>
          <button
            onClick={() => setWeekStart((w) => w.subtract(7, 'day'))}
            style={styles.navBtn}
            title="Previous week"
          >
            <ChevronLeft size={16} color="#48564E" strokeWidth={1.8} />
          </button>

          <button
            onClick={() => setWeekStart(dayjs().startOf('week'))}
            style={{
              ...styles.thisWeekBtn,
              ...(isCurrentWeek ? styles.thisWeekBtnActive : {}),
            }}
          >
            This Week
          </button>

          <button
            onClick={() => setWeekStart((w) => w.add(7, 'day'))}
            style={styles.navBtn}
            title="Next week"
          >
            <ChevronRight size={16} color="#48564E" strokeWidth={1.8} />
          </button>
        </div>
      </div>

      {/* Shopping list card */}
      <div style={styles.card}>
        {isLoading ? (
          <div style={styles.loading}>
            <div style={styles.loadingText}>Loading shopping list...</div>
          </div>
        ) : (
          <ShoppingList items={items} />
        )}
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  pageHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 24,
    flexWrap: 'wrap',
    gap: 16,
  },
  titleBlock: {
    display: 'flex',
    flexDirection: 'column',
    gap: 4,
  },
  titleRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
  },
  iconChip: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: '#E5F1EA',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    margin: 0,
    fontSize: 26,
    fontWeight: 700,
    color: '#273338',
    lineHeight: '32px',
  },
  subtitle: {
    fontSize: 14,
    color: '#8E9D93',
    fontWeight: 500,
    paddingLeft: 52,
  },
  weekNav: {
    display: 'flex',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FFFFFF',
    border: '1px solid #DEE5D8',
    borderRadius: 10,
    padding: 4,
  },
  navBtn: {
    width: 34,
    height: 34,
    border: 'none',
    background: 'none',
    borderRadius: 7,
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'background-color 120ms ease-out',
  },
  thisWeekBtn: {
    height: 34,
    border: 'none',
    background: 'none',
    borderRadius: 7,
    cursor: 'pointer',
    padding: '0 14px',
    fontSize: 13,
    fontWeight: 500,
    color: '#48564E',
    transition: 'background-color 120ms ease-out, color 120ms ease-out',
    fontFamily: 'Montserrat, sans-serif',
  },
  thisWeekBtnActive: {
    backgroundColor: '#E5F1EA',
    color: '#2B5748',
    fontWeight: 600,
  },
  card: {
    backgroundColor: '#FFFFFF',
    border: '1px solid #DEE5D8',
    borderRadius: 14,
    padding: '8px 20px 20px',
  },
  loading: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '40px 0',
  },
  loadingText: {
    fontSize: 14,
    color: '#8E9D93',
  },
};
