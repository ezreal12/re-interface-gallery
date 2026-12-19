/**
 * InputForm Component
 *
 * User input form for creating new ComponentDefinition entries
 * Integrates with validation and state management
 */

import React, { useState } from 'react';
import { useInputForm, useFileToBase64 } from './input-hooks';
import { ComponentInputData } from './input-validator';

export interface InputFormProps {
  onSubmit: (data: ComponentInputData & { thumbnail?: string; tags: string[] }) => void;
  onError?: (error: string) => void;
  isLoading?: boolean;
  initialData?: Partial<ComponentInputData>;
  resetOnSubmit?: boolean;
}

export const InputForm: React.FC<InputFormProps> = ({
  onSubmit,
  onError,
  isLoading = false,
  initialData,
  resetOnSubmit = true
}) => {
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const { convert: fileToBase64, isConverting } = useFileToBase64();

  const {
    formData,
    errors,
    isSubmitting,
    handleChange,
    handleSubmit,
    handleReset
  } = useInputForm(
    async (data) => {
      let thumbnailBase64: string | undefined;

      if (data.thumbnail) {
        try {
          thumbnailBase64 = await fileToBase64(data.thumbnail);
        } catch (err) {
          onError?.('Failed to process thumbnail image');
          return;
        }
      }

      const tagsArray = Array.isArray(data.tags)
        ? (data.tags || []) as string[]
        : [];

      const submissionData: any = {
        name: data.name,
        html: data.html,
        css: data.css,
        javascript: data.javascript || undefined,
        description: data.description,
        author: data.author,
        tags: tagsArray,
        thumbnail: thumbnailBase64,
        category: data.category || 'Other'
      };

      onSubmit(submissionData);

      setSuccessMessage('✅ Component added successfully!');
      setTimeout(() => setSuccessMessage(null), 3000);

      if (resetOnSubmit) {
        handleReset();
      }
    },
    onError,
    initialData
  );

  const handleTagsChange = (value: string) => {
    const tagsArray = value.split(',').map(t => t.trim()).filter(Boolean);
    handleChange('tags', tagsArray);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleChange('thumbnail', file);
    }
  };

  const disabled = isLoading || isSubmitting || isConverting;

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white rounded-lg shadow-md mb-8">
      <h2 className="text-2xl font-bold mb-6 text-gray-800">Add New Component</h2>

      {successMessage && (
        <div className="mb-4 p-3 bg-green-100 border border-green-400 text-green-700 rounded">
          {successMessage}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
              Component Name <span className="text-red-500">*</span>
            </label>
            <input
              id="name"
              type="text"
              value={formData.name}
              onChange={(e) => handleChange('name', e.target.value)}
              disabled={disabled}
              placeholder="e.g., Gradient Button"
              className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                errors.name ? 'border-red-500' : 'border-gray-300'
              }`}
            />
            {errors.name && (
              <p className="mt-1 text-sm text-red-600">{errors.name}</p>
            )}
          </div>

          <div>
            <label htmlFor="author" className="block text-sm font-medium text-gray-700 mb-1">
              Author <span className="text-red-500">*</span>
            </label>
            <input
              id="author"
              type="text"
              value={formData.author}
              onChange={(e) => handleChange('author', e.target.value)}
              disabled={disabled}
              placeholder="Your name"
              className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                errors.author ? 'border-red-500' : 'border-gray-300'
              }`}
            />
            {errors.author && (
              <p className="mt-1 text-sm text-red-600">{errors.author}</p>
            )}
          </div>
        </div>

        <div>
          <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
            Description <span className="text-red-500">*</span>
          </label>
          <textarea
            id="description"
            value={formData.description}
            onChange={(e) => handleChange('description', e.target.value)}
            disabled={disabled}
            rows={3}
            placeholder="Brief description of the component (max 200 characters)"
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 resize-vertical ${
              errors.description ? 'border-red-500' : 'border-gray-300'
            }`}
          />
          <div className="flex justify-between items-center mt-1">
            {errors.description ? (
              <p className="text-sm text-red-600">{errors.description}</p>
            ) : (
              <p className="text-sm text-gray-500">{formData.description.length}/200 characters</p>
            )}
          </div>
        </div>

        <div>
          <label htmlFor="html" className="block text-sm font-medium text-gray-700 mb-1">
            HTML Code <span className="text-red-500">*</span>
          </label>
          <textarea
            id="html"
            value={formData.html}
            onChange={(e) => handleChange('html', e.target.value)}
            disabled={disabled}
            rows={10}
            placeholder="<div>Your HTML code here...</div>"
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono text-sm resize-vertical ${
              errors.html ? 'border-red-500' : 'border-gray-300'
            }`}
          />
          {errors.html && (
            <p className="mt-1 text-sm text-red-600">{errors.html}</p>
          )}
        </div>

        <div>
          <label htmlFor="css" className="block text-sm font-medium text-gray-700 mb-1">
            CSS Code <span className="text-red-500">*</span>
          </label>
          <textarea
            id="css"
            value={formData.css}
            onChange={(e) => handleChange('css', e.target.value)}
            disabled={disabled}
            rows={8}
            placeholder=".your-class { /* CSS styles here */ }"
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono text-sm resize-vertical ${
              errors.css ? 'border-red-500' : 'border-gray-300'
            }`}
          />
          {errors.css && (
            <p className="mt-1 text-sm text-red-600">{errors.css}</p>
          )}
        </div>

        <div>
          <label htmlFor="javascript" className="block text-sm font-medium text-gray-700 mb-1">
            JavaScript Code (Optional)
          </label>
          <textarea
            id="javascript"
            value={formData.javascript}
            onChange={(e) => handleChange('javascript', e.target.value)}
            disabled={disabled}
            rows={5}
            placeholder="// Optional JavaScript code"
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono text-sm resize-vertical ${
              errors.javascript ? 'border-red-500' : 'border-gray-300'
            }`}
          />
          {errors.javascript && (
            <p className="mt-1 text-sm text-red-600">{errors.javascript}</p>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="tags" className="block text-sm font-medium text-gray-700 mb-1">
              Tags (Optional)
            </label>
            <input
              id="tags"
              type="text"
              value={Array.isArray(formData.tags) ? formData.tags.join(', ') : ''}
              onChange={(e) => handleTagsChange(e.target.value)}
              disabled={disabled}
              placeholder="button, interactive, animation"
              className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                errors.tags ? 'border-red-500' : 'border-gray-300'
              }`}
            />
            {errors.tags && (
              <p className="mt-1 text-sm text-red-600">{errors.tags}</p>
            )}
            <p className="mt-1 text-xs text-gray-500">Separate tags with commas (max 10)</p>
          </div>

          <div>
            <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-1">
              Category (Optional)
            </label>
            <select
              id="category"
              value={formData.category}
              onChange={(e) => handleChange('category', e.target.value)}
              disabled={disabled}
              className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                errors.category ? 'border-red-500' : 'border-gray-300'
              }`}
            >
              <option value="Button">Button</option>
              <option value="Card">Card</option>
              <option value="Form">Form</option>
              <option value="Layout">Layout</option>
              <option value="Navigation">Navigation</option>
              <option value="Other">Other</option>
            </select>
            {errors.category && (
              <p className="mt-1 text-sm text-red-600">{errors.category}</p>
            )}
          </div>
        </div>

        <div>
          <label htmlFor="thumbnail" className="block text-sm font-medium text-gray-700 mb-1">
            Thumbnail Image (Optional)
          </label>
          <input
            id="thumbnail"
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            disabled={disabled}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              errors.thumbnail ? 'border-red-500' : 'border-gray-300'
            }`}
          />
          {errors.thumbnail && (
            <p className="mt-1 text-sm text-red-600">{errors.thumbnail}</p>
          )}
          <p className="mt-1 text-xs text-gray-500">Image files only, max 500KB</p>
        </div>

        <div className="flex gap-4 pt-4">
          <button
            type="submit"
            disabled={disabled}
            className={`flex-1 px-6 py-3 bg-blue-600 text-white font-semibold rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors ${
              disabled ? 'opacity-50 cursor-not-allowed' : ''
            }`}
          >
            {isSubmitting || isConverting ? 'Adding Component...' : 'Add Component'}
          </button>

          <button
            type="button"
            onClick={handleReset}
            disabled={disabled}
            className="px-6 py-3 bg-gray-200 text-gray-700 font-semibold rounded-md hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-offset-2 transition-colors"
          >
            Reset Form
          </button>
        </div>

        {errors.submit && (
          <div className="mt-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
            {errors.submit}
          </div>
        )}
      </form>
    </div>
  );
};
