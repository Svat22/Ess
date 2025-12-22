import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import type { CreateWeaponRequest, UpdateWeaponProgressRequest } from "@shared/schema";

// Helper for type-safe parsing since fetch returns unknown
function parseData<T>(schema: { parse: (data: unknown) => T }, data: unknown): T {
  return schema.parse(data);
}

// GET /api/workshop
export function useWorkshopState() {
  return useQuery({
    queryKey: [api.workshop.getState.path],
    queryFn: async () => {
      const res = await fetch(api.workshop.getState.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch workshop state");
      const data = await res.json();
      return api.workshop.getState.responses[200].parse(data);
    },
    // Refresh often to keep game state reasonably sync'd if needed, though mostly local driven
    staleTime: 1000, 
  });
}

// POST /api/weapons
export function useCreateWeapon() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: CreateWeaponRequest) => {
      // Validate input before sending (good practice)
      const validatedInput = api.weapons.create.input.parse(data);
      
      const res = await fetch(api.weapons.create.path, {
        method: api.weapons.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validatedInput),
        credentials: "include",
      });

      if (!res.ok) {
        if (res.status === 400) {
          const error = api.weapons.create.responses[400].parse(await res.json());
          throw new Error(error.message);
        }
        throw new Error("Failed to create weapon");
      }
      return api.weapons.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.workshop.getState.path] });
    },
  });
}

// PATCH /api/weapons/:id/progress
export function useUpdateWeaponProgress() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...data }: { id: number } & UpdateWeaponProgressRequest) => {
      const validatedInput = api.weapons.updateProgress.input.parse(data);
      const url = buildUrl(api.weapons.updateProgress.path, { id });
      
      const res = await fetch(url, {
        method: api.weapons.updateProgress.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validatedInput),
        credentials: "include",
      });

      if (!res.ok) {
        if (res.status === 404) throw new Error("Weapon not found");
        throw new Error("Failed to update progress");
      }
      return api.weapons.updateProgress.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.workshop.getState.path] });
    },
  });
}

// DELETE /api/weapons/:id
export function useDeleteWeapon() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.weapons.delete.path, { id });
      const res = await fetch(url, { 
        method: api.weapons.delete.method,
        credentials: "include" 
      });
      
      if (!res.ok) {
        if (res.status === 404) throw new Error("Weapon not found");
        throw new Error("Failed to delete weapon");
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.workshop.getState.path] });
    },
  });
}

export function useSellWeapon() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(`/api/weapons/${id}/sell`, {
        method: "POST",
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to sell weapon");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.workshop.getState.path] });
    },
  });
}

export function useBuyMaterial() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, quantity, cost }: { id: number; quantity: number; cost: number }) => {
      const res = await fetch(`/api/materials/${id}/buy`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quantity, cost }),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to buy material");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.workshop.getState.path] });
    },
  });
}
