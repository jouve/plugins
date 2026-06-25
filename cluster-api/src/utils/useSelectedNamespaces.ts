import { useMemo } from 'react';
import { useLocation } from 'react-router';

/**
 * Reads the active namespace filter from Headlamp's `?namespace=` URL query param.
 *
 * Headlamp's native namespace filter (the one used by ResourceListView and the rest
 * of the app) joins multiple namespaces with `+` in the URL; `URLSearchParams` decodes
 * those to spaces, so we split on either. An empty result means "all namespaces".
 *
 * @returns The list of currently selected namespace names (empty = no filter).
 */
export function useSelectedNamespaces(): string[] {
  const { search } = useLocation();
  return useMemo(() => {
    const raw = new URLSearchParams(search).get('namespace') ?? '';
    return raw.split(/[\s+]+/).filter(Boolean);
  }, [search]);
}

/**
 * Returns true if a resource in the given namespace passes the current namespace filter.
 *
 * @param selected - Selected namespaces (from {@link useSelectedNamespaces}); empty = all.
 * @param namespace - The resource's namespace.
 */
export function matchesNamespaceFilter(selected: string[], namespace: string | undefined): boolean {
  return selected.length === 0 || (!!namespace && selected.includes(namespace));
}
