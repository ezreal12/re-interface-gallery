import { GalleryCard } from './GalleryCard';
import type { ComponentMetadata } from '../../types/component';

export interface GalleryGridProps {
  components: ComponentMetadata[];
  onSelectComponent: (id: string) => void;
}

export function GalleryGrid({
  components,
  onSelectComponent,
}: GalleryGridProps): JSX.Element {
  if (components.length === 0) {
    return <div />;
  }

  return (
    <div
      className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
      role="list"
      aria-label="Gallery of components"
    >
      {components.map((component) => (
        <div key={component.id} role="listitem">
          <GalleryCard
            component={component}
            onClick={() => onSelectComponent(component.id)}
          />
        </div>
      ))}
    </div>
  );
}
