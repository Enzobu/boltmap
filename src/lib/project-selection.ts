type ProjectStorage = Pick<Storage, "getItem" | "setItem" | "removeItem">;

function storageKey(userEmail: string): string {
  return `boltmap-last-project:${userEmail}`;
}

export function readLastProjectId(userEmail: string, storage?: ProjectStorage): string {
  try {
    return (storage ?? window.localStorage).getItem(storageKey(userEmail)) ?? "";
  } catch {
    return "";
  }
}

export function saveLastProjectId(userEmail: string, projectId: string, storage?: ProjectStorage): void {
  try {
    const target = storage ?? window.localStorage;
    if (projectId) {
      target.setItem(storageKey(userEmail), projectId);
    } else {
      target.removeItem(storageKey(userEmail));
    }
  } catch {
    // The preference is optional when browser storage is unavailable.
  }
}

export function resolveActiveProjectId(
  projects: readonly { id: string }[],
  currentId: string,
  storedId: string,
): string {
  if (projects.some((project) => project.id === currentId)) {
    return currentId;
  }
  if (projects.some((project) => project.id === storedId)) {
    return storedId;
  }
  return projects[0]?.id ?? "";
}
