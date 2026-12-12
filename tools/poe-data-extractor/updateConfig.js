import fs from 'fs/promises';
import path from 'path';
import { pathToFileURL } from 'url';

export const latestPatchUrl =
  'https://raw.githubusercontent.com/poe-tool-dev/latest-patch-version/main/latest.txt';

const patchPattern = /^\d+(?:\.\d+){2,4}[a-z]?$/i;

export async function updatePatchConfig({
  requestedPatch,
  fetchImpl = fetch,
  configPath = path.resolve('./data/config.json'),
} = {}) {
  let patch = requestedPatch?.trim();
  if (!patch) {
    const response = await fetchImpl(latestPatchUrl);
    if (!response.ok) {
      throw new Error(`Latest patch request failed with HTTP ${response.status}`);
    }
    patch = (await response.text()).trim();
  }
  if (!patchPattern.test(patch)) {
    const source = requestedPatch?.trim() ? 'Requested patch' : 'Latest patch response';
    throw new Error(`${source} is invalid: ${JSON.stringify(patch)}`);
  }

  const config = await fs.readFile(configPath, 'utf8');
  const patchEntry = /"patch"\s*:\s*"[^"]*"/;
  const currentEntry = config.match(patchEntry);
  if (!currentEntry) {
    throw new Error(`No patch entry found in ${configPath}`);
  }

  const [major, minor] = patch.split('.').map(Number);
  const extension = major > 3 || (major === 3 && minor >= 30) ? 'csd' : 'txt';
  const updatedConfig = config
    .replace(patchEntry, `"patch": "${patch}"`)
    .replace(
      /Metadata\/StatDescriptions\/stat_descriptions\.(?:txt|csd)/,
      `Metadata/StatDescriptions/stat_descriptions.${extension}`
    );
  const changed = updatedConfig !== config;
  if (changed) {
    await fs.writeFile(configPath, updatedConfig);
  }

  return { changed, patch };
}

async function main() {
  const result = await updatePatchConfig({ requestedPatch: process.env.POE_DATA_PATCH });
  console.log(
    result.changed
      ? `Extraction config updated for patch: ${result.patch}`
      : `Extraction config unchanged for patch: ${result.patch}`
  );
}

const invokedAsScript =
  process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;
if (invokedAsScript) {
  main().catch((error) => {
    console.error('Failed to update the latest patch:', error);
    process.exitCode = 1;
  });
}
