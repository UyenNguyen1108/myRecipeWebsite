import { useState } from 'react';
import { message } from 'antd';
import { Link, FileText } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import type { ImportedRecipe, CreateRecipeInput } from '@recipe-management/shared';
import { importApi } from '../api/import';
import { useCreateRecipe } from '../hooks/useRecipes';
import ImportPreview from '../components/ImportPreview';

type TabKey = 'url' | 'text';

export default function ImportRecipe() {
  const navigate = useNavigate();
  const createRecipe = useCreateRecipe();

  const [activeTab, setActiveTab] = useState<TabKey>('url');
  const [preview, setPreview] = useState<ImportedRecipe | null>(null);
  const [loading, setLoading] = useState(false);
  const [url, setUrl] = useState('');
  const [text, setText] = useState('');

  const handleUrlImport = async () => {
    if (!url.trim()) return;
    setLoading(true);
    try {
      const recipe = await importApi.fromUrl(url.trim());
      setPreview(recipe);
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { error?: string } } };
      message.error(axiosErr.response?.data?.error || 'Failed to import from URL');
    } finally {
      setLoading(false);
    }
  };

  const handleTextImport = async () => {
    if (!text.trim()) return;
    setLoading(true);
    try {
      const recipe = await importApi.fromText(text.trim());
      setPreview(recipe);
    } catch {
      message.error('Failed to parse recipe text');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (input: CreateRecipeInput) => {
    const recipe = await createRecipe.mutateAsync(input);
    message.success('Recipe imported successfully!');
    navigate(`/recipes/${recipe.id}`);
  };

  if (preview) {
    return (
      <div>
        <div style={styles.pageHeader}>
          <h1 style={styles.pageTitle}>Import Recipe</h1>
          <p style={styles.pageSubtitle}>Review and edit the parsed recipe before saving.</p>
        </div>
        <ImportPreview
          recipe={preview}
          loading={createRecipe.isPending}
          onSave={handleSave}
          onCancel={() => setPreview(null)}
        />
      </div>
    );
  }

  return (
    <div>
      <div style={styles.pageHeader}>
        <h1 style={styles.pageTitle}>Import Recipe</h1>
        <p style={styles.pageSubtitle}>
          Paste a URL or raw text to automatically parse and add a new recipe.
        </p>
      </div>

      <div style={styles.card}>
        {/* Tab headers */}
        <div style={styles.tabBar}>
          <button
            type="button"
            style={{
              ...styles.tab,
              ...(activeTab === 'url' ? styles.tabActive : styles.tabIdle),
            }}
            onClick={() => setActiveTab('url')}
          >
            <Link size={16} strokeWidth={1.8} />
            From URL
          </button>
          <button
            type="button"
            style={{
              ...styles.tab,
              ...(activeTab === 'text' ? styles.tabActive : styles.tabIdle),
            }}
            onClick={() => setActiveTab('text')}
          >
            <FileText size={16} strokeWidth={1.8} />
            From Text
          </button>
        </div>

        {/* Tab content */}
        <div style={styles.tabContent}>
          {activeTab === 'url' && (
            <div style={styles.tabPanel}>
              <label style={styles.fieldLabel}>Recipe URL</label>
              <input
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleUrlImport()}
                placeholder="https://example.com/recipe/pasta-carbonara"
                style={styles.urlInput}
                disabled={loading}
              />
              <p style={styles.fieldHint}>
                Paste the full URL of a recipe page. We'll extract the ingredients and steps automatically.
              </p>
              <button
                type="button"
                onClick={handleUrlImport}
                disabled={!url.trim() || loading}
                style={{
                  ...styles.primaryBtn,
                  opacity: !url.trim() || loading ? 0.6 : 1,
                  cursor: !url.trim() || loading ? 'not-allowed' : 'pointer',
                }}
              >
                {loading ? (
                  <span style={styles.loadingDots}>Importing…</span>
                ) : (
                  <>
                    <Link size={16} strokeWidth={2} />
                    Import from URL
                  </>
                )}
              </button>
            </div>
          )}

          {activeTab === 'text' && (
            <div style={styles.tabPanel}>
              <label style={styles.fieldLabel}>Recipe Text</label>
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder={`Paste your recipe here…\n\nExample:\nChocolate Chip Cookies\n\nIngredients:\n- 2 cups flour\n- 1 cup butter\n- 1 cup sugar\n\nInstructions:\n1. Preheat oven to 375°F\n2. Mix ingredients…`}
                rows={12}
                style={styles.textArea}
                disabled={loading}
              />
              <div style={styles.textActions}>
                <button
                  type="button"
                  onClick={handleTextImport}
                  disabled={!text.trim() || loading}
                  style={{
                    ...styles.primaryBtn,
                    opacity: !text.trim() || loading ? 0.6 : 1,
                    cursor: !text.trim() || loading ? 'not-allowed' : 'pointer',
                  }}
                >
                  {loading ? (
                    <span style={styles.loadingDots}>Parsing…</span>
                  ) : (
                    <>
                      <FileText size={16} strokeWidth={2} />
                      Parse &amp; Preview
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  pageHeader: {
    marginBottom: 28,
  },
  pageTitle: {
    fontSize: 26,
    fontWeight: 700,
    color: '#273338',
    margin: 0,
    marginBottom: 6,
  },
  pageSubtitle: {
    fontSize: 14,
    color: '#5B6B61',
    margin: 0,
  },
  card: {
    backgroundColor: '#FFFFFF',
    border: '1px solid #DEE5D8',
    borderRadius: 14,
    overflow: 'hidden',
    maxWidth: 680,
  },
  tabBar: {
    display: 'flex',
    borderBottom: '1px solid #DEE5D8',
    backgroundColor: '#F4F7F0',
  },
  tab: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    padding: '14px 24px',
    border: 'none',
    background: 'none',
    fontSize: 14,
    fontWeight: 600,
    cursor: 'pointer',
    fontFamily: 'Montserrat, sans-serif',
    transition: 'color 140ms ease-out, background-color 140ms ease-out, border-bottom-color 140ms ease-out',
    borderBottom: '2px solid transparent',
    marginBottom: -1,
  },
  tabActive: {
    color: '#2B5748',
    backgroundColor: '#FFFFFF',
    borderBottomColor: '#2B5748',
  },
  tabIdle: {
    color: '#8E9D93',
    backgroundColor: 'transparent',
  },
  tabContent: {
    padding: '28px 32px',
  },
  tabPanel: {
    display: 'flex',
    flexDirection: 'column',
    gap: 12,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: 600,
    color: '#273338',
    display: 'block',
    marginBottom: 2,
  },
  fieldHint: {
    fontSize: 12,
    color: '#8E9D93',
    margin: 0,
    lineHeight: 1.5,
  },
  urlInput: {
    width: '100%',
    backgroundColor: '#F4F7F0',
    border: '1px solid #DEE5D8',
    borderRadius: 10,
    color: '#273338',
    fontSize: 14,
    padding: '12px 14px',
    fontFamily: 'Montserrat, sans-serif',
    outline: 'none',
    transition: 'border-color 140ms ease-out',
    boxSizing: 'border-box' as const,
  },
  textArea: {
    width: '100%',
    backgroundColor: '#F4F7F0',
    border: '1px solid #DEE5D8',
    borderRadius: 10,
    color: '#273338',
    fontSize: 14,
    padding: '12px 14px',
    fontFamily: 'Montserrat, sans-serif',
    outline: 'none',
    resize: 'vertical' as const,
    lineHeight: 1.6,
    transition: 'border-color 140ms ease-out',
    boxSizing: 'border-box' as const,
  },
  textActions: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 12,
  },
  primaryBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#2B5748',
    color: '#EAF0EC',
    border: 'none',
    borderRadius: 10,
    fontSize: 14,
    fontWeight: 700,
    padding: '12px 22px',
    cursor: 'pointer',
    fontFamily: 'Montserrat, sans-serif',
    transition: 'background-color 140ms ease-out',
    letterSpacing: '0.2px',
  },
  loadingDots: {
    fontSize: 14,
    fontWeight: 600,
  },
};
