import { useState } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LayoutPanelTop, Type, Square, Image as ImageIcon, FormInput, CreditCard, LayoutList, Layers } from "lucide-react";
import { useEditorStore } from "@/store/use-editor-store";
import { cn } from "@/lib/utils";

const COMPONENT_TYPES = [
  { type: "Container", icon: LayoutPanelTop, label: "Container" },
  { type: "Card", icon: CreditCard, label: "Card" },
  { type: "Text", icon: Type, label: "Text" },
  { type: "Button", icon: Square, label: "Button" },
  { type: "Image", icon: ImageIcon, label: "Image" },
  { type: "Input", icon: FormInput, label: "Input" },
];

export function SidebarLeft() {
  const { components, selectComponent, selectedId } = useEditorStore();

  const handleDragStart = (e: React.DragEvent, type: string) => {
    e.dataTransfer.setData("application/json", JSON.stringify({
      source: "palette",
      type
    }));
    e.dataTransfer.effectAllowed = "copy";
  };

  // Build tree for layers view
  const rootComponents = components.filter(c => !c.parentId);

  const renderLayerTree = (nodes: typeof components, depth = 0) => {
    return nodes.map(node => {
      const children = components.filter(c => c.parentId === node.id);
      const isSelected = selectedId === node.id;
      
      const Icon = COMPONENT_TYPES.find(t => t.type === node.type)?.icon || Square;

      return (
        <div key={node.id} className="flex flex-col">
          <button
            onClick={() => selectComponent(node.id)}
            className={cn(
              "flex items-center gap-2 px-2 py-1.5 w-full text-left text-sm hover:bg-secondary/50 rounded-sm transition-colors",
              isSelected && "bg-primary/20 text-primary hover:bg-primary/30 font-medium"
            )}
            style={{ paddingLeft: `${(depth * 12) + 8}px` }}
          >
            <Icon className="w-3.5 h-3.5 opacity-70" />
            <span className="truncate">{node.type}</span>
          </button>
          {children.length > 0 && (
            <div className="flex flex-col">
              {renderLayerTree(children, depth + 1)}
            </div>
          )}
        </div>
      );
    });
  };

  return (
    <div className="w-64 border-r border-border bg-card flex flex-col h-full z-10 relative">
      <Tabs defaultValue="components" className="flex-1 flex flex-col">
        <div className="px-4 py-2 border-b border-border">
          <TabsList className="grid w-full grid-cols-2 bg-secondary/50">
            <TabsTrigger value="components" className="text-xs">
              <LayoutList className="w-3.5 h-3.5 mr-2" />
              Add
            </TabsTrigger>
            <TabsTrigger value="layers" className="text-xs">
              <Layers className="w-3.5 h-3.5 mr-2" />
              Layers
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="components" className="flex-1 m-0">
          <ScrollArea className="h-full">
            <div className="p-4 grid grid-cols-2 gap-2">
              {COMPONENT_TYPES.map((item) => (
                <div
                  key={item.type}
                  draggable
                  onDragStart={(e) => handleDragStart(e, item.type)}
                  className="flex flex-col items-center justify-center p-3 gap-2 bg-secondary/30 border border-border/50 rounded-lg cursor-grab hover:bg-secondary hover:border-border transition-all hover:shadow-md hover:shadow-black/20 group"
                >
                  <item.icon className="w-6 h-6 text-muted-foreground group-hover:text-foreground transition-colors" />
                  <span className="text-xs font-medium text-muted-foreground group-hover:text-foreground">{item.label}</span>
                </div>
              ))}
            </div>
          </ScrollArea>
        </TabsContent>

        <TabsContent value="layers" className="flex-1 m-0">
          <ScrollArea className="h-full">
            <div className="p-2">
              {rootComponents.length === 0 ? (
                <div className="p-4 text-center text-xs text-muted-foreground">
                  No layers yet. Drag components to the canvas.
                </div>
              ) : (
                renderLayerTree(rootComponents)
              )}
            </div>
          </ScrollArea>
        </TabsContent>
      </Tabs>
    </div>
  );
}
