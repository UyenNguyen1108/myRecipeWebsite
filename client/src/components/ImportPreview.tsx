import { useState, useRef, useCallback } from 'react';
import { Form, Input, InputNumber, Select, message } from 'antd';
import { CheckCircle, Upload, Image } from 'lucide-react';
import type { ImportedRecipe, CreateRecipeInput } from '@recipe-management/shared';
import { uploadApi } from '../api/upload';
import { useCategories } from '../hooks/useCategories';
import { useTags } from '../hooks/useTags';

interface ImportPreviewProps {
  recipe: ImportedRecipe;
  onSave: (input: CreateRecipeInput) => Promise<void>;
  onCancel: () => void;
  loading: boolean;
}

export default function ImportPreview({ recipe, onSave, onCancel, loading }: ImportPreviewProps) {
  const [form] = Form.useForm();
  const { data: categories } = useCategories();
  const { data: tags } = useTags();

  const [imageUrl, setImageUrl] = useState<string | undefined>(recipe.imageUrl);
  const [imagePreview, setImagePreview] = useState<string | undefined>(recipe.imageUrl);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(async (file: File) => {
    if (!file.type.startsWith('image/')) {
      message.error('Please upload an image file');
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => setImagePreview(e.target?.result as string);
    reader.readAsDataURL(file);

    setUploading(true);
    try {
      const result = await uploadApi.upload(file);
      setImageUrl(result.url);
      setImagePreview(result.url);
      message.success('Image uploaded');
    } catch {
      message.error('Failed to upload image');
      setImagePreview(undefined);
    } finally {
      setUploading(false);
    }
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setDragOver(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile],
  );

  const handleFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) handleFile(file);
    },
    [handleFile],
  );

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      const input: CreateRecipeInput = {
        title: values.title,
        description: values.description || undefined,
        servings: values.servings || undefined,
        prepTime: values.prepTime || undefined,
        cookTime: values.cookTime || undefined,
        imageUrl: imageUrl || undefined,
        sourceUrl: recipe.sourceUrl,
        ingredients: recipe.ingredients.map((ing, idx) => ({
          name: ing.name,
          quantity: ing.quantity,
          unit: ing.unit,
          orderIndex: idx,
        })),
        steps: recipe.steps.map((step, idx) => ({
          instruction: step.instruction,
          orderIndex: idx,
        })),
        categoryIds: selectedCategories,
        tagIds: selectedTags,
      };
      await onSave(input);
    } catch {
      // form validation errors shown inline
    }
  };

  return (
    <div style={styles.wrapper}>
      {/* Success banner */}
      <div style={styles.successBanner}>
        <CheckCircle size={18} color="#2B5748" strokeWidth={2} />
        <span style={styles.successText}>
          Recipe parsed successfully — review and edit before saving.
        </span>
      </div>

      <Form
        form={form}
        layout="vertical"
        initialValues={{
          title: recipe.title,
          description: recipe.description ?? '',
          servings: recipe.servings ?? undefined,
          prepTime: recipe.prepTime ?? undefined,
          cookTime: recipe.cookTime ?? undefined,
        }}
      >
        {/* Title */}
        <Form.Item
          name="title"
          label={<span style={styles.label}>Title</span>}
          rules={[{ required: true, message: 'Title is required' }]}
        >
          <Input style={styles.input} placeholder="Recipe title" />
        </Form.Item>

        {/* Description */}
        <Form.Item name="description" label={<span style={styles.label}>Description</span>}>
          <Input.TextArea
            rows={3}
            style={{ ...styles.input, resize: 'vertical' }}
            placeholder="A short description of the recipe…"
          />
        </Form.Item>

        {/* 3-up number inputs */}
        <div style={styles.threeUp}>
          <Form.Item name="servings" label={<span style={styles.label}>Servings</span>} style={{ flex: 1 }}>
            <InputNumber min={1} style={{ ...styles.input, width: '100%' }} placeholder="4" />
          </Form.Item>
          <Form.Item name="prepTime" label={<span style={styles.label}>Prep (min)</span>} style={{ flex: 1 }}>
            <InputNumber min={0} style={{ ...styles.input, width: '100%' }} placeholder="10" />
          </Form.Item>
          <Form.Item name="cookTime" label={<span style={styles.label}>Cook (min)</span>} style={{ flex: 1 }}>
            <InputNumber min={0} style={{ ...styles.input, width: '100%' }} placeholder="20" />
          </Form.Item>
        </div>

        {/* Image upload */}
        <div style={{ marginBottom: 24 }}>
          <div style={styles.label}>Recipe Image</div>
          <div
            style={{
              ...styles.dropzone,
              ...(dragOver ? styles.dropzoneActive : {}),
            }}
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              style={{ display: 'none' }}
              onChange={handleFileInput}
            />
            {imagePreview ? (
              <div style={styles.previewWrapper}>
                <img
                  src={imagePreview}
                  alt="Recipe preview"
                  style={styles.previewImage}
                />
                <div style={styles.previewOverlay}>
                  <Upload size={20} color="#fff" strokeWidth={1.8} />
                  <span style={{ color: '#fff', fontSize: 13, fontWeight: 500 }}>
                    {uploading ? 'Uploading…' : 'Change image'}
                  </span>
                </div>
              </div>
            ) : (
              <div style={styles.dropzoneContent}>
                {uploading ? (
                  <span style={styles.dropzoneText}>Uploading…</span>
                ) : (
                  <>
                    <Image size={32} color="#9CB080" strokeWidth={1.4} />
                    <span style={styles.dropzoneText}>
                      Drag &amp; drop an image here, or click to browse
                    </span>
                    <span style={styles.dropzoneHint}>JPEG, PNG, or WebP</span>
                  </>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Categories */}
        <div style={{ marginBottom: 24 }}>
          <div style={styles.label}>Categories</div>
          <Select
            mode="multiple"
            style={{ width: '100%' }}
            placeholder="Select categories…"
            value={selectedCategories}
            onChange={setSelectedCategories}
            options={categories?.map((c) => ({ value: c.id, label: c.name })) ?? []}
            tagRender={(props) => (
              <span style={styles.chip}>
                {props.label}
                <button
                  onClick={(e) => { e.stopPropagation(); props.onClose(); }}
                  style={styles.chipClose}
                >
                  ×
                </button>
              </span>
            )}
          />
        </div>

        {/* Tags */}
        <div style={{ marginBottom: 24 }}>
          <div style={styles.label}>Tags</div>
          <Select
            mode="multiple"
            style={{ width: '100%' }}
            placeholder="Select tags…"
            value={selectedTags}
            onChange={setSelectedTags}
            options={tags?.map((t) => ({ value: t.id, label: t.name })) ?? []}
            tagRender={(props) => (
              <span style={{ ...styles.chip, ...styles.tagChip }}>
                {props.label}
                <button
                  onClick={(e) => { e.stopPropagation(); props.onClose(); }}
                  style={styles.chipClose}
                >
                  ×
                </button>
              </span>
            )}
          />
        </div>
      </Form>

      {/* Read-only ingredients */}
      <div style={{ marginBottom: 24 }}>
        <div style={styles.sectionTitle}>
          Ingredients
          <span style={styles.sectionCount}>{recipe.ingredients.length}</span>
        </div>
        <div style={styles.readonlyList}>
          {recipe.ingredients.map((ing, idx) => (
            <div key={idx} style={styles.readonlyItem}>
              <span style={styles.bullet} />
              <span style={styles.readonlyItemText}>
                {ing.quantity != null && (
                  <strong style={styles.quantity}>{ing.quantity} </strong>
                )}
                {ing.unit && <span style={styles.unit}>{ing.unit} </span>}
                {ing.name}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Read-only steps */}
      <div style={{ marginBottom: 32 }}>
        <div style={styles.sectionTitle}>
          Instructions
          <span style={styles.sectionCount}>{recipe.steps.length}</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {recipe.steps.map((step, idx) => (
            <div key={idx} style={styles.stepRow}>
              <div style={styles.stepBadge}>{idx + 1}</div>
              <p style={styles.stepText}>{step.instruction}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Action buttons */}
      <div style={styles.actions}>
        <button
          type="button"
          onClick={handleSubmit}
          disabled={loading || uploading}
          style={{
            ...styles.saveBtn,
            opacity: loading || uploading ? 0.7 : 1,
            cursor: loading || uploading ? 'not-allowed' : 'pointer',
          }}
        >
          {loading ? 'Saving…' : 'Save Recipe'}
        </button>
        <button
          type="button"
          onClick={onCancel}
          disabled={loading}
          style={styles.cancelBtn}
        >
          Cancel
        </button>
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  wrapper: {
    maxWidth: 720,
  },
  successBanner: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#EAF5EF',
    border: '1px solid #9CB080',
    borderRadius: 10,
    padding: '12px 16px',
    marginBottom: 28,
  },
  successText: {
    fontSize: 14,
    color: '#2B5748',
    fontWeight: 500,
  },
  label: {
    fontSize: 13,
    fontWeight: 600,
    color: '#273338',
    marginBottom: 6,
    display: 'block',
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: 700,
    color: '#273338',
    marginBottom: 12,
    display: 'flex',
    alignItems: 'center',
    gap: 8,
  },
  sectionCount: {
    fontSize: 12,
    fontWeight: 600,
    color: '#618764',
    backgroundColor: '#EAF5EF',
    borderRadius: 20,
    padding: '1px 8px',
  },
  input: {
    backgroundColor: '#F4F7F0',
    border: '1px solid #DEE5D8',
    borderRadius: 8,
    color: '#273338',
    fontSize: 14,
  },
  threeUp: {
    display: 'flex',
    gap: 16,
    marginBottom: 8,
  },
  dropzone: {
    border: '2px dashed #DEE5D8',
    borderRadius: 12,
    backgroundColor: '#F4F7F0',
    cursor: 'pointer',
    overflow: 'hidden',
    transition: 'border-color 140ms ease-out',
    minHeight: 160,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dropzoneActive: {
    borderColor: '#2B5748',
    backgroundColor: '#EAF0EC',
  },
  dropzoneContent: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 10,
    padding: '32px 24px',
  },
  dropzoneText: {
    fontSize: 14,
    color: '#48564E',
    fontWeight: 500,
    textAlign: 'center' as const,
  },
  dropzoneHint: {
    fontSize: 12,
    color: '#8E9D93',
  },
  previewWrapper: {
    position: 'relative',
    width: '100%',
    height: 220,
  },
  previewImage: {
    width: '100%',
    height: '100%',
    objectFit: 'cover' as const,
    display: 'block',
  },
  previewOverlay: {
    position: 'absolute',
    inset: 0,
    backgroundColor: 'rgba(0,0,0,0.35)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    opacity: 0,
    transition: 'opacity 140ms ease-out',
  },
  chip: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#2B5748',
    color: '#EAF0EC',
    fontSize: 12,
    fontWeight: 600,
    padding: '2px 8px',
    borderRadius: 20,
    margin: '2px 4px 2px 0',
  },
  tagChip: {
    backgroundColor: '#EBEFE5',
    color: '#5E6B61',
  },
  chipClose: {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    color: 'inherit',
    padding: '0 0 0 2px',
    fontSize: 14,
    lineHeight: 1,
    fontFamily: 'inherit',
  },
  readonlyList: {
    display: 'flex',
    flexDirection: 'column',
    gap: 6,
    backgroundColor: '#F4F7F0',
    border: '1px solid #DEE5D8',
    borderRadius: 10,
    padding: '12px 16px',
  },
  readonlyItem: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: 10,
  },
  bullet: {
    width: 6,
    height: 6,
    borderRadius: '50%',
    backgroundColor: '#9CB080',
    marginTop: 7,
    flexShrink: 0,
  },
  readonlyItemText: {
    fontSize: 14,
    color: '#48564E',
    lineHeight: 1.5,
  },
  quantity: {
    color: '#273338',
    fontWeight: 700,
  },
  unit: {
    color: '#618764',
  },
  stepRow: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: 12,
    backgroundColor: '#F4F7F0',
    border: '1px solid #DEE5D8',
    borderRadius: 10,
    padding: '12px 14px',
  },
  stepBadge: {
    width: 28,
    height: 28,
    borderRadius: '50%',
    backgroundColor: '#2B5748',
    color: '#EAF0EC',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: 13,
    fontWeight: 700,
    flexShrink: 0,
  },
  stepText: {
    fontSize: 14,
    color: '#48564E',
    lineHeight: 1.6,
    margin: 0,
    paddingTop: 3,
  },
  actions: {
    display: 'flex',
    gap: 12,
    alignItems: 'center',
  },
  saveBtn: {
    flex: 1,
    backgroundColor: '#2B5748',
    color: '#EAF0EC',
    border: 'none',
    borderRadius: 10,
    fontSize: 15,
    fontWeight: 700,
    padding: '14px 24px',
    cursor: 'pointer',
    fontFamily: 'Montserrat, sans-serif',
    transition: 'background-color 140ms ease-out',
    letterSpacing: '0.3px',
  },
  cancelBtn: {
    backgroundColor: 'transparent',
    color: '#48564E',
    border: '1.5px solid #DEE5D8',
    borderRadius: 10,
    fontSize: 14,
    fontWeight: 600,
    padding: '13px 24px',
    cursor: 'pointer',
    fontFamily: 'Montserrat, sans-serif',
    transition: 'border-color 140ms ease-out, color 140ms ease-out',
  },
};
