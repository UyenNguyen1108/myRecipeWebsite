import { message } from 'antd';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Loader } from 'lucide-react';
import RecipeForm from '../components/RecipeForm';
import { useRecipe, useUpdateRecipe } from '../hooks/useRecipes';

export default function RecipeEdit() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: recipe, isLoading, isError } = useRecipe(id!);
  const updateRecipe = useUpdateRecipe();

  if (isLoading) {
    return (
      <div style={styles.centered}>
        <Loader size={32} strokeWidth={1.8} color="#2B5748" style={{ animation: 'spin 1s linear infinite' }} />
      </div>
    );
  }

  if (isError || !recipe) {
    return (
      <div style={styles.centered}>
        <p style={{ color: '#48564E', fontSize: 15 }}>Recipe not found.</p>
        <button onClick={() => navigate('/recipes')} style={styles.linkBtn}>
          Back to Recipes
        </button>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div style={styles.header}>
        <button onClick={() => navigate(`/recipes/${recipe.id}`)} style={styles.backBtn}>
          <ArrowLeft size={16} strokeWidth={1.8} color="#48564E" />
          <span>{recipe.title}</span>
        </button>
        <h1 style={styles.pageTitle}>Edit Recipe</h1>
      </div>

      <RecipeForm
        initialValues={recipe}
        loading={updateRecipe.isPending}
        onSubmit={async (values) => {
          await updateRecipe.mutateAsync({ id: recipe.id, input: values });
          message.success('Recipe updated!');
          navigate(`/recipes/${recipe.id}`);
        }}
      />
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  header: {
    marginBottom: 32,
  },
  backBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 6,
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    color: '#48564E',
    fontSize: 13,
    fontWeight: 500,
    padding: 0,
    marginBottom: 12,
    fontFamily: 'Montserrat, sans-serif',
  },
  pageTitle: {
    fontSize: 26,
    fontWeight: 700,
    color: '#273338',
    margin: 0,
    letterSpacing: '-0.3px',
  },
  centered: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 300,
    gap: 16,
  },
  linkBtn: {
    background: 'none',
    border: 'none',
    color: '#2B5748',
    fontSize: 14,
    fontWeight: 600,
    cursor: 'pointer',
    fontFamily: 'Montserrat, sans-serif',
    textDecoration: 'underline',
  },
};
