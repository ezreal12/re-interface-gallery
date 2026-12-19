# Team 2 Complete Code Snippets

**Team**: Input Form & Validation Development
**Date**: 2025-12-07
**Status**: ✅ Completed

---

## Snippet 1: Individual Field Validation

```typescript
import {
  validateComponentName,
  validateHTMLCode,
  validateCSSCode
} from '@/components/input-form';

const nameResult = validateComponentName('My Button');
if (!nameResult.valid) {
  console.error(nameResult.error);
}

const htmlResult = validateHTMLCode('<button>Click</button>');
console.log(htmlResult.valid);

const cssResult = validateCSSCode('button { padding: 10px; }');
console.log(cssResult.valid);
```

---

## Snippet 2: Complete Form Data Validation

```typescript
import { validateComponentData } from '@/components/input-form';

const formData = {
  name: 'Gradient Button',
  html: '<button class="btn">Click</button>',
  css: '.btn { background: linear-gradient(...); }',
  javascript: 'console.log("clicked");',
  description: 'A beautiful gradient button',
  author: 'John Doe',
  tags: ['button', 'gradient'],
  category: 'Button'
};

const validation = validateComponentData(formData);

if (validation.valid) {
  console.log('✅ All fields valid');
} else {
  console.error('❌ Validation errors:', validation.errors);
}
```

---

## Snippet 3: XSS Attack Prevention

```typescript
import { validateHTMLCode, validateJSCode } from '@/components/input-form';

const dangerousHTML = '<script>alert("XSS")</script><div>Content</div>';
const htmlResult = validateHTMLCode(dangerousHTML);
console.log(htmlResult);

const dangerousJS = 'eval("malicious code"); doSomething();';
const jsResult = validateJSCode(dangerousJS);
console.log(jsResult);
```

---

## Snippet 4: useInputForm Hook (Basic)

```typescript
import { useInputForm } from '@/components/input-form';

function MyForm() {
  const {
    formData,
    errors,
    handleChange,
    handleSubmit,
    handleReset
  } = useInputForm(
    (data) => {
      console.log('Submitted:', data);
    },
    (error) => {
      alert(`Error: ${error}`);
    }
  );

  return (
    <form onSubmit={handleSubmit}>
      <input
        value={formData.name}
        onChange={(e) => handleChange('name', e.target.value)}
      />
      {errors.name && <span>{errors.name}</span>}
      <button type="submit">Submit</button>
      <button type="button" onClick={handleReset}>Reset</button>
    </form>
  );
}
```

---

## Snippet 5: useInputForm Hook (With Async Submission)

```typescript
import { useInputForm } from '@/components/input-form';

function AsyncForm() {
  const {
    formData,
    errors,
    isSubmitting,
    handleChange,
    handleSubmit
  } = useInputForm(
    async (data) => {
      await new Promise(resolve => setTimeout(resolve, 2000));
      console.log('Async submission complete');
    }
  );

  return (
    <form onSubmit={handleSubmit}>
      <textarea
        value={formData.html}
        onChange={(e) => handleChange('html', e.target.value)}
      />
      <button type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Submitting...' : 'Submit'}
      </button>
    </form>
  );
}
```

---

## Snippet 6: File to Base64 Conversion

```typescript
import { useFileToBase64 } from '@/components/input-form';

function ThumbnailUploader() {
  const { convert, isConverting, error } = useFileToBase64();
  const [base64, setBase64] = useState<string | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      try {
        const result = await convert(file);
        setBase64(result);
      } catch (err) {
        console.error('Conversion failed:', err);
      }
    }
  };

  return (
    <div>
      <input type="file" onChange={handleFileChange} accept="image/*" />
      {isConverting && <p>Converting...</p>}
      {error && <p>Error: {error}</p>}
      {base64 && <img src={base64} alt="Preview" />}
    </div>
  );
}
```

---

## Snippet 7: InputForm Component (Full Integration)

```typescript
import { InputForm } from '@/components/input-form';
import { useComponentHandlers } from '@/hooks/useComponentHandlers';

function App() {
  const { addComponent } = useComponentHandlers();

  const handleFormSubmit = (formData) => {
    const newComponent = {
      ...formData,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString()
    };

    addComponent(newComponent);
  };

  const handleFormError = (error) => {
    console.error('Form validation error:', error);
  };

  return (
    <div className="app">
      <InputForm
        onSubmit={handleFormSubmit}
        onError={handleFormError}
        resetOnSubmit={true}
      />
      <GalleryContainer />
    </div>
  );
}
```

---

## Snippet 8: Tags Validation

```typescript
import { validateTags } from '@/components/input-form';

const validTags = ['button', 'interactive', 'animation'];
const result1 = validateTags(validTags);
console.log(result1.valid);

const tooManyTags = Array(15).fill('tag');
const result2 = validateTags(tooManyTags);
console.log(result2.error);

const invalidChars = ['button!', 'with spaces', 'valid-tag'];
const result3 = validateTags(invalidChars);
console.log(result3.error);
```

---

## Snippet 9: Thumbnail Validation

```typescript
import { validateThumbnail } from '@/components/input-form';

function validateFileInput(file: File) {
  const result = validateThumbnail(file);

  if (!result.valid) {
    alert(result.error);
    return false;
  }

  console.log('✅ File is valid');
  return true;
}

const mockFile = new File([''], 'image.png', { type: 'image/png' });
validateFileInput(mockFile);
```

---

## Snippet 10: Edit Mode (Initial Data)

```typescript
import { InputForm } from '@/components/input-form';

function EditComponentPage({ component }) {
  const handleUpdate = (formData) => {
    updateComponentInStore(component.id, formData);
  };

  return (
    <InputForm
      onSubmit={handleUpdate}
      initialData={{
        name: component.name,
        description: component.description,
        html: component.html,
        css: component.css,
        javascript: component.javascript,
        author: component.author,
        tags: component.tags,
        category: component.category
      }}
      resetOnSubmit={false}
    />
  );
}
```

---

## Snippet 11: Custom Validation (Before Submission)

```typescript
import { useInputForm, validateComponentData } from '@/components/input-form';

function CustomValidationForm() {
  const { formData, handleChange, handleSubmit } = useInputForm();

  const customSubmit = async (e: FormEvent) => {
    e.preventDefault();

    const validation = validateComponentData(formData);

    if (!validation.valid) {
      const errorCount = Object.keys(validation.errors).length;
      alert(`Found ${errorCount} validation errors`);
      console.error(validation.errors);
      return;
    }

    console.log('Custom logic before submission');
    await handleSubmit(e);
  };

  return (
    <form onSubmit={customSubmit}>
      {/* Form fields */}
    </form>
  );
}
```

---

## Snippet 12: Error Display Component

```typescript
interface ErrorMessageProps {
  error?: string;
  fieldName: string;
}

function ErrorMessage({ error, fieldName }: ErrorMessageProps) {
  if (!error) return null;

  return (
    <div className="mt-1 flex items-center text-sm text-red-600">
      <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
      </svg>
      <span>{error}</span>
    </div>
  );
}

function FormFieldWithError() {
  const { formData, errors, handleChange } = useInputForm();

  return (
    <div>
      <input
        value={formData.name}
        onChange={(e) => handleChange('name', e.target.value)}
        className={errors.name ? 'border-red-500' : 'border-gray-300'}
      />
      <ErrorMessage error={errors.name} fieldName="name" />
    </div>
  );
}
```

---

## Snippet 13: Success Toast Integration

```typescript
import { InputForm } from '@/components/input-form';
import { useState } from 'react';

function FormWithToast() {
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleSubmit = (formData) => {
    addComponent(formData);

    setSuccessMessage('✅ Component added successfully!');

    setTimeout(() => {
      setSuccessMessage(null);
    }, 3000);
  };

  return (
    <div>
      {successMessage && (
        <div className="fixed top-4 right-4 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg">
          {successMessage}
        </div>
      )}

      <InputForm onSubmit={handleSubmit} />
    </div>
  );
}
```

---

## Snippet 14: Controlled vs Uncontrolled Form

```typescript
import { useInputForm } from '@/components/input-form';

function ControlledForm() {
  const {
    formData,
    handleChange,
    handleSubmit
  } = useInputForm((data) => console.log(data));

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="text"
        value={formData.name}
        onChange={(e) => handleChange('name', e.target.value)}
      />
    </form>
  );
}
```

---

## Snippet 15: Multi-Step Form Integration

```typescript
import { useInputForm } from '@/components/input-form';
import { useState } from 'react';

function MultiStepForm() {
  const [step, setStep] = useState(1);
  const { formData, errors, handleChange, handleSubmit } = useInputForm(
    (data) => {
      console.log('Final submission:', data);
    }
  );

  const nextStep = () => {
    if (step === 1) {
      const step1Valid = !errors.name && !errors.author;
      if (step1Valid) setStep(2);
    } else if (step === 2) {
      const step2Valid = !errors.html && !errors.css;
      if (step2Valid) setStep(3);
    }
  };

  return (
    <div>
      {step === 1 && (
        <div>
          <input
            value={formData.name}
            onChange={(e) => handleChange('name', e.target.value)}
          />
          <button onClick={nextStep}>Next</button>
        </div>
      )}

      {step === 2 && (
        <div>
          <textarea
            value={formData.html}
            onChange={(e) => handleChange('html', e.target.value)}
          />
          <button onClick={() => setStep(1)}>Back</button>
          <button onClick={nextStep}>Next</button>
        </div>
      )}

      {step === 3 && (
        <div>
          <button onClick={() => setStep(2)}>Back</button>
          <button onClick={handleSubmit}>Submit</button>
        </div>
      )}
    </div>
  );
}
```

---

**Total Snippets**: 15
**Status**: ✅ Complete
**Coverage**: All major use cases covered
