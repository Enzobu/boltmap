import { describe, expect, it } from "vitest";
import { resolveActiveProjectId, readLastProjectId, saveLastProjectId } from "@/lib/project-selection";

function memoryStorage() {
  const values = new Map<string, string>();
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => { values.set(key, value); },
    removeItem: (key: string) => { values.delete(key); },
  };
}

describe("project selection", () => {
  const projects = [{ id: "newest" }, { id: "visited" }];

  it("restores the last visited project rather than the newest", () => {
    const storage = memoryStorage();
    saveLastProjectId("user@example.com", "visited", storage);
    expect(resolveActiveProjectId(projects, "", readLastProjectId("user@example.com", storage))).toBe("visited");
  });

  it("keeps the current valid selection on reload", () => {
    expect(resolveActiveProjectId(projects, "newest", "visited")).toBe("newest");
  });

  it("falls back when the stored project is missing or deleted", () => {
    expect(resolveActiveProjectId(projects, "", "deleted")).toBe("newest");
    expect(resolveActiveProjectId([], "visited", "visited")).toBe("");
  });

  it("isolates preferences by account and clears empty selections", () => {
    const storage = memoryStorage();
    saveLastProjectId("a@example.com", "visited", storage);
    expect(readLastProjectId("b@example.com", storage)).toBe("");
    saveLastProjectId("a@example.com", "", storage);
    expect(readLastProjectId("a@example.com", storage)).toBe("");
  });

  it("handles blocked storage without interrupting selection", () => {
    const blocked = () => { throw new Error("Storage blocked"); };
    const storage = { getItem: blocked, setItem: blocked, removeItem: blocked };
    expect(readLastProjectId("user@example.com", storage)).toBe("");
    expect(() => saveLastProjectId("user@example.com", "visited", storage)).not.toThrow();
  });
});
