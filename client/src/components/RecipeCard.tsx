import { useNavigate } from 'react-router-dom';
import { Clock, Utensils } from 'lucide-react';
import type { Recipe } from '@recipe-management/shared';

interface RecipeCardProps {
  recipe: Recipe;
  gradientIndex?: number;
}

// Warm + green tone gradients for photo placeholders
const GRADIENTS = [
  'linear-gradient(135deg, #9CB080 0%, #618764 50%, #2B5748 100%)',
  'linear-gradient(135deg, #C8A97A 0%, #9CB080 50%, #618764 100%)',
  'linear-gradient(135deg, #D4956A 0%, #9CB080 60%, #2B5748 100%)',
  'linear-gradient(135deg, #B8956A 0%, #7E9B6A 50%, #4A7055 100%)',
  'linear-gradient(135deg, #E8C49A 0%, #9CB080 45%, #618764 100%)',
  'linear-gradient(135deg, #C4A882 0%, #8FA87A 55%, #2B5748 100%)',
];

export default function RecipeCard({ recipe, gradientIndex = 0 }: RecipeCardProps) {
  const navigate = useNavigate();
  const totalTime = (recipe.prepTime || 0) + (recipe.cookTime || 0);
  const gradient = GRADIENTS[gradientIndex % GRADIENTS.length];

  return (
    <div
      onClick={() => navigate(`/recipes/${recipe.id}`)}
      style={styles.card}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-4px)';
        (e.currentTarget as HTMLDivElement).style.boxShadow =
          '0 8px 24px rgba(43,87,72,0.14)';
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLDivElement).style.transform = 'translateY(0)';
        (e.currentTarget as HTMLDivElement).style.boxShadow =
          '0 1px 4px rgba(43,87,72,0.06)';
      }}
    >
      {/* Photo placeholder */}
      <div style={{ ...styles.photoPlaceholder, background: gradient }}>
        {recipe.imageUrl ? (
          <img
            src={recipe.imageUrl}
            alt={recipe.title}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        ) : (
          <Utensils
            size={36}
            color="rgba(255,255,255,0.25)"
            strokeWidth={1.4}
          />
        )}
      </div>

      {/* Card body */}
      <div style={styles.body}>
        <div style={styles.title}>{recipe.title}</div>

        {totalTime > 0 && (
          <div style={styles.timeBadge}>
            <Clock size={13} color="#5B6B61" strokeWidth={1.8} />
            <span style={styles.timeText}>{totalTime} min</span>
          </div>
        )}

        {/* Chips row */}
        <div style={styles.chipsRow}>
          {recipe.categories?.map((cat) => (
            <span key={cat.id} style={styles.categoryChip}>
              {cat.name}
            </span>
          ))}
          {recipe.tags?.map((tag) => (
            <span key={tag.id} style={styles.tagChip}>
              {tag.name}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  card: {
    backgroundColor: '#FFFFFF',
    border: '1px solid #DEE5D8',
    borderRadius: 14,
    overflow: 'hidden',
    cursor: 'pointer',
    transition: 'transform 140ms ease-out, box-shadow 140ms ease-out',
    boxShadow: '0 1px 4px rgba(43,87,72,0.06)',
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
  },
  photoPlaceholder: {
    height: 200,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  body: {
    padding: '14px 16px 16px',
    display: 'flex',
    flexDirection: 'column',
    gap: 8,
    flex: 1,
  },
  title: {
    fontSize: 15,
    fontWeight: 600,
    color: '#273338',
    lineHeight: '20px',
    overflow: 'hidden',
    display: '-webkit-box',
    WebkitLineClamp: 2,
    WebkitBoxOrient: 'vertical',
  },
  timeBadge: {
    display: 'flex',
    alignItems: 'center',
    gap: 5,
  },
  timeText: {
    fontSize: 13,
    color: '#5B6B61',
    fontWeight: 500,
  },
  chipsRow: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 5,
    marginTop: 2,
  },
  categoryChip: {
    backgroundColor: '#2B5748',
    color: '#EAF0EC',
    fontSize: 11,
    fontWeight: 600,
    padding: '2px 8px',
    borderRadius: 20,
    letterSpacing: '0.2px',
  },
  tagChip: {
    backgroundColor: '#EBEFE5',
    color: '#5E6B61',
    fontSize: 11,
    fontWeight: 500,
    padding: '2px 8px',
    borderRadius: 20,
  },
};
