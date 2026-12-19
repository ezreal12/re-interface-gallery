import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import type { ComponentMetadata } from '@/types/component';

interface MetadataPanelProps {
  component: ComponentMetadata;
}

export function MetadataPanel({ component }: MetadataPanelProps): JSX.Element {
  const [copied, setCopied] = useState(false);

  const formatDate = (dateString: string): string => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });
    } catch {
      return dateString;
    }
  };

  const handleCopyAll = async () => {
    try {
      const allCode = `
<!-- HTML -->
${component.html}

/* CSS */
${component.css}

${component.javascript ? `// JavaScript\n${component.javascript}` : ''}
`.trim();

      await navigator.clipboard.writeText(allCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy all code:', err);
    }
  };

  return (
    <div className="metadata-panel">
      <div className="metadata-panel__section">
        <h3 className="metadata-panel__title">Information</h3>

        <div className="metadata-panel__field">
          <span className="metadata-panel__label">Author</span>
          <span className="metadata-panel__value">{component.author}</span>
        </div>

        <div className="metadata-panel__field">
          <span className="metadata-panel__label">Created</span>
          <span className="metadata-panel__value">{formatDate(component.createdAt)}</span>
        </div>

        {component.updatedAt && (
          <div className="metadata-panel__field">
            <span className="metadata-panel__label">Updated</span>
            <span className="metadata-panel__value">{formatDate(component.updatedAt)}</span>
          </div>
        )}

        <div className="metadata-panel__field">
          <span className="metadata-panel__label">Category</span>
          <span className="metadata-panel__value metadata-panel__category">
            {component.category}
          </span>
        </div>
      </div>

      <div className="metadata-panel__section">
        <h3 className="metadata-panel__title">Description</h3>
        <p className="metadata-panel__description">{component.description}</p>
      </div>

      <div className="metadata-panel__section">
        <h3 className="metadata-panel__title">Tags</h3>
        <div className="metadata-panel__tags">
          {component.tags.map((tag) => (
            <span key={tag} className="metadata-panel__tag">
              {tag}
            </span>
          ))}
        </div>
      </div>

      <div className="metadata-panel__section">
        <h3 className="metadata-panel__title">Actions</h3>
        <div className="metadata-panel__actions">
          <Button
            onClick={handleCopyAll}
            variant="primary"
            size="md"
            className="metadata-panel__button"
          >
            {copied ? (
              <>
                <svg className="metadata-panel__icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                Copied All!
              </>
            ) : (
              <>
                <svg className="metadata-panel__icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
                Copy All Code
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
