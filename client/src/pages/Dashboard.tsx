import { useState } from "react";
import { useDesigns, useCreateDesign, useDeleteDesign } from "@/hooks/use-designs";
import { Link, useLocation } from "wouter";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { LayoutTemplate, Plus, MoreVertical, Trash2, Clock, Loader2 } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { formatDistanceToNow } from "date-fns";

export default function Dashboard() {
  const { data: designs, isLoading } = useDesigns();
  const createMutation = useCreateDesign();
  const deleteMutation = useDeleteDesign();
  const [, setLocation] = useLocation();
  
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newDesignName, setNewDesignName] = useState("");
  const [newDesignDesc, setNewDesignDesc] = useState("");

  const handleCreate = async () => {
    if (!newDesignName.trim()) return;
    
    createMutation.mutate({
      name: newDesignName,
      description: newDesignDesc,
      layout: {}
    }, {
      onSuccess: (data) => {
        setIsCreateOpen(false);
        setNewDesignName("");
        setNewDesignDesc("");
        // Navigate to new design
        setLocation(`/design/${data.id}`);
      }
    });
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-primary/20 p-2 rounded-lg text-primary">
              <LayoutTemplate className="w-6 h-6" />
            </div>
            <h1 className="text-xl font-bold tracking-tight">Nexus Builder</h1>
          </div>
          <div className="flex items-center gap-4">
            <div className="w-8 h-8 rounded-full bg-secondary border border-border flex items-center justify-center">
              <span className="text-xs font-medium">U</span>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h2 className="text-3xl font-bold tracking-tight text-foreground">Your Designs</h2>
            <p className="text-muted-foreground mt-1">Create and manage your interface layouts.</p>
          </div>
          
          <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
            <DialogTrigger asChild>
              <Button className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/30 transition-all hover:-translate-y-0.5">
                <Plus className="w-5 h-5 mr-2" />
                New Design
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px] bg-card border-border">
              <DialogHeader>
                <DialogTitle>Create New Design</DialogTitle>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Name</Label>
                  <Input 
                    id="name" 
                    placeholder="e.g. Dashboard Layout" 
                    value={newDesignName}
                    onChange={(e) => setNewDesignName(e.target.value)}
                    className="bg-secondary/50 border-border focus-visible:ring-primary"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">Description (Optional)</Label>
                  <Input 
                    id="description" 
                    placeholder="Brief description of this layout" 
                    value={newDesignDesc}
                    onChange={(e) => setNewDesignDesc(e.target.value)}
                    className="bg-secondary/50 border-border focus-visible:ring-primary"
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="ghost" onClick={() => setIsCreateOpen(false)}>Cancel</Button>
                <Button onClick={handleCreate} disabled={!newDesignName.trim() || createMutation.isPending}>
                  {createMutation.isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                  Create
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map(i => (
              <Card key={i} className="bg-card border-border overflow-hidden h-[240px] animate-pulse">
                <div className="h-32 bg-secondary/50" />
                <CardContent className="p-4 pt-6 space-y-3">
                  <div className="h-5 bg-secondary rounded w-2/3" />
                  <div className="h-4 bg-secondary rounded w-1/2" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : designs?.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center border-2 border-dashed border-border rounded-2xl bg-secondary/10">
            <div className="w-16 h-16 bg-secondary rounded-2xl flex items-center justify-center mb-6 shadow-inner">
              <LayoutTemplate className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-xl font-semibold mb-2">No designs yet</h3>
            <p className="text-muted-foreground max-w-md mb-6">Get started by creating your first layout. You can drag and drop components to build beautiful interfaces.</p>
            <Button onClick={() => setIsCreateOpen(true)} variant="outline" className="border-border">
              Create your first design
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {designs?.map((design) => (
              <Card 
                key={design.id} 
                className="bg-card border-border overflow-hidden group hover:border-primary/50 transition-all duration-300 hover:shadow-xl hover:shadow-primary/5 cursor-pointer flex flex-col"
                onClick={() => setLocation(`/design/${design.id}`)}
              >
                <div className="h-36 bg-secondary/30 border-b border-border relative overflow-hidden flex items-center justify-center">
                  {/* Abstract placeholder graphic for the design */}
                  <div className="absolute inset-0 opacity-10 bg-[linear-gradient(45deg,transparent_25%,hsl(var(--primary))_50%,transparent_75%,transparent_100%)] bg-[length:20px_20px] group-hover:opacity-20 transition-opacity" />
                  <LayoutTemplate className="w-12 h-12 text-muted-foreground/30 group-hover:text-primary/40 transition-colors" />
                </div>
                <CardHeader className="p-4 pb-2">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-semibold text-lg line-clamp-1 group-hover:text-primary transition-colors">{design.name}</h3>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                        <Button variant="ghost" size="icon" className="h-8 w-8 -mt-1 -mr-2 text-muted-foreground hover:text-foreground">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="bg-card border-border">
                        <DropdownMenuItem 
                          className="text-destructive focus:bg-destructive/10 focus:text-destructive cursor-pointer"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (confirm('Are you sure you want to delete this design?')) {
                              deleteMutation.mutate(design.id);
                            }
                          }}
                        >
                          <Trash2 className="w-4 h-4 mr-2" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </CardHeader>
                <CardContent className="p-4 pt-0 flex-1">
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {design.description || "No description provided."}
                  </p>
                </CardContent>
                <CardFooter className="p-4 pt-0 text-xs text-muted-foreground flex items-center">
                  <Clock className="w-3.5 h-3.5 mr-1.5 opacity-70" />
                  Edited {formatDistanceToNow(new Date(design.updatedAt), { addSuffix: true })}
                </CardFooter>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
