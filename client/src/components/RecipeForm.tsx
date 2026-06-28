import { useState, useRef, useCallback } from 'react';
import { Form, Input, InputNumber, Select, message } from 'antd';
import { Plus, Minus, Upload, Image } from 'lucide-react';
import type { Recipe, CreateRecipeInput } from '@recipe-management/shared';
import { useCategories } from '../hooks/useCategories';
import { useTags } from '../hooks/useTags';
import { uploadApi } from '../api/upload';

interface RecipeFormProps {
  initialValues?: Recipe;
  onSubmit: (values: CreateRecipeInput) => Promise<void>;
  loading: boolean;
}

interface IngredientRow {
  quantity: string;
  unit: string;
  name: string;
}

interface StepRow {
  instruction: string;
}

export default function RecipeForm({ initialValues, onSubmit, loading }: RecipeFormProps) {
  const [form] = Form.useForm();
  const { data: categories } = useCategories();
  const { data: tags } = useTags();

  const [imageUrl, setImageUrl] = useState<string | undefined>(
    initialValues?.imageUrl ?? undefined,
  );
  const [imagePreview, setImagePreview] = useState<string | undefined>(
    initialValues?.imageUrl ?? undefined,
  );
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [ingredients, setIngredients] = useState<IngredientRow[]>(
    initialValues?.ingredients?.length
      ? initialValues.ingredients
          .slice()
          .sort((a, b) => a.orderIndex - b.orderIndex)
          .map((i) => ({
            quantity: i.quantity != null ? String(i.quantity) : '',
            unit: i.unit ?? '',
            name: i.name,
          }))
      : [{ quantity: '', unit: '', name: '' }],
  );

  const [steps, setSteps] = useState<StepRow[]>(
    initialValues?.steps?.length
      ? initialValues.steps
          .slice()
          .sort((a, b) => a.orderIndex - b.orderIndex)
          .map((s) => ({ instruction: s.instruction }))
      : [{ instruction: '' }],
  );

  const [selectedCategories, setSelectedCategories] = useState<string[]>(
    initialValues?.categories?.map((c) => c.id) ?? [],
  );
  const [selectedTags, setSelectedTags] = useState<string[]>(
    initialValues?.tags?.map((t) => t.id) ?? [],
  );

  // Image handling
  const handleFile = useCallback(async (file: File) => {
    if (!file.type.startsWith('image/')) {
      message.error('Please upload an image file');
      return;
    }
    // Local preview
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

  // Ingredient helpers
  const updateIngredient = (index: number, field: keyof IngredientRow, value: string) => {
    setIngredients((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], [field]: value };
      return next;
    });
  };

  const addIngredient = () =>
    setIngredients((prev) => [...prev, { quantity: '', unit: '', name: '' }]);

  const removeIngredient = (index: number) =>
    setIngredients((prev) => prev.filter((_, i) => i !== index));

  // Step helpers
  const updateStep = (index: number, value: string) => {
    setSteps((prev) => {
      const next = [...prev];
      next[index] = { instruction: value };
      return next;
    });
  };

  const addStep = () => setSteps((prev) => [...prev, { instruction: '' }]);

  const removeStep = (index: number) =>
    setSteps((prev) => prev.filter((_, i) => i !== index));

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
        ingredients: ingredients
          .filter((i) => i.name.trim())
          .map((i, idx) => ({
            name: i.name.trim(),
            quantity: i.quantity ? parseFloat(i.quantity) : undefined,
            unit: i.unit.trim() || undefined,
            orderIndex: idx,
          })),
        steps: steps
          .filter((s) => s.instruction.trim())
          .map((s, idx) => ({
            instruction: s.instruction.trim(),
            orderIndex: idx,
          })),
        categoryIds: selectedCategories,
        tagIds: selectedTags,
      };
      await onSubmit(input);
    } catch {
      // form validation errors are shown inline
    }
  };

  return (
    <div style={styles.formWrapper}>
      <Form
        form={form}
        layout="vertical"
        initialValues={{
          title: initialValues?.title ?? '',
          description: initialValues?.description ?? '',
          servings: initialValues?.servings ?? undefined,
          prepTime: initialValues?.prepTime ?? undefined,
          cookTime: initialValues?.cookTime ?? undefined,
        }}
      >
        {/* Title */}
        <Form.Item
          name="title"
          label={<span style={styles.label}>Title</span>}
          rules={[{ required: true, message: 'Title is required' }]}
        >
          <Input style={styles.input} placeholder="e.g. Homemade Pasta Carbonara" />
        </Form.Item>

        {/* Description */}
        <Form.Item
          name="description"
          label={<span style={styles.label}>Description</span>}
        >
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

        {/* Ingredients */}
        <div style={{ marginBottom: 24 }}>
          <div style={styles.sectionTitle}>Ingredients</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {ingredients.map((ing, idx) => (
              <div key={idx} style={styles.ingredientRow}>
                <input
                  type="number"
                  value={ing.quantity}
                  onChange={(e) => updateIngredient(idx, 'quantity', e.target.value)}
                  placeholder="Qty"
                  style={{ ...styles.smallInput, width: 72 }}
                />
                <input
                  type="text"
                  value={ing.unit}
                  onChange={(e) => updateIngredient(idx, 'unit', e.target.value)}
                  placeholder="Unit"
                  style={{ ...styles.smallInput, width: 90 }}
                />
                <input
                  type="text"
                  value={ing.name}
                  onChange={(e) => updateIngredient(idx, 'name', e.target.value)}
                  placeholder="Ingredient name"
                  style={{ ...styles.smallInput, flex: 1 }}
                />
                <button
                  type="button"
                  onClick={() => removeIngredient(idx)}
                  style={styles.removeBtn}
                  title="Remove ingredient"
                >
                  <Minus size={16} strokeWidth={2} color="#DC2626" />
                </button>
              </div>
            ))}
          </div>
          <button type="button" onClick={addIngredient} style={styles.addRowBtn}>
            <Plus size={16} strokeWidth={2} color="#2B5748" />
            <span>Add Ingredient</span>
          </button>
        </div>

        {/* Steps */}
        <div style={{ marginBottom: 32 }}>
          <div style={styles.sectionTitle}>Instructions</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {steps.map((step, idx) => (
              <div key={idx} style={styles.stepRow}>
                <div style={styles.stepBadge}>{idx + 1}</div>
                <textarea
                  value={step.instruction}
                  onChange={(e) => updateStep(idx, e.target.value)}
                  placeholder={`Describe step ${idx + 1}…`}
                  rows={2}
                  style={{ ...styles.smallInput, flex: 1, resize: 'vertical', paddingTop: 8 }}
                />
                <button
                  type="button"
                  onClick={() => removeStep(idx)}
                  style={styles.removeBtn}
                  title="Remove step"
                >
                  <Minus size={16} strokeWidth={2} color="#DC2626" />
                </button>
              </div>
            ))}
          </div>
          <button type="button" onClick={addStep} style={styles.addRowBtn}>
            <Plus size={16} strokeWidth={2} color="#2B5748" />
            <span>Add Step</span>
          </button>
        </div>

        {/* Submit */}
        <button
          type="button"
          onClick={handleSubmit}
          disabled={loading || uploading}
          style={{
            ...styles.submitBtn,
            opacity: loading || uploading ? 0.7 : 1,
            cursor: loading || uploading ? 'not-allowed' : 'pointer',
          }}
        >
          {loading
            ? 'Saving…'
            : initialValues
            ? 'Update Recipe'
            : 'Create Recipe'}
        </button>
      </Form>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  formWrapper: {
    maxWidth: 720,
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
    marginBottom: 10,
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
  ingredientRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
  },
  stepRow: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: 10,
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
    marginTop: 6,
  },
  smallInput: {
    backgroundColor: '#F4F7F0',
    border: '1px solid #DEE5D8',
    borderRadius: 8,
    color: '#273338',
    fontSize: 14,
    padding: '6px 10px',
    fontFamily: 'Montserrat, sans-serif',
    outline: 'none',
  },
  removeBtn: {
    background: 'none',
    border: '1px solid #FCA5A5',
    borderRadius: 6,
    cursor: 'pointer',
    padding: '5px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    backgroundColor: '#FFF5F5',
    transition: 'background-color 140ms ease-out',
  },
  addRowBtn: {
    marginTop: 10,
    display: 'flex',
    alignItems: 'center',
    gap: 7,
    border: '2px dashed #DEE5D8',
    borderRadius: 8,
    backgroundColor: 'transparent',
    color: '#2B5748',
    fontSize: 13,
    fontWeight: 600,
    padding: '8px 16px',
    cursor: 'pointer',
    fontFamily: 'Montserrat, sans-serif',
    transition: 'border-color 140ms ease-out, background-color 140ms ease-out',
  },
  submitBtn: {
    width: '100%',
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
};
