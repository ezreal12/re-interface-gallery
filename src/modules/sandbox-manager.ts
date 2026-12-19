import { generateSandboxId } from '../utils/id-generator';
import { sanitizeHTML, sanitizeCSS } from '../utils/sanitizer';

export interface SandboxContent {
  html: string;
  css: string;
  js?: string;
}

export interface SandboxOptions {
  timeout?: number;
  allowScripts?: boolean;
  allowForms?: boolean;
  allowPointerLock?: boolean;
  allowPopups?: boolean;
}

class SandboxManagerClass {
  private sandboxes: Map<string, HTMLIFrameElement> = new Map();
  private timeouts: Map<string, number> = new Map();

  /**
   * Creates a sandboxed iframe for safe component preview
   * @param id - Unique identifier for the sandbox
   * @param html - HTML content to render
   * @param css - CSS styles to apply
   * @param js - Optional JavaScript code
   * @param options - Optional sandbox configuration
   * @returns Created iframe element
   */
  createSandboxFrame(
    id: string,
    html: string,
    css: string,
    js?: string,
    options?: SandboxOptions
  ): HTMLIFrameElement {
    try {
      this.destroySandboxFrame(id);

      const iframe = document.createElement('iframe');
      iframe.id = id;
      iframe.className = 'component-sandbox';

      const sandboxAttrs = this.buildSandboxAttributes(options);
      iframe.setAttribute('sandbox', sandboxAttrs);

      iframe.style.width = '100%';
      iframe.style.height = '100%';
      iframe.style.border = 'none';

      this.sandboxes.set(id, iframe);

      if (options?.timeout) {
        this.setSandboxTimeout(id, options.timeout);
      }

      this.injectContentToSandbox(id, { html, css, js });

      return iframe;
    } catch (error) {
      console.error('[SandboxManager] Error creating sandbox frame:', error);
      throw new Error('Failed to create sandbox frame');
    }
  }

  /**
   * Injects content into an existing sandbox iframe
   * @param frameId - ID of the sandbox frame
   * @param content - Content to inject
   */
  injectContentToSandbox(frameId: string, content: SandboxContent): void {
    try {
      const iframe = this.sandboxes.get(frameId);

      if (!iframe) {
        throw new Error(`Sandbox frame with ID "${frameId}" not found`);
      }

      const sanitizedHTML = sanitizeHTML(content.html);
      const sanitizedCSS = sanitizeCSS(content.css);

      const fullHTML = this.buildSandboxHTML(
        sanitizedHTML,
        sanitizedCSS,
        content.js
      );

      const iframeDoc = iframe.contentDocument || iframe.contentWindow?.document;

      if (!iframeDoc) {
        throw new Error('Cannot access iframe document');
      }

      iframeDoc.open();
      iframeDoc.write(fullHTML);
      iframeDoc.close();
    } catch (error) {
      console.error('[SandboxManager] Error injecting content:', error);
      throw new Error('Failed to inject content into sandbox');
    }
  }

  /**
   * Destroys a sandbox frame and cleans up resources
   * @param id - ID of the sandbox frame to destroy
   */
  destroySandboxFrame(id: string): void {
    try {
      const iframe = this.sandboxes.get(id);

      if (iframe) {
        if (iframe.parentNode) {
          iframe.parentNode.removeChild(iframe);
        }

        this.sandboxes.delete(id);
      }

      const timeoutId = this.timeouts.get(id);
      if (timeoutId) {
        window.clearTimeout(timeoutId);
        this.timeouts.delete(id);
      }
    } catch (error) {
      console.error('[SandboxManager] Error destroying sandbox frame:', error);
    }
  }

  /**
   * Gets a sandbox frame by ID
   * @param id - Sandbox frame ID
   * @returns Iframe element or null if not found
   */
  getSandboxFrame(id: string): HTMLIFrameElement | null {
    return this.sandboxes.get(id) || null;
  }

  /**
   * Sets a timeout for sandbox destruction
   * @param frameId - Sandbox frame ID
   * @param timeout - Timeout in milliseconds
   */
  setSandboxTimeout(frameId: string, timeout: number): void {
    try {
      const existingTimeout = this.timeouts.get(frameId);
      if (existingTimeout) {
        window.clearTimeout(existingTimeout);
      }

      const timeoutId = window.setTimeout(() => {
        this.destroySandboxFrame(frameId);
        this.timeouts.delete(frameId);
      }, timeout);

      this.timeouts.set(frameId, timeoutId);
    } catch (error) {
      console.error('[SandboxManager] Error setting sandbox timeout:', error);
    }
  }

  /**
   * Resets all sandboxes and clears resources
   */
  reset(): void {
    try {
      this.sandboxes.forEach((_iframe, id) => {
        this.destroySandboxFrame(id);
      });

      this.sandboxes.clear();
      this.timeouts.clear();
    } catch (error) {
      console.error('[SandboxManager] Error resetting sandbox manager:', error);
    }
  }

  /**
   * Gets total number of active sandboxes
   * @returns Number of active sandboxes
   */
  getActiveSandboxCount(): number {
    return this.sandboxes.size;
  }

  /**
   * Gets all active sandbox IDs
   * @returns Array of sandbox IDs
   */
  getActiveSandboxIds(): string[] {
    return Array.from(this.sandboxes.keys());
  }

  /**
   * Updates content in an existing sandbox
   * @param id - Sandbox frame ID
   * @param content - New content to inject
   */
  updateSandboxContent(id: string, content: SandboxContent): void {
    if (!this.sandboxes.has(id)) {
      throw new Error(`Sandbox frame with ID "${id}" not found`);
    }

    this.injectContentToSandbox(id, content);
  }

  /**
   * Creates a new sandbox with auto-generated ID
   * @param html - HTML content
   * @param css - CSS content
   * @param js - Optional JavaScript content
   * @param options - Optional sandbox options
   * @returns Object with sandbox ID and iframe element
   */
  createAutoSandbox(
    html: string,
    css: string,
    js?: string,
    options?: SandboxOptions
  ): { id: string; iframe: HTMLIFrameElement } {
    const id = generateSandboxId();
    const iframe = this.createSandboxFrame(id, html, css, js, options);
    return { id, iframe };
  }

  /**
   * Builds sandbox attribute string based on options
   * @param options - Sandbox options
   * @returns Sandbox attribute string
   */
  private buildSandboxAttributes(options?: SandboxOptions): string {
    const attrs = ['allow-same-origin'];

    if (options?.allowScripts) {
      attrs.push('allow-scripts');
    }

    if (options?.allowForms) {
      attrs.push('allow-forms');
    }

    if (options?.allowPointerLock) {
      attrs.push('allow-pointer-lock');
    }

    if (options?.allowPopups) {
      attrs.push('allow-popups');
    }

    return attrs.join(' ');
  }

  /**
   * Builds complete HTML document for sandbox
   * @param html - HTML content
   * @param css - CSS content
   * @param js - Optional JavaScript content
   * @returns Complete HTML document string
   */
  private buildSandboxHTML(html: string, css: string, js?: string): string {
    const styleTag = css ? `<style>${css}</style>` : '';
    const scriptTag = js ? `<script>${js}</script>` : '';

    return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Component Preview</title>
  ${styleTag}
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
      padding: 1rem;
      overflow-x: hidden;
    }
  </style>
</head>
<body>
  ${html}
  ${scriptTag}
</body>
</html>
    `.trim();
  }

  /**
   * Checks if a sandbox exists
   * @param id - Sandbox frame ID
   * @returns True if sandbox exists
   */
  hasSandbox(id: string): boolean {
    return this.sandboxes.has(id);
  }

  /**
   * Sends a message to sandbox iframe
   * @param id - Sandbox frame ID
   * @param message - Message to send
   */
  postMessageToSandbox(id: string, message: any): void {
    try {
      const iframe = this.sandboxes.get(id);

      if (!iframe || !iframe.contentWindow) {
        throw new Error(`Sandbox frame with ID "${id}" not found or not accessible`);
      }

      iframe.contentWindow.postMessage(message, '*');
    } catch (error) {
      console.error('[SandboxManager] Error posting message to sandbox:', error);
    }
  }

  /**
   * Adds an event listener to sandbox iframe
   * @param id - Sandbox frame ID
   * @param eventType - Event type
   * @param handler - Event handler function
   */
  addSandboxEventListener(
    id: string,
    eventType: string,
    handler: EventListener
  ): void {
    try {
      const iframe = this.sandboxes.get(id);

      if (!iframe) {
        throw new Error(`Sandbox frame with ID "${id}" not found`);
      }

      iframe.addEventListener(eventType, handler);
    } catch (error) {
      console.error('[SandboxManager] Error adding event listener:', error);
    }
  }

  /**
   * Removes an event listener from sandbox iframe
   * @param id - Sandbox frame ID
   * @param eventType - Event type
   * @param handler - Event handler function
   */
  removeSandboxEventListener(
    id: string,
    eventType: string,
    handler: EventListener
  ): void {
    try {
      const iframe = this.sandboxes.get(id);

      if (!iframe) {
        throw new Error(`Sandbox frame with ID "${id}" not found`);
      }

      iframe.removeEventListener(eventType, handler);
    } catch (error) {
      console.error('[SandboxManager] Error removing event listener:', error);
    }
  }
}

export const SandboxManager = new SandboxManagerClass();
