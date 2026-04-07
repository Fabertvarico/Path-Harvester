import type { DefineAPI, SDK } from "caido:plugin";
import { type Request, type Response } from "caido:utils";

let pathSegments = new Set<string>();

const saveSegments = async (sdk: SDK) => {
  await sdk.storage.set("pathSegments", JSON.stringify(Array.from(pathSegments)));
};

const loadSegments = async (sdk: SDK) => {
  const data = await sdk.storage.get("pathSegments") as string | undefined;
  if (data) {
    try {
      const parsed = JSON.parse(data);
      if (Array.isArray(parsed)) {
        pathSegments = new Set(parsed);
      }
    } catch (e) {
      sdk.console.error("Failed to parse stored path segments");
    }
  }
};

const extractSegments = (urlStr: string): string[] => {
  try {
    const url = new URL(urlStr);
    const path = url.pathname;
    // Split by / and filter out empty strings
    return path.split("/").filter(s => s.length > 0);
  } catch (e) {
    return [];
  }
};

const onInterceptResponse = (sdk: SDK, request: Request, response: Response) => {
  const url = request.getUrl();
  const segments = extractSegments(url);
  
  let added = false;
  for (const segment of segments) {
    if (!pathSegments.has(segment)) {
      pathSegments.add(segment);
      added = true;
    }
  }

  if (added) {
    saveSegments(sdk);
  }
};

const getPaths = (sdk: SDK) => {
  return Array.from(pathSegments).sort();
};

const clearPaths = async (sdk: SDK) => {
  pathSegments.clear();
  await saveSegments(sdk);
  return true;
};

export type API = DefineAPI<{
  getPaths: typeof getPaths;
  clearPaths: typeof clearPaths;
}>;

export function init(sdk: SDK<API>) {
  loadSegments(sdk);

  sdk.api.register("getPaths", getPaths);
  sdk.api.register("clearPaths", clearPaths);

  // Passive interception for every response passing through Caido
  sdk.events.onInterceptResponse(onInterceptResponse);
}
