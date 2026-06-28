import { useState } from 'react';
import { Spin, Empty, Pagination } from 'antd';
import { Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useRecipes } from '../hooks/useRecipes';
import { useCategories } from '../hooks/useCategories';
import { useTags } from '../hooks/useTags';
import RecipeCard from '../components/RecipeCard';
import SearchBar from '../components/SearchBar';

const PAGE_SIZE = 12;

export default function RecipeList() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState<string | undefined>();
  const [tagId, setTagId] = useState<string | undefined>();
  const [page, setPage] = useState(1);

  const { data, isLoading } = useRecipes({
    search: search || undefined,
    categoryId,
    tagId,
    page,
    limit: PAGE_SIZE,
  });

  const { data: categories = [] } = useCategories();
  const { data: tags = [] } = useTags();

  const handleSearch = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const handleCategoryChange = (id: string | undefined) => {
    setCategoryId(id);
    setPage(1);
  };

  const handleTagChange = (id: string | undefined) => {
    setTagId(id);
    setPage(1);
  };

  return (
    <div>
      {/* Page header */}
      <div style={styles.header}>
        <div>
          <h1 style={styles.pageTitle}>Recipes</h1>
          {data && (
            <p style={styles.subtitle}>
              {data.total} recipe{data.total !== 1 ? 's' : ''}
            </p>
          )}
        </div>
        <button
          style={styles.addBtn}
          onClick={() => navigate('/recipes/new')}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLButtonElement).style.backgroundColor = '#224639';
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLButtonElement).style.backgroundColor = '#2B5748';
          }}
        >
          <Plus size={16} color="#fff" strokeWidth={2} />
          Add Recipe
        </button>
      </div>

      {/* Search / filter bar */}
      <SearchBar
        onSearch={handleSearch}
        onCategoryChange={handleCategoryChange}
        onTagChange={handleTagChange}
        categories={categories}
        tags={tags}
        searchValue={search}
      />

      {/* Hairline divider */}
      <div style={styles.divider} />

      {/* Content */}
      {isLoading ? (
        <div style={styles.spinWrap}>
          <Spin size="large" />
        </div>
      ) : !data?.data.length ? (
        <div style={styles.emptyWrap}>
          <Empty
            description={
              <span style={{ color: '#8E9D93', fontFamily: 'Montserrat, sans-serif' }}>
                {search || categoryId || tagId
                  ? 'No recipes match your filters'
                  : 'No recipes yet — add your first one!'}
              </span>
            }
          />
        </div>
      ) : (
        <>
          {/* 4-column responsive grid */}
          <div style={styles.grid}>
            {data.data.map((recipe, idx) => (
              <div key={recipe.id} style={styles.gridItem}>
                <RecipeCard recipe={recipe} gradientIndex={idx} />
              </div>
            ))}
          </div>

          {/* Pagination */}
          {data.total > PAGE_SIZE && (
            <div style={styles.paginationWrap}>
              <Pagination
                current={data.page}
                total={data.total}
                pageSize={data.limit}
                onChange={(p) => {
                  setPage(p);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                showSizeChanger={false}
                showTotal={(total) => `${total} recipes`}
              />
            </div>
          )}
        </>
      )}
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 24,
    gap: 16,
  },
  pageTitle: {
    fontSize: 26,
    fontWeight: 700,
    color: '#273338',
    margin: 0,
    lineHeight: '32px',
  },
  subtitle: {
    fontSize: 13,
    color: '#8E9D93',
    margin: '4px 0 0',
  },
  addBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: 7,
    backgroundColor: '#2B5748',
    color: '#fff',
    border: 'none',
    borderRadius: 10,
    padding: '0 18px',
    height: 40,
    fontSize: 14,
    fontWeight: 600,
    fontFamily: 'Montserrat, sans-serif',
    cursor: 'pointer',
    transition: 'background-color 140ms ease-out',
    whiteSpace: 'nowrap',
    flexShrink: 0,
  },
  divider: {
    borderBottom: '1px solid #E7EDE2',
    marginBottom: 24,
  },
  spinWrap: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: 300,
  },
  emptyWrap: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: 300,
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, 1fr)',
    gap: 20,
  },
  gridItem: {
    minWidth: 0,
  },
  paginationWrap: {
    marginTop: 32,
    display: 'flex',
    justifyContent: 'center',
  },
};
