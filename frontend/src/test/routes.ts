import type { RouteConfigEntry } from '@react-router/dev/routes';
import type { ComponentType } from 'react';
import type { RouteObject } from 'react-router';
import { RouteErrorBoundary } from '@/app/RouteErrorBoundary';
import routeConfig from '@/routes';

type RouteModule = { default: ComponentType; ErrorBoundary?: ComponentType };

// Every route module, loaded on demand like the real app does. Keys look like "/src/app/...".
const modules = import.meta.glob<RouteModule>(['/src/**/*.tsx', '!/src/**/*.test.tsx']);

function toRouteObject(entry: RouteConfigEntry): RouteObject {
  const load = modules[`/src/${entry.file}`];
  if (!load) throw new Error(`Route module not found: ${entry.file}`);
  const lazy = async () => {
    const module = await load();
    return { Component: module.default, ErrorBoundary: module.ErrorBoundary };
  };
  if (entry.index) return { index: true, lazy };
  return { path: entry.path, lazy, children: entry.children?.map(toRouteObject) };
}

/**
 * The app's real routes (src/routes.ts) as a data router config for tests. The root module's
 * document and providers are left out: tests render their own providers.
 */
export const routes: RouteObject[] = [
  { ErrorBoundary: RouteErrorBoundary, children: routeConfig.map(toRouteObject) },
];
