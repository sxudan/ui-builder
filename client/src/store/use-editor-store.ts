import { create } from 'zustand';
import { type InsertComponent } from '@shared/schema';

export type EditorComponent = Omit<InsertComponent, 'designId'> & {
  id: string;
};

interface EditorState {
  designId: number | null;
  components: EditorComponent[];
  selectedId: string | null;
  draggedId: string | null;
  
  // Actions
  setDesignId: (id: number | null) => void;
  setComponents: (components: EditorComponent[]) => void;
  selectComponent: (id: string | null) => void;
  addComponent: (component: EditorComponent, parentId?: string | null) => void;
  updateComponent: (id: string, updates: Partial<EditorComponent>) => void;
  removeComponent: (id: string) => void;
  moveComponent: (id: string, newParentId: string | null) => void;
  setDraggedId: (id: string | null) => void;
}

// Helper to remove a component and all its descendants recursively
const removeNodeAndChildren = (components: EditorComponent[], idToRemove: string): EditorComponent[] => {
  const childrenIds = components.filter(c => c.parentId === idToRemove).map(c => c.id);
  let updatedList = components.filter(c => c.id !== idToRemove);
  
  childrenIds.forEach(childId => {
    updatedList = removeNodeAndChildren(updatedList, childId);
  });
  
  return updatedList;
};

export const useEditorStore = create<EditorState>((set) => ({
  designId: null,
  components: [],
  selectedId: null,
  draggedId: null,

  setDesignId: (id) => set({ designId: id }),
  
  setComponents: (components) => set({ components }),
  
  selectComponent: (id) => set({ selectedId: id }),
  
  addComponent: (component, parentId = null) => set((state) => ({
    components: [...state.components, { ...component, parentId }],
    selectedId: component.id
  })),
  
  updateComponent: (id, updates) => set((state) => ({
    components: state.components.map(c => c.id === id ? { ...c, ...updates } : c)
  })),
  
  removeComponent: (id) => set((state) => ({
    components: removeNodeAndChildren(state.components, id),
    selectedId: state.selectedId === id ? null : state.selectedId
  })),
  
  moveComponent: (id, newParentId) => set((state) => {
    // Prevent dragging a node into itself or its descendants
    let isInvalidMove = false;
    let currentParentToCheck = newParentId;
    
    while (currentParentToCheck) {
      if (currentParentToCheck === id) {
        isInvalidMove = true;
        break;
      }
      const parentNode = state.components.find(c => c.id === currentParentToCheck);
      currentParentToCheck = parentNode?.parentId || null;
    }

    if (isInvalidMove) return state;

    return {
      components: state.components.map(c => 
        c.id === id ? { ...c, parentId: newParentId } : c
      )
    };
  }),

  setDraggedId: (id) => set({ draggedId: id }),
}));
