import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { type InsertDesign, type InsertComponent } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

export function useDesigns() {
  return useQuery({
    queryKey: [api.designs.list.path],
    queryFn: async () => {
      const res = await fetch(api.designs.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch designs");
      return api.designs.list.responses[200].parse(await res.json());
    },
  });
}

export function useDesign(id: number | null) {
  return useQuery({
    queryKey: [api.designs.get.path, id],
    queryFn: async () => {
      if (!id) return null;
      const url = buildUrl(api.designs.get.path, { id });
      const res = await fetch(url, { credentials: "include" });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch design");
      return api.designs.get.responses[200].parse(await res.json());
    },
    enabled: !!id,
  });
}

export function useCreateDesign() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: InsertDesign) => {
      const res = await fetch(api.designs.create.path, {
        method: api.designs.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to create design");
      return api.designs.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.designs.list.path] });
      toast({ title: "Success", description: "Design created successfully" });
    },
    onError: (error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  });
}

export function useUpdateDesign() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id, ...data }: Partial<InsertDesign> & { id: number }) => {
      const url = buildUrl(api.designs.update.path, { id });
      const res = await fetch(url, {
        method: api.designs.update.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to update design");
      return api.designs.update.responses[200].parse(await res.json());
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [api.designs.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.designs.get.path, variables.id] });
      toast({ title: "Success", description: "Design updated successfully" });
    },
    onError: (error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  });
}

export function useDeleteDesign() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.designs.delete.path, { id });
      const res = await fetch(url, {
        method: api.designs.delete.method,
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to delete design");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.designs.list.path] });
      toast({ title: "Success", description: "Design deleted successfully" });
    },
    onError: (error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  });
}

export function useSaveComponents() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ designId, components }: { designId: number; components: InsertComponent[] }) => {
      const url = buildUrl(api.designs.saveComponents.path, { id: designId });
      const res = await fetch(url, {
        method: api.designs.saveComponents.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ components }),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to save components");
      return api.designs.saveComponents.responses[200].parse(await res.json());
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [api.designs.get.path, variables.designId] });
      toast({ title: "Saved", description: "Design saved successfully" });
    },
    onError: (error) => {
      toast({ title: "Error", description: "Failed to save design: " + error.message, variant: "destructive" });
    }
  });
}
