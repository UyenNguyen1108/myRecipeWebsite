import { useState } from 'react';
import { Segmented, Table, Input, Popconfirm, message, Spin, Empty } from 'antd';
import { Plus, Pencil, Trash2, Check, X, Tag } from 'lucide-react';
import { useCategories, useCreateCategory, useUpdateCategory, useDeleteCategory } from '../hooks/useCategories';
import { useTags, useCreateTag, useDeleteTag } from '../hooks/useTags';
import type { Category, Tag as TagType } from '@recipe-management/shared';

/* ------------------------------------------------------------------ */
/* Color dot palette for categories                                     */
/* ------------------------------------------------------------------ */
const CATEGORY_COLORS = [
  '#2B5748', '#618764', '#9CB080', '#C77A1F',
  '#2E7D4F', '#1E6FA0', '#B23E6B', '#7E3A66',
  '#B5421F', '#B5781F',
];

function getCategoryColor(id: string): string {
  // Derive a stable color from the id string
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
  }
  return CATEGORY_COLORS[hash % CATEGORY_COLORS.length];
}

/* ------------------------------------------------------------------ */
/* Shared button components                                             */
/* ------------------------------------------------------------------ */
function IconBtn({
  icon,
  onClick,
  danger = false,
  title,
}: {
  icon: React.ReactNode;
  onClick: () => void;
  danger?: boolean;
  title?: string;
}) {
  const [hover, setHover] = useState(false);
  return (
    <button
      title={title}
      onClick={onClick}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: 32,
        height: 32,
        borderRadius: 8,
        border: 'none',
        cursor: 'pointer',
        backgroundColor: hover
          ? danger
            ? '#FBE2EC'
            : '#F4F7F0'
          : 'transparent',
        color: danger ? '#B23E6B' : hover ? '#2B5748' : '#5B6B61',
        transition: 'background-color 140ms ease-out, color 140ms ease-out',
        padding: 0,
      }}
    >
      {icon}
    </button>
  );
}

function AddButton({ onClick, loading }: { onClick: () => void; loading?: boolean }) {
  const [hover, setHover] = useState(false);
  return (
    <button
      onClick={onClick}
      disabled={loading}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        backgroundColor: hover ? '#224639' : '#2B5748',
        color: '#fff',
        border: 'none',
        borderRadius: 10,
        padding: '0 16px',
        height: 36,
        fontSize: 13,
        fontWeight: 600,
        fontFamily: 'Montserrat, sans-serif',
        cursor: loading ? 'not-allowed' : 'pointer',
        transition: 'background-color 140ms ease-out',
        whiteSpace: 'nowrap',
        opacity: loading ? 0.7 : 1,
        flexShrink: 0,
      }}
    >
      <Plus size={15} strokeWidth={2} />
      Add
    </button>
  );
}

/* ------------------------------------------------------------------ */
/* Categories sub-panel                                                 */
/* ------------------------------------------------------------------ */
function CategoriesPanel() {
  const { data: categories = [], isLoading } = useCategories();
  const createCategory = useCreateCategory();
  const updateCategory = useUpdateCategory();
  const deleteCategory = useDeleteCategory();

  const [newName, setNewName] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');

  const handleAdd = async () => {
    const trimmed = newName.trim();
    if (!trimmed) return;
    try {
      await createCategory.mutateAsync(trimmed);
      setNewName('');
      message.success('Category added');
    } catch {
      message.error('Failed to add category');
    }
  };

  const handleStartEdit = (record: Category) => {
    setEditingId(record.id);
    setEditingName(record.name);
  };

  const handleSaveEdit = async (id: string) => {
    const trimmed = editingName.trim();
    if (!trimmed) return;
    try {
      await updateCategory.mutateAsync({ id, name: trimmed });
      setEditingId(null);
      message.success('Category updated');
    } catch {
      message.error('Failed to update category');
    }
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditingName('');
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteCategory.mutateAsync(id);
      message.success('Category deleted');
    } catch {
      message.error('Failed to delete category');
    }
  };

  const columns = [
    {
      title: 'Name',
      dataIndex: 'name',
      render: (name: string, record: Category) =>
        editingId === record.id ? (
          <Input
            autoFocus
            value={editingName}
            onChange={(e) => setEditingName(e.target.value)}
            onPressEnter={() => handleSaveEdit(record.id)}
            onKeyDown={(e) => e.key === 'Escape' && handleCancelEdit()}
            style={{ width: 220, fontFamily: 'Montserrat, sans-serif', borderRadius: 8 }}
          />
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span
              style={{
                width: 10,
                height: 10,
                borderRadius: '50%',
                backgroundColor: getCategoryColor(record.id),
                display: 'inline-block',
                flexShrink: 0,
              }}
            />
            <span style={{ color: '#273338', fontWeight: 500 }}>{name}</span>
          </div>
        ),
    },
    {
      title: 'Actions',
      width: 100,
      render: (_: unknown, record: Category) =>
        editingId === record.id ? (
          <div style={{ display: 'flex', gap: 4 }}>
            <IconBtn
              icon={<Check size={14} strokeWidth={2} />}
              onClick={() => handleSaveEdit(record.id)}
              title="Save"
            />
            <IconBtn
              icon={<X size={14} strokeWidth={2} />}
              onClick={handleCancelEdit}
              title="Cancel"
            />
          </div>
        ) : (
          <div style={{ display: 'flex', gap: 4 }}>
            <IconBtn
              icon={<Pencil size={14} strokeWidth={2} />}
              onClick={() => handleStartEdit(record)}
              title="Edit"
            />
            <Popconfirm
              title="Delete this category?"
              okText="Delete"
              okButtonProps={{ danger: true }}
              cancelText="Cancel"
              onConfirm={() => handleDelete(record.id)}
              placement="topRight"
            >
              <span>
                <IconBtn
                  icon={<Trash2 size={14} strokeWidth={2} />}
                  onClick={() => {}}
                  danger
                  title="Delete"
                />
              </span>
            </Popconfirm>
          </div>
        ),
    },
  ];

  return (
    <div>
      {/* Input row */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 20 }}>
        <Input
          placeholder="Category name…"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          onPressEnter={handleAdd}
          style={{
            maxWidth: 300,
            borderRadius: 10,
            borderColor: '#DEE5D8',
            fontFamily: 'Montserrat, sans-serif',
          }}
        />
        <AddButton onClick={handleAdd} loading={createCategory.isPending} />
      </div>

      {/* Table */}
      {isLoading ? (
        <div style={styles.spinWrap}>
          <Spin />
        </div>
      ) : categories.length === 0 ? (
        <Empty
          description={
            <span style={{ color: '#8E9D93', fontFamily: 'Montserrat, sans-serif' }}>
              No categories yet — add your first one!
            </span>
          }
        />
      ) : (
        <Table
          columns={columns}
          dataSource={categories}
          rowKey="id"
          pagination={false}
          size="middle"
          style={{ fontFamily: 'Montserrat, sans-serif' }}
        />
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Tags sub-panel                                                       */
/* ------------------------------------------------------------------ */
function TagsPanel() {
  const { data: tags = [], isLoading } = useTags();
  const createTag = useCreateTag();
  const deleteTag = useDeleteTag();

  const [newName, setNewName] = useState('');

  const handleAdd = async () => {
    const trimmed = newName.trim();
    if (!trimmed) return;
    try {
      await createTag.mutateAsync(trimmed);
      setNewName('');
      message.success('Tag added');
    } catch {
      message.error('Failed to add tag');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteTag.mutateAsync(id);
      message.success('Tag deleted');
    } catch {
      message.error('Failed to delete tag');
    }
  };

  const columns = [
    {
      title: 'Name',
      dataIndex: 'name',
      render: (name: string) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Tag size={13} strokeWidth={1.8} color="#618764" />
          <span style={{ color: '#273338', fontWeight: 500 }}>{name}</span>
        </div>
      ),
    },
    {
      title: 'Actions',
      width: 80,
      render: (_: unknown, record: TagType) => (
        <Popconfirm
          title="Delete this tag?"
          okText="Delete"
          okButtonProps={{ danger: true }}
          cancelText="Cancel"
          onConfirm={() => handleDelete(record.id)}
          placement="topRight"
        >
          <span>
            <IconBtn
              icon={<Trash2 size={14} strokeWidth={2} />}
              onClick={() => {}}
              danger
              title="Delete"
            />
          </span>
        </Popconfirm>
      ),
    },
  ];

  return (
    <div>
      {/* Input row */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 20 }}>
        <Input
          placeholder="Tag name…"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          onPressEnter={handleAdd}
          style={{
            maxWidth: 300,
            borderRadius: 10,
            borderColor: '#DEE5D8',
            fontFamily: 'Montserrat, sans-serif',
          }}
        />
        <AddButton onClick={handleAdd} loading={createTag.isPending} />
      </div>

      {/* Table */}
      {isLoading ? (
        <div style={styles.spinWrap}>
          <Spin />
        </div>
      ) : tags.length === 0 ? (
        <Empty
          description={
            <span style={{ color: '#8E9D93', fontFamily: 'Montserrat, sans-serif' }}>
              No tags yet — add your first one!
            </span>
          }
        />
      ) : (
        <Table
          columns={columns}
          dataSource={tags}
          rowKey="id"
          pagination={false}
          size="middle"
          style={{ fontFamily: 'Montserrat, sans-serif' }}
        />
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Page root                                                            */
/* ------------------------------------------------------------------ */
export default function Categories() {
  const [activeTab, setActiveTab] = useState<'categories' | 'tags'>('categories');

  return (
    <div>
      {/* Page header */}
      <div style={styles.header}>
        <h1 style={styles.pageTitle}>Categories &amp; Tags</h1>
      </div>

      {/* Card */}
      <div style={styles.card}>
        {/* Tab switcher */}
        <div style={styles.tabRow}>
          <Segmented
            options={[
              { label: 'Categories', value: 'categories' },
              { label: 'Tags', value: 'tags' },
            ]}
            value={activeTab}
            onChange={(v) => setActiveTab(v as 'categories' | 'tags')}
            style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 600 }}
          />
        </div>

        {/* Panel */}
        <div style={styles.panel}>
          {activeTab === 'categories' ? <CategoriesPanel /> : <TagsPanel />}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Styles                                                               */
/* ------------------------------------------------------------------ */
const styles: Record<string, React.CSSProperties> = {
  header: {
    marginBottom: 24,
  },
  pageTitle: {
    fontSize: 26,
    fontWeight: 700,
    color: '#273338',
    margin: 0,
    lineHeight: '32px',
  },
  card: {
    backgroundColor: '#FFFFFF',
    border: '1px solid #DEE5D8',
    borderRadius: 14,
    overflow: 'hidden',
  },
  tabRow: {
    padding: '16px 24px',
    borderBottom: '1px solid #E7EDE2',
  },
  panel: {
    padding: '24px',
  },
  spinWrap: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: 160,
  },
};
