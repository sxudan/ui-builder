import React from 'react';
import { useEditorStore, type EditorComponent } from "@/store/use-editor-store";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";

interface RenderNodeProps {
  node: EditorComponent;
}

export function RenderNode({ node }: RenderNodeProps) {
  const { components, selectedId, selectComponent, setDraggedId, draggedId } = useEditorStore();
  const [isDragOver, setIsDragOver] = React.useState(false);
  
  const children = components.filter(c => c.parentId === node.id);
  const isSelected = selectedId === node.id;
  
  // Combine custom styles with base styles needed for editing
  const style = {
    ...(node.props?.style as React.CSSProperties || {}),
  };

  const handleDragStart = (e: React.DragEvent) => {
    e.stopPropagation();
    setDraggedId(node.id);
    e.dataTransfer.setData("application/json", JSON.stringify({
      source: "canvas",
      id: node.id
    }));
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    // Prevent dragging into itself or non-containers
    if (draggedId === node.id) return;
    if (!['Container', 'Card'].includes(node.type)) return;
    
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
    
    // Drop logic is handled in the Canvas component globally, but we capture the parent ID here
    // by dispatching a custom event or letting it bubble. Let's let it bubble but attach target id.
    // Actually, setting a data attribute on the event is tricky.
    // We will just let Canvas handle it by looking at e.target, but Canvas needs the node ID.
    // Better: We handle drop here if it's a container.
  };

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    selectComponent(node.id);
  };

  // Base classes for edit mode interaction
  const wrapperClasses = cn(
    "relative transition-all duration-200 cursor-pointer",
    isSelected && "component-selected shadow-lg z-50",
    isDragOver && "drop-zone-active",
    !['Container', 'Card'].includes(node.type) && "hover:ring-1 hover:ring-primary/50"
  );

  // Render different component types
  const renderContent = () => {
    switch (node.type) {
      case 'Container':
        return (
          <div 
            className={cn("min-h-[50px] min-w-[50px] border border-dashed border-border/50", style.display === 'flex' ? '' : 'p-4')}
            style={style}
          >
            {children.length === 0 && <div className="text-muted-foreground/30 text-xs flex items-center justify-center h-full w-full select-none absolute inset-0 pointer-events-none">Empty Container</div>}
            {children.map(child => <RenderNode key={child.id} node={child} />)}
          </div>
        );
        
      case 'Card':
        return (
          <Card style={style} className={cn("min-h-[100px]", isSelected ? "border-primary" : "")}>
            <CardContent className="p-6 h-full w-full">
              {children.length === 0 && <div className="text-muted-foreground/30 text-xs flex items-center justify-center h-full w-full select-none">Empty Card</div>}
              {children.map(child => <RenderNode key={child.id} node={child} />)}
            </CardContent>
          </Card>
        );

      case 'Text':
        return (
          <div style={style} className="empty:min-w-[50px] empty:min-h-[20px]">
            {node.props?.text || "Text Block"}
          </div>
        );

      case 'Button':
        return (
          <Button 
            variant={(node.props?.variant as any) || "default"} 
            style={style}
            className="pointer-events-none" // prevent click in editor
          >
            {node.props?.text || "Button"}
          </Button>
        );

      case 'Input':
        return (
          <Input 
            type={node.props?.type || "text"}
            placeholder={node.props?.placeholder || "Enter text..."}
            style={style}
            className="pointer-events-none bg-background" 
          />
        );

      case 'Image':
        return (
          <div style={style} className="overflow-hidden bg-secondary/20 flex items-center justify-center border border-border min-h-[100px] min-w-[100px]">
            {node.props?.src ? (
              <img src={node.props.src} alt="User added" className="w-full h-full object-cover pointer-events-none" />
            ) : (
              <span className="text-muted-foreground text-xs opacity-50 select-none">No Image Source</span>
            )}
          </div>
        );

      default:
        return <div className="p-2 border border-red-500 text-red-500 text-xs">Unknown Component: {node.type}</div>;
    }
  };

  return (
    <div
      draggable
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      // Drop is handled globally in Canvas to catch parentId via closest attribute
      onClick={handleClick}
      className={wrapperClasses}
      data-node-id={node.id}
      data-is-container={['Container', 'Card'].includes(node.type)}
    >
      {isSelected && (
        <div className="absolute -top-6 left-0 bg-primary text-primary-foreground text-[10px] px-2 py-0.5 rounded-t-sm font-medium z-50 shadow-sm pointer-events-none">
          {node.type}
        </div>
      )}
      {renderContent()}
    </div>
  );
}
