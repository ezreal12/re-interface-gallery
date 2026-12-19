/**
 * Input Form Custom Hooks
 *
 * Provides stateful form logic and validation integration
 */

import { useState, useCallback, FormEvent } from 'react';
import {
  validateComponentData,
  ComponentInputData,
  FieldValidationErrors
} from './input-validator';

export interface UseInputFormReturn {
  formData: ComponentInputData;
  errors: FieldValidationErrors;
  isSubmitting: boolean;
  hasErrors: boolean;
  handleChange: (field: keyof ComponentInputData, value: any) => void;
  handleSubmit: (e: FormEvent) => Promise<void>;
  handleReset: () => void;
  handleValidate: (field: keyof ComponentInputData) => boolean;
}

const initialFormData: ComponentInputData = {
  name: '',
  html: '',
  css: '',
  javascript: '',
  description: '',
  author: '',
  tags: [],
  category: 'Other'
};

export function useInputForm(
  onSubmit?: (data: ComponentInputData) => void | Promise<void>,
  onError?: (error: string) => void,
  initialData?: Partial<ComponentInputData>
): UseInputFormReturn {
  const [formData, setFormData] = useState<ComponentInputData>({
    ...initialFormData,
    ...initialData
  });

  const [errors, setErrors] = useState<FieldValidationErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = useCallback((field: keyof ComponentInputData, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));

    if (errors[field]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  }, [errors]);

  const handleValidate = useCallback((field: keyof ComponentInputData): boolean => {
    const validation = validateComponentData({ [field]: formData[field] });
    if (!validation.valid && validation.errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: validation.errors[field]
      }));
      return false;
    }
    return true;
  }, [formData]);

  const handleSubmit = useCallback(async (e: FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const validation = validateComponentData(formData);

      if (!validation.valid) {
        setErrors(validation.errors);
        const errorMessage = `Validation failed: ${Object.keys(validation.errors).length} error(s)`;
        onError?.(errorMessage);
        setIsSubmitting(false);
        return;
      }

      setErrors({});

      if (onSubmit) {
        await onSubmit(formData);
      }

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      onError?.(errorMessage);
      setErrors({ submit: errorMessage });
    } finally {
      setIsSubmitting(false);
    }
  }, [formData, onSubmit, onError]);

  const handleReset = useCallback(() => {
    setFormData(initialFormData);
    setErrors({});
    setIsSubmitting(false);
  }, []);

  return {
    formData,
    errors,
    isSubmitting,
    hasErrors: Object.keys(errors).length > 0,
    handleChange,
    handleSubmit,
    handleReset,
    handleValidate
  };
}

export function useValidation(data: Partial<ComponentInputData>) {
  const [errors, setErrors] = useState<FieldValidationErrors>({});

  const validate = useCallback(() => {
    const result = validateComponentData(data);
    setErrors(result.errors);
    return result.valid;
  }, [data]);

  const clearError = useCallback((field: string) => {
    setErrors(prev => {
      const newErrors = { ...prev };
      delete newErrors[field];
      return newErrors;
    });
  }, []);

  const clearAllErrors = useCallback(() => {
    setErrors({});
  }, []);

  return {
    errors,
    isValid: Object.keys(errors).length === 0,
    validate,
    clearError,
    clearAllErrors
  };
}

export function useFileToBase64() {
  const [isConverting, setIsConverting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const convert = useCallback((file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      setIsConverting(true);
      setError(null);

      const reader = new FileReader();

      reader.onload = () => {
        setIsConverting(false);
        if (typeof reader.result === 'string') {
          resolve(reader.result);
        } else {
          const err = 'Failed to convert file to base64';
          setError(err);
          reject(new Error(err));
        }
      };

      reader.onerror = () => {
        setIsConverting(false);
        const err = 'File reading failed';
        setError(err);
        reject(new Error(err));
      };

      reader.readAsDataURL(file);
    });
  }, []);

  return {
    convert,
    isConverting,
    error
  };
}
