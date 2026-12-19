import { useState, useMemo } from 'react';
import { Button } from '@/components/ui/Button';
import { formatHTML, formatCSS, formatJS } from '@/utils/code-formatter';

interface CodeViewerProps {
  code: string;
  language: 'html' | 'css' | 'javascript';
}

export function CodeViewer({ code, language }: CodeViewerProps): JSX.Element {
  const [copied, setCopied] = useState(false);

  const formattedCode = useMemo(() => {
    if (!code || code.trim().length === 0) {
      return '';
    }

    switch (language) {
      case 'html':
        return formatHTML(code);
      case 'css':
        return formatCSS(code);
      case 'javascript':
        return formatJS(code);
      default:
        return code;
    }
  }, [code, language]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(formattedCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy code:', err);
    }
  };

  const handleDownload = () => {
    try {
      const extensions = {
        html: 'html',
        css: 'css',
        javascript: 'js',
      };

      const extension = extensions[language];
      const fileName = `component.${extension}`;

      const element = document.createElement('a');
      const blob = new Blob([formattedCode], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);

      element.setAttribute('href', url);
      element.setAttribute('download', fileName);
      element.style.display = 'none';

      document.body.appendChild(element);
      element.click();
      document.body.removeChild(element);

      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Failed to download code:', err);
    }
  };

  if (!formattedCode) {
    return (
      <div className="code-viewer__empty">
        <p>No {language.toUpperCase()} code available</p>
      </div>
    );
  }

  return (
    <div className="code-viewer">
      <div className="code-viewer__toolbar">
        <span className="code-viewer__language">{language.toUpperCase()}</span>
        <div className="code-viewer__actions">
          <Button
            onClick={handleCopy}
            variant="ghost"
            size="sm"
            className="code-viewer__button"
          >
            {copied ? (
              <>
                <svg className="code-viewer__icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                Copied!
              </>
            ) : (
              <>
                <svg className="code-viewer__icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
                Copy
              </>
            )}
          </Button>
          <Button
            onClick={handleDownload}
            variant="ghost"
            size="sm"
            className="code-viewer__button"
          >
            <svg className="code-viewer__icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            Download
          </Button>
        </div>
      </div>
      <pre className="code-viewer__pre">
        <code className={`code-viewer__code language-${language}`}>
          {formattedCode}
        </code>
      </pre>
    </div>
  );
}
