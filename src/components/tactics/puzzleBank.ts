import { unpackPuzzles, type PackedPuzzles, type Puzzle } from "@/core/tactics/puzzle";

let loading: Promise<readonly Puzzle[]> | null = null;

async function read<T>(path: string): Promise<T> {
  const response = await fetch(path);
  if (!response.ok) throw new Error("Could not load " + path);
  return response.json();
}

export function loadPuzzles() {
  loading ??= Promise.all([read<PackedPuzzles>("/tactics.json"), read<PackedPuzzles["ghost"]>("/beginner-ghosts.json")])
    .then(([base,extra]) => unpackPuzzles({real:base.real, ghost:[...base.ghost,...extra]}))
    .catch(error => {
      loading = null;
      throw error;
    });
  return loading;
}
