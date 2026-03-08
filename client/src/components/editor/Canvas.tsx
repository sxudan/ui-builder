import React, { useRef } from "react";
import { useEditorStore } from "@/store/use-editor-store";
import { RenderNode } from "./RenderNode";

export function Canvas() {
  const { components, addComponent, moveComponent, selectComponent, setDraggedId } = useEditorStore();
  const canvasRef = useRef<HTMLDivElement>(null);
  
  const rootNodes = components.filter(c => !c.parentId);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault(); // allow drop
    e.dataTransfer.dropEffect = "move";
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    setDraggedId(null);
    
    try {
      const dataStr = e.dataTransfer.getData("application/json");
      if (!dataStr) return;
      
      const data = JSON.parse(dataStr);
      
      // Determine the target parent ID
      // Find the closest element with data-is-container="true"
      let targetElement = e.target as HTMLElement;
      let parentId: string | null = null;
      
      while (targetElement && targetElement !== canvasRef.current) {
        if (targetElement.getAttribute("data-is-container") === "true") {
          parentId = targetElement.getAttribute("data-node-id");
          break;
        }
        targetElement = targetElement.parentElement as HTMLElement;
      }

      if (data.source === "palette") {
        // Create new component
        const newComponent = {
          id: crypto.randomUUID(),
          type: data.type,
          props: getDefaultProps(data.type),
          position: { x: 0, y: 0 },
          size: { width: 'auto', height: 'auto' },
          zIndex: 0
        };
        addComponent(newComponent, parentId);
      } else if (data.source === "canvas") {
        // Move existing component
        if (data.id !== parentId) { // Prevent moving into itself
          moveComponent(data.id, parentId);
        }
      }
      
      // Clear highlight classes (handled by React state usually, but fallback cleanup)
      document.querySelectorAll('.drop-zone-active').forEach(el => el.classList.remove('drop-zone-active'));
      
    } catch (err) {
      console.error("Drop error:", err);
    }
  };

  const handleCanvasClick = () => {
    selectComponent(null);
  };

  return (
    <div 
      className="flex-1 bg-zinc-950/50 overflow-auto relative design-canvas-bg"
      onClick={handleCanvasClick}
    >
      <style dangerouslySetSetting={{__html: `
        .design-canvas-bg {
          background-image: radial-gradient(hsl(var(--muted-foreground)/0.15) 1px, transparent 1px);
          background-size: 20px 20px;
        }
      `}} />
      
      <div 
        ref={canvasRef}
        className="min-h-full w-full p-8 flex flex-col"
        onDragOver={handleDragOver}
        onDrop={handleDrop}
      >
        <div className="bg-background border border-border shadow-2xl rounded-lg min-h-[800px] w-full max-w-[1200px] mx-auto overflow-hidden relative">
          {rootNodes.length === 0 ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-muted-foreground pointer-events-none">
              <div className="w-24 h-24 mb-6 rounded-2xl border-2 border-dashed border-muted-foreground/30 flex items-center justify-center">
                <svg className="w-8 h-8 opacity-20" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinelinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
              </div>
              <h2 className="text-xl font-medium text-foreground mb-2">Drag and drop to build</h2>
              <p className="text-sm opacity-60 max-w-sm text-center">Select components from the left palette and drop them here to start building your UI.</p>
            </div>
          ) : (
            <div className="w-full h-full p-4 relative z-0">
              {rootNodes.map(node => (
                <RenderNode key={node.id} node={node} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// Helper to provide sensible defaults based on component type
function getDefaultProps(type: string) {
  switch (type) {
    case 'Text': return { text: 'New Text Block', style: { color: 'inherit', fontSize: '16px' } };
    case 'Button': return { text: 'Click Me', variant: 'default', style: {} };
    case 'Container': return { style: { display: 'flex', flexDirection: 'column', gap: '1rem', padding: '1rem', minHeight: '100px' } };
    case 'Card': return { style: { width: '350px' } };
    case 'Input': return { placeholder: 'Type something...', type: 'text', style: { width: '100%' } };
    case 'Image': return { src: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=2564&auto=format&fit=crop', style: { width: '100%', height: '200px', borderRadius: '8px' } };
    default: return {};
  }
}
