import { Button } from "@/components/ui/button";
import { useSaveComponents, useDesign } from "@/hooks/use-designs";
import { useEditorStore } from "@/store/use-editor-store";
import { Save, Play, Download, ChevronLeft, Loader2 } from "lucide-react";
import { Link } from "wouter";

export function EditorTopNav() {
  const { designId, components } = useEditorStore();
  const { data: design, isLoading } = useDesign(designId);
  const saveMutation = useSaveComponents();

  const handleSave = () => {
    if (!designId) return;
    
    // Transform editor components back to insert schema format
    const componentsToSave = components.map(c => ({
      ...c,
      designId
    }));
    
    saveMutation.mutate({ designId, components: componentsToSave });
  };

  return (
    <header className="h-14 border-b border-border bg-card flex items-center justify-between px-4 z-10 relative">
      <div className="flex items-center gap-4">
        <Link href="/" className="text-muted-foreground hover:text-foreground transition-colors flex items-center justify-center p-2 -ml-2 rounded-md hover:bg-secondary">
          <ChevronLeft className="w-5 h-5" />
        </Link>
        <div className="h-6 w-px bg-border"></div>
        <div className="flex flex-col">
          {isLoading ? (
            <span className="h-5 w-32 bg-muted rounded animate-pulse"></span>
          ) : (
            <span className="font-semibold text-sm">{design?.name || "Untitled Design"}</span>
          )}
          <span className="text-[10px] text-muted-foreground uppercase tracking-wider">Draft</span>
        </div>
      </div>
      
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="sm" className="text-muted-foreground">
          <Play className="w-4 h-4 mr-2" />
          Preview
        </Button>
        <Button variant="ghost" size="sm" className="text-muted-foreground">
          <Download className="w-4 h-4 mr-2" />
          Export
        </Button>
        <Button 
          size="sm" 
          onClick={handleSave} 
          disabled={!designId || saveMutation.isPending}
          className="bg-primary hover:bg-primary/90 text-primary-foreground font-medium shadow-sm"
        >
          {saveMutation.isPending ? (
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          ) : (
            <Save className="w-4 h-4 mr-2" />
          )}
          Save Changes
        </Button>
      </div>
    </header>
  );
}
