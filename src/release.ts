export interface Release {
  version: string;
  revision: string;
}

export function parseRelease(value: unknown): Release {
  if (!value || typeof value !== 'object' || !('version' in value) || typeof value.version !== 'string' ||
      !('revision' in value) || typeof value.revision !== 'string' || !value.revision) {
    throw new Error('Invalid version response');
  }
  return {version:value.version,revision:value.revision};
}

export function isNewRelease(current: Release, published: Release) {
  return published.version !== current.version || published.revision !== current.revision;
}
