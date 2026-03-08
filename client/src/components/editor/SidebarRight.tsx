import { useEditorStore } from "@/store/use-editor-store";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { Trash2, Settings2, Code, Palette } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export function SidebarRight() {
  const { components, selectedId, updateComponent, removeComponent } = useEditorStore();
  const selected = components.find(c => c.id === selectedId);

  if (!selected) {
    return (
      <div className="w-72 border-l border-border bg-card flex flex-col h-full items-center justify-center text-muted-foreground p-6 text-center z-10 relative">
        <Settings2 className="w-12 h-12 mb-4 opacity-20" />
        <p className="text-sm font-medium">No component selected</p>
        <p className="text-xs mt-1 opacity-70">Click on a component in the canvas to edit its properties.</p>
      </div>
    );
  }

  const handlePropChange = (key: string, value: any) => {
    updateComponent(selected.id, {
      props: { ...(selected.props || {}), [key]: value }
    });
  };

  const handleStyleChange = (key: string, value: any) => {
    const currentStyle = (selected.props?.style as Record<string, string>) || {};
    updateComponent(selected.id, {
      props: { 
        ...selected.props, 
        style: { ...currentStyle, [key]: value }
      }
    });
  };

  const styleProps = (selected.props?.style as Record<string, string>) || {};

  return (
    <div className="w-72 border-l border-border bg-card flex flex-col h-full z-10 relative shadow-[-10px_0_20px_-10px_rgba(0,0,0,0.5)]">
      <div className="px-4 py-3 border-b border-border flex items-center justify-between bg-secondary/20">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
          <h3 className="font-semibold text-sm">{selected.type}</h3>
        </div>
        <Button 
          variant="ghost" 
          size="icon" 
          className="h-7 w-7 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
          onClick={() => removeComponent(selected.id)}
        >
          <Trash2 className="w-4 h-4" />
        </Button>
      </div>

      <Tabs defaultValue="props" className="flex-1 flex flex-col">
        <div className="px-4 py-2 border-b border-border">
          <TabsList className="grid w-full grid-cols-2 bg-secondary/50">
            <TabsTrigger value="props" className="text-xs"><Code className="w-3.5 h-3.5 mr-2" />Props</TabsTrigger>
            <TabsTrigger value="style" className="text-xs"><Palette className="w-3.5 h-3.5 mr-2" />Style</TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="props" className="flex-1 m-0">
          <ScrollArea className="h-full">
            <div className="p-4 space-y-4">
              
              {/* Common Text Prop */}
              {['Text', 'Button'].includes(selected.type) && (
                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground uppercase tracking-wider">Content</Label>
                  <Input 
                    value={selected.props?.text || ''} 
                    onChange={(e) => handlePropChange('text', e.target.value)}
                    className="bg-secondary/50 border-border"
                  />
                </div>
              )}

              {/* Input Specific Props */}
              {selected.type === 'Input' && (
                <>
                  <div className="space-y-2">
                    <Label className="text-xs text-muted-foreground uppercase tracking-wider">Placeholder</Label>
                    <Input 
                      value={selected.props?.placeholder || ''} 
                      onChange={(e) => handlePropChange('placeholder', e.target.value)}
                      className="bg-secondary/50 border-border"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs text-muted-foreground uppercase tracking-wider">Type</Label>
                    <Select 
                      value={selected.props?.type || 'text'} 
                      onValueChange={(val) => handlePropChange('type', val)}
                    >
                      <SelectTrigger className="bg-secondary/50 border-border">
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="text">Text</SelectItem>
                        <SelectItem value="password">Password</SelectItem>
                        <SelectItem value="email">Email</SelectItem>
                        <SelectItem value="number">Number</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </>
              )}

              {/* Image Specific Props */}
              {selected.type === 'Image' && (
                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground uppercase tracking-wider">Image URL</Label>
                  <Input 
                    value={selected.props?.src || ''} 
                    onChange={(e) => handlePropChange('src', e.target.value)}
                    placeholder="https://..."
                    className="bg-secondary/50 border-border"
                  />
                </div>
              )}
              
              {/* Button Variant (if using standard variants conceptually) */}
              {selected.type === 'Button' && (
                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground uppercase tracking-wider">Variant</Label>
                  <Select 
                    value={selected.props?.variant || 'default'} 
                    onValueChange={(val) => handlePropChange('variant', val)}
                  >
                    <SelectTrigger className="bg-secondary/50 border-border">
                      <SelectValue placeholder="Select variant" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="default">Default</SelectItem>
                      <SelectItem value="destructive">Destructive</SelectItem>
                      <SelectItem value="outline">Outline</SelectItem>
                      <SelectItem value="secondary">Secondary</SelectItem>
                      <SelectItem value="ghost">Ghost</SelectItem>
                      <SelectItem value="link">Link</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}

            </div>
          </ScrollArea>
        </TabsContent>

        <TabsContent value="style" className="flex-1 m-0">
          <ScrollArea className="h-full">
            <div className="p-4 space-y-6">
              
              {/* Layout & Sizing */}
              <div className="space-y-3">
                <h4 className="text-xs font-semibold text-foreground flex items-center"><div className="w-1 h-3 bg-primary mr-2 rounded-sm"/> Layout</h4>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label className="text-[10px] text-muted-foreground">Width</Label>
                    <Input 
                      value={styleProps.width || ''} 
                      onChange={(e) => handleStyleChange('width', e.target.value)}
                      placeholder="auto, 100%, 200px"
                      className="h-8 text-xs bg-secondary/50"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-[10px] text-muted-foreground">Height</Label>
                    <Input 
                      value={styleProps.height || ''} 
                      onChange={(e) => handleStyleChange('height', e.target.value)}
                      placeholder="auto, 100%, 200px"
                      className="h-8 text-xs bg-secondary/50"
                    />
                  </div>
                </div>
                
                {['Container', 'Card'].includes(selected.type) && (
                  <>
                    <div className="space-y-1.5">
                      <Label className="text-[10px] text-muted-foreground">Display</Label>
                      <Select 
                        value={styleProps.display || 'block'} 
                        onValueChange={(val) => handleStyleChange('display', val)}
                      >
                        <SelectTrigger className="h-8 text-xs bg-secondary/50">
                          <SelectValue placeholder="Display" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="block">Block</SelectItem>
                          <SelectItem value="flex">Flex</SelectItem>
                          <SelectItem value="grid">Grid</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    {styleProps.display === 'flex' && (
                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1.5">
                          <Label className="text-[10px] text-muted-foreground">Direction</Label>
                          <Select 
                            value={styleProps.flexDirection || 'row'} 
                            onValueChange={(val) => handleStyleChange('flexDirection', val)}
                          >
                            <SelectTrigger className="h-8 text-xs bg-secondary/50">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="row">Row</SelectItem>
                              <SelectItem value="column">Col</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-1.5">
                          <Label className="text-[10px] text-muted-foreground">Gap</Label>
                          <Input 
                            value={styleProps.gap || ''} 
                            onChange={(e) => handleStyleChange('gap', e.target.value)}
                            placeholder="1rem, 16px"
                            className="h-8 text-xs bg-secondary/50"
                          />
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>

              <Separator className="bg-border/50" />

              {/* Spacing */}
              <div className="space-y-3">
                <h4 className="text-xs font-semibold text-foreground flex items-center"><div className="w-1 h-3 bg-primary mr-2 rounded-sm"/> Spacing</h4>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label className="text-[10px] text-muted-foreground">Padding</Label>
                    <Input 
                      value={styleProps.padding || ''} 
                      onChange={(e) => handleStyleChange('padding', e.target.value)}
                      placeholder="1rem, 16px"
                      className="h-8 text-xs bg-secondary/50"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-[10px] text-muted-foreground">Margin</Label>
                    <Input 
                      value={styleProps.margin || ''} 
                      onChange={(e) => handleStyleChange('margin', e.target.value)}
                      placeholder="1rem, 16px"
                      className="h-8 text-xs bg-secondary/50"
                    />
                  </div>
                </div>
              </div>

              <Separator className="bg-border/50" />

              {/* Appearance */}
              <div className="space-y-3">
                <h4 className="text-xs font-semibold text-foreground flex items-center"><div className="w-1 h-3 bg-primary mr-2 rounded-sm"/> Appearance</h4>
                <div className="space-y-1.5">
                  <Label className="text-[10px] text-muted-foreground">Background Color</Label>
                  <div className="flex gap-2">
                    <Input 
                      type="color"
                      value={styleProps.backgroundColor || '#000000'} 
                      onChange={(e) => handleStyleChange('backgroundColor', e.target.value)}
                      className="h-8 w-12 p-1 bg-secondary/50 cursor-pointer"
                    />
                    <Input 
                      value={styleProps.backgroundColor || ''} 
                      onChange={(e) => handleStyleChange('backgroundColor', e.target.value)}
                      placeholder="inherit"
                      className="h-8 text-xs bg-secondary/50 flex-1 font-mono"
                    />
                  </div>
                </div>
                
                {['Text', 'Button'].includes(selected.type) && (
                  <div className="space-y-1.5">
                    <Label className="text-[10px] text-muted-foreground">Text Color</Label>
                    <div className="flex gap-2">
                      <Input 
                        type="color"
                        value={styleProps.color || '#ffffff'} 
                        onChange={(e) => handleStyleChange('color', e.target.value)}
                        className="h-8 w-12 p-1 bg-secondary/50 cursor-pointer"
                      />
                      <Input 
                        value={styleProps.color || ''} 
                        onChange={(e) => handleStyleChange('color', e.target.value)}
                        placeholder="inherit"
                        className="h-8 text-xs bg-secondary/50 flex-1 font-mono"
                      />
                    </div>
                  </div>
                )}
                
                <div className="space-y-1.5">
                  <Label className="text-[10px] text-muted-foreground">Border Radius</Label>
                  <Input 
                    value={styleProps.borderRadius || ''} 
                    onChange={(e) => handleStyleChange('borderRadius', e.target.value)}
                    placeholder="0px, 0.5rem, 50%"
                    className="h-8 text-xs bg-secondary/50"
                  />
                </div>
              </div>

            </div>
          </ScrollArea>
        </TabsContent>
      </Tabs>
    </div>
  );
}
