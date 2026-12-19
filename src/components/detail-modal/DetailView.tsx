import { useState } from 'react';
import { Tabs, type Tab } from '@/components/ui/Tabs';
import { ComponentPreview } from './ComponentPreview';
import { CodeViewer } from './CodeViewer';
import { MetadataPanel } from './MetadataPanel';
import type { ComponentMetadata } from '@/types/component';
import './detail-modal.css';

interface DetailViewProps {
  component: ComponentMetadata;
}

type TabValue = 'preview' | 'html' | 'css' | 'javascript';

export function DetailView({ component }: DetailViewProps): JSX.Element {
  const [activeTab, setActiveTab] = useState<TabValue>('preview');

  const tabs: Tab[] = [
    { label: 'Preview', value: 'preview' },
    { label: 'HTML', value: 'html' },
    { label: 'CSS', value: 'css' },
    { label: 'JavaScript', value: 'javascript' },
  ];

  const handleTabChange = (value: string) => {
    setActiveTab(value as TabValue);
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'preview':
        return <ComponentPreview component={component} />;
      case 'html':
        return <CodeViewer code={component.html} language="html" />;
      case 'css':
        return <CodeViewer code={component.css} language="css" />;
      case 'javascript':
        return <CodeViewer code={component.javascript || ''} language="javascript" />;
      default:
        return null;
    }
  };

  return (
    <div className="detail-view">
      <Tabs tabs={tabs} activeTab={activeTab} onTabChange={handleTabChange}>
        <div className="detail-view__layout">
          <div className="detail-view__content">
            {renderContent()}
          </div>
          <div className="detail-view__sidebar">
            <MetadataPanel component={component} />
          </div>
        </div>
      </Tabs>
    </div>
  );
}
