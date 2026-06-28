import { message } from 'antd';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import RecipeForm from '../components/RecipeForm';
import { useCreateRecipe } from '../hooks/useRecipes';

export default function RecipeCreate() {
  const navigate = useNavigate();
  const createRecipe = useCreateRecipe();

  return (
    <div>
      {/* Header */}
      <div style={styles.header}>
        <button onClick={() => navigate('/recipes')} style={styles.backBtn}>
          <ArrowLeft size={16} strokeWidth={1.8} color="#48564E" />
          <span>Recipes</span>
        </button>
        <h1 style={styles.pageTitle}>Create Recipe</h1>
      </div>

      <RecipeForm
        loading={createRecipe.isPending}
        onSubmit={async (values) => {
          const recipe = await createRecipe.mutateAsync(values);
          message.success('Recipe created!');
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
};
