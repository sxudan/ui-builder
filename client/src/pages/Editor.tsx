import { useEffect } from "react";
import { useParams } from "wouter";
import { useDesign } from "@/hooks/use-designs";
import { useEditorStore } from "@/store/use-editor-store";
import { EditorTopNav } from "@/components/editor/EditorTopNav";
import { SidebarLeft } from "@/components/editor/SidebarLeft";
import { SidebarRight } from "@/components/editor/SidebarRight";
import { Canvas } from "@/components/editor/Canvas";
import { Loader2 } from "lucide-react";

export default function Editor() {
  const params = useParams();
  const id = params.id ? parseInt(params.id) : null;
  
  const { data: design, isLoading, error } = useDesign(id);
  const { setDesignId, setComponents } = useEditorStore();

  useEffect(() => {
    if (id) {
      setDesignId(id);
    }
  }, [id, setDesignId]);

  useEffect(() => {
    if (design?.components) {
      // Map API components to Editor components (ensure ID is string)
      const mapped = design.components.map(c => ({
        ...c,
        id: c.id.toString(), // ensure string for UI state
      }));
      setComponents(mapped);
    }
  }, [design, setComponents]);

  if (isLoading) {
    return (
      <div className="h-screen w-screen bg-background flex flex-col items-center justify-center text-primary">
        <Loader2 className="w-10 h-10 animate-spin mb-4" />
        <p className="text-muted-foreground font-medium animate-pulse">Loading workspace...</p>
      </div>
    );
  }

  if (error || (id && !design && !isLoading)) {
    return (
      <div className="h-screen w-screen bg-background flex items-center justify-center">
        <div className="bg-card p-8 rounded-xl border border-border max-w-md text-center">
          <div className="w-16 h-16 bg-destructive/10 text-destructive rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinelinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h2 className="text-xl font-bold mb-2">Failed to load design</h2>
          <p className="text-muted-foreground text-sm mb-6">The design you're looking for doesn't exist or you don't have permission to access it.</p>
          <a href="/" className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none ring-offset-background bg-primary text-primary-foreground hover:bg-primary/90 h-10 py-2 px-4">
            Return to Dashboard
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen w-screen flex flex-col overflow-hidden bg-background text-foreground selection:bg-primary/30 selection:text-primary">
      <EditorTopNav />
      <div className="flex-1 flex overflow-hidden">
        <SidebarLeft />
        <Canvas />
        <SidebarRight />
      </div>
    </div>
  );
}
