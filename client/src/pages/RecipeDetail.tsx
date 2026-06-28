import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Spin, message } from 'antd';
import {
  ArrowLeft,
  Edit2,
  Trash2,
  Clock,
  Users,
  ChefHat,
  Utensils,
} from 'lucide-react';
import { useRecipe, useDeleteRecipe } from '../hooks/useRecipes';

// Gradient tiles for hero placeholder
const HERO_GRADIENTS = [
  'linear-gradient(135deg, #9CB080 0%, #618764 40%, #2B5748 100%)',
  'linear-gradient(135deg, #C8A97A 0%, #9CB080 50%, #618764 100%)',
  'linear-gradient(135deg, #D4956A 0%, #9CB080 60%, #2B5748 100%)',
  'linear-gradient(135deg, #B8956A 0%, #7E9B6A 50%, #4A7055 100%)',
  'linear-gradient(135deg, #E8C49A 0%, #9CB080 45%, #618764 100%)',
  'linear-gradient(135deg, #C4A882 0%, #8FA87A 55%, #2B5748 100%)',
];

export default function RecipeDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: recipe, isLoading } = useRecipe(id!);
  const deleteRecipeMutation = useDeleteRecipe();
  const [deleteConfirming, setDeleteConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);

  if (isLoading) {
    return (
      <div style={styles.spinWrap}>
        <Spin size="large" />
      </div>
    );
  }

  if (!recipe) {
    return (
      <div style={styles.notFound}>
        <p style={{ color: '#8E9D93', fontSize: 15 }}>Recipe not found.</p>
        <button style={styles.backLinkBtn} onClick={() => navigate('/recipes')}>
          <ArrowLeft size={14} strokeWidth={1.8} /> Back to Recipes
        </button>
      </div>
    );
  }

  // Pick a gradient based on recipe id for deterministic, stable color
  const gradientIndex =
    recipe.id.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0) %
    HERO_GRADIENTS.length;
  const heroGradient = HERO_GRADIENTS[gradientIndex];

  const handleDelete = async () => {
    if (!deleteConfirming) {
      setDeleteConfirming(true);
      return;
    }
    setDeleting(true);
    try {
      await deleteRecipeMutation.mutateAsync(recipe.id);
      message.success('Recipe deleted');
      navigate('/recipes');
    } catch {
      message.error('Failed to delete recipe');
      setDeleting(false);
      setDeleteConfirming(false);
    }
  };

  const totalTime = (recipe.prepTime || 0) + (recipe.cookTime || 0);

  return (
    <div style={styles.page}>
      {/* Back link */}
      <button
        style={styles.backLink}
        onClick={() => navigate('/recipes')}
        onMouseEnter={(e) =>
          ((e.currentTarget as HTMLButtonElement).style.color = '#2B5748')
        }
        onMouseLeave={(e) =>
          ((e.currentTarget as HTMLButtonElement).style.color = '#5B6B61')
        }
      >
        <ArrowLeft size={15} strokeWidth={1.8} />
        Back to Recipes
      </button>

      {/* Title row */}
      <div style={styles.titleRow}>
        <h1 style={styles.recipeTitle}>{recipe.title}</h1>
        <div style={styles.actionBtns}>
          <button
            style={styles.editBtn}
            onClick={() => navigate(`/recipes/${recipe.id}/edit`)}
            onMouseEnter={(e) =>
              ((e.currentTarget as HTMLButtonElement).style.borderColor = '#2B5748')
            }
            onMouseLeave={(e) =>
              ((e.currentTarget as HTMLButtonElement).style.borderColor = '#DEE5D8')
            }
          >
            <Edit2 size={14} strokeWidth={1.8} />
            Edit
          </button>
          <button
            style={{
              ...styles.deleteBtn,
              backgroundColor: deleteConfirming ? '#B91C1C' : '#FEF2F2',
              color: deleteConfirming ? '#fff' : '#B91C1C',
            }}
            onClick={handleDelete}
            disabled={deleting}
            onMouseEnter={(e) => {
              if (!deleteConfirming)
                (e.currentTarget as HTMLButtonElement).style.backgroundColor =
                  '#FEE2E2';
            }}
            onMouseLeave={(e) => {
              if (!deleteConfirming)
                (e.currentTarget as HTMLButtonElement).style.backgroundColor =
                  '#FEF2F2';
            }}
          >
            <Trash2 size={14} strokeWidth={1.8} />
            {deleteConfirming ? 'Confirm delete?' : 'Delete'}
          </button>
        </div>
      </div>

      {/* Hero image / gradient */}
      <div style={{ ...styles.hero, background: heroGradient }}>
        {recipe.imageUrl ? (
          <img
            src={recipe.imageUrl}
            alt={recipe.title}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        ) : (
          <Utensils size={52} color="rgba(255,255,255,0.22)" strokeWidth={1.4} />
        )}
      </div>

      {/* Description */}
      {recipe.description && (
        <p style={styles.description}>{recipe.description}</p>
      )}

      {/* Meta row: Prep / Cook / Servings */}
      {(recipe.prepTime || recipe.cookTime || recipe.servings || totalTime > 0) && (
        <div style={styles.metaRow}>
          {recipe.prepTime != null && (
            <div style={{ ...styles.metaChip, backgroundColor: '#F0F7F4' }}>
              <Clock size={15} color="#2B5748" strokeWidth={1.8} />
              <div>
                <div style={styles.metaLabel}>Prep</div>
                <div style={styles.metaValue}>{recipe.prepTime} min</div>
              </div>
            </div>
          )}
          {recipe.cookTime != null && (
            <div style={{ ...styles.metaChip, backgroundColor: '#FFF8F0' }}>
              <ChefHat size={15} color="#C77A1F" strokeWidth={1.8} />
              <div>
                <div style={styles.metaLabel}>Cook</div>
                <div style={styles.metaValue}>{recipe.cookTime} min</div>
              </div>
            </div>
          )}
          {recipe.servings != null && (
            <div style={{ ...styles.metaChip, backgroundColor: '#EFF6FF' }}>
              <Users size={15} color="#1E6FA0" strokeWidth={1.8} />
              <div>
                <div style={styles.metaLabel}>Servings</div>
                <div style={styles.metaValue}>{recipe.servings}</div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Category + tag chips */}
      {((recipe.categories?.length ?? 0) > 0 || (recipe.tags?.length ?? 0) > 0) && (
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
      )}

      {/* Ingredients */}
      {recipe.ingredients?.length > 0 && (
        <>
          <div style={styles.divider} />
          <section>
            <h2 style={styles.sectionTitle}>Ingredients</h2>
            <ul style={styles.ingredientList}>
              {recipe.ingredients.map((ing) => (
                <li key={ing.id} style={styles.ingredientItem}>
                  {/* Polygonal accent bullet */}
                  <span style={styles.bullet} />
                  <span>
                    {ing.quantity != null && (
                      <strong style={styles.quantity}>
                        {ing.quantity}
                        {ing.unit ? ` ${ing.unit}` : ''}{' '}
                      </strong>
                    )}
                    <span style={styles.ingredientName}>{ing.name}</span>
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </>
      )}

      {/* Instructions */}
      {recipe.steps?.length > 0 && (
        <>
          <div style={styles.divider} />
          <section>
            <h2 style={styles.sectionTitle}>Instructions</h2>
            <ol style={styles.stepList}>
              {recipe.steps
                .slice()
                .sort((a, b) => a.orderIndex - b.orderIndex)
                .map((step, idx) => (
                  <li key={step.id} style={styles.stepItem}>
                    {/* Circular badge */}
                    <div style={styles.stepBadge}>{idx + 1}</div>
                    <p style={styles.stepText}>{step.instruction}</p>
                  </li>
                ))}
            </ol>
          </section>
        </>
      )}

      {/* Source link */}
      {recipe.sourceUrl && (
        <>
          <div style={styles.divider} />
          <div style={styles.sourceRow}>
            <span style={styles.sourceLabel}>Source:</span>
            <a
              href={recipe.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={styles.sourceLink}
            >
              {recipe.sourceUrl}
            </a>
          </div>
        </>
      )}
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  page: {
    maxWidth: 820,
  },
  spinWrap: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: 400,
  },
  notFound: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: 12,
    padding: '40px 0',
  },
  backLinkBtn: {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: 6,
    color: '#5B6B61',
    fontSize: 13,
    fontFamily: 'Montserrat, sans-serif',
    padding: 0,
  },
  backLink: {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: 6,
    color: '#5B6B61',
    fontSize: 13,
    fontWeight: 500,
    fontFamily: 'Montserrat, sans-serif',
    padding: '0 0 20px',
    transition: 'color 140ms ease-out',
  },
  titleRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 16,
    marginBottom: 20,
  },
  recipeTitle: {
    fontSize: 28,
    fontWeight: 700,
    color: '#273338',
    margin: 0,
    lineHeight: '36px',
    flex: 1,
  },
  actionBtns: {
    display: 'flex',
    gap: 10,
    flexShrink: 0,
    paddingTop: 4,
  },
  editBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFFFFF',
    color: '#273338',
    border: '1px solid #DEE5D8',
    borderRadius: 10,
    padding: '0 16px',
    height: 38,
    fontSize: 13,
    fontWeight: 600,
    fontFamily: 'Montserrat, sans-serif',
    cursor: 'pointer',
    transition: 'border-color 140ms ease-out',
  },
  deleteBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: 6,
    border: 'none',
    borderRadius: 10,
    padding: '0 16px',
    height: 38,
    fontSize: 13,
    fontWeight: 600,
    fontFamily: 'Montserrat, sans-serif',
    cursor: 'pointer',
    transition: 'background-color 140ms ease-out',
  },
  hero: {
    width: '100%',
    height: 400,
    borderRadius: 14,
    overflow: 'hidden',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  description: {
    fontSize: 15,
    color: '#48564E',
    lineHeight: '24px',
    marginBottom: 20,
    margin: '0 0 20px',
  },
  metaRow: {
    display: 'flex',
    gap: 12,
    flexWrap: 'wrap',
    marginBottom: 20,
  },
  metaChip: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    padding: '10px 16px',
    borderRadius: 12,
    border: '1px solid #E7EDE2',
  },
  metaLabel: {
    fontSize: 11,
    color: '#8E9D93',
    fontWeight: 500,
    lineHeight: '14px',
  },
  metaValue: {
    fontSize: 14,
    color: '#273338',
    fontWeight: 600,
    lineHeight: '18px',
  },
  chipsRow: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 8,
  },
  categoryChip: {
    backgroundColor: '#2B5748',
    color: '#EAF0EC',
    fontSize: 12,
    fontWeight: 600,
    padding: '3px 10px',
    borderRadius: 20,
    letterSpacing: '0.2px',
  },
  tagChip: {
    backgroundColor: '#EBEFE5',
    color: '#5E6B61',
    fontSize: 12,
    fontWeight: 500,
    padding: '3px 10px',
    borderRadius: 20,
  },
  divider: {
    borderBottom: '1px solid #E7EDE2',
    margin: '24px 0',
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: 700,
    color: '#273338',
    margin: '0 0 16px',
  },
  ingredientList: {
    listStyle: 'none',
    padding: 0,
    margin: 0,
    display: 'flex',
    flexDirection: 'column',
    gap: 10,
  },
  ingredientItem: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: 12,
    fontSize: 14,
    color: '#48564E',
    lineHeight: '20px',
  },
  bullet: {
    display: 'inline-block',
    width: 8,
    height: 8,
    backgroundColor: '#2B5748',
    clipPath: 'polygon(50% 0%, 100% 38%, 82% 100%, 18% 100%, 0% 38%)',
    flexShrink: 0,
    marginTop: 6,
  },
  quantity: {
    color: '#273338',
    fontWeight: 700,
  },
  ingredientName: {
    color: '#48564E',
  },
  stepList: {
    listStyle: 'none',
    padding: 0,
    margin: 0,
    display: 'flex',
    flexDirection: 'column',
    gap: 16,
  },
  stepItem: {
    display: 'flex',
    gap: 16,
    alignItems: 'flex-start',
  },
  stepBadge: {
    width: 28,
    height: 28,
    borderRadius: '50%',
    backgroundColor: '#2B5748',
    color: '#fff',
    fontSize: 13,
    fontWeight: 700,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    marginTop: 1,
  },
  stepText: {
    fontSize: 14,
    color: '#48564E',
    lineHeight: '22px',
    margin: 0,
    flex: 1,
  },
  sourceRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  sourceLabel: {
    fontSize: 13,
    color: '#8E9D93',
    fontWeight: 500,
  },
  sourceLink: {
    fontSize: 13,
    color: '#2B5748',
    fontWeight: 500,
    wordBreak: 'break-all',
  },
};
