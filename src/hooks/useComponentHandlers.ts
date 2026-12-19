import { useCallback } from 'react';
import { useGalleryStore } from './useGalleryStore';
import { generateUUID } from '../utils/id-generator';
import type { ComponentMetadata } from '../types/component';

export interface ComponentHandlers {
  addComponent: (
    componentData: Omit<ComponentMetadata, 'id' | 'createdAt' | 'updatedAt'>
  ) => ComponentMetadata;
  removeComponent: (id: string) => void;
  updateComponent: (id: string, updates: Partial<ComponentMetadata>) => void;
  addMultipleComponents: (components: Omit<ComponentMetadata, 'id' | 'createdAt' | 'updatedAt'>[]) => ComponentMetadata[];
}

export function useComponentHandlers(): ComponentHandlers {
  const { addComponent: storeAddComponent, removeComponent, updateComponent, addComponents } = useGalleryStore();

  const addComponent = useCallback(
    (componentData: Omit<ComponentMetadata, 'id' | 'createdAt' | 'updatedAt'>): ComponentMetadata => {
      const id = generateUUID();
      const now = new Date().toISOString();

      const newComponent: ComponentMetadata = {
        ...componentData,
        id,
        createdAt: now,
        updatedAt: now,
      };

      storeAddComponent(newComponent);
      console.log(`[ComponentHandlers] Added component: "${newComponent.name}" (${newComponent.id})`);

      return newComponent;
    },
    [storeAddComponent]
  );

  const handleRemoveComponent = useCallback(
    (id: string) => {
      removeComponent(id);
      console.log(`[ComponentHandlers] Removed component: ${id}`);
    },
    [removeComponent]
  );

  const handleUpdateComponent = useCallback(
    (id: string, updates: Partial<ComponentMetadata>) => {
      updateComponent(id, updates);
      console.log(`[ComponentHandlers] Updated component: ${id}`);
    },
    [updateComponent]
  );

  const addMultipleComponents = useCallback(
    (components: Omit<ComponentMetadata, 'id' | 'createdAt' | 'updatedAt'>[]): ComponentMetadata[] => {
      const now = new Date().toISOString();

      const newComponents: ComponentMetadata[] = components.map((componentData) => ({
        ...componentData,
        id: generateUUID(),
        createdAt: now,
        updatedAt: now,
      }));

      addComponents(newComponents);
      console.log(`[ComponentHandlers] Added ${newComponents.length} components`);

      return newComponents;
    },
    [addComponents]
  );

  return {
    addComponent,
    removeComponent: handleRemoveComponent,
    updateComponent: handleUpdateComponent,
    addMultipleComponents,
  };
}
