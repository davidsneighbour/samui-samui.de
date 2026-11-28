import { execFileSync } from 'node:child_process';
import { repository, version } from '../../package.json';

/** The package manifest is the canonical public repository destination. */
export const REPOSITORY_URL = repository.replace(/\.git$/, '');

export interface BuildInfo {
  version: string;
  versionLabel: string;
  releaseTag?: string;
  commitHash?: string;
  commitPublished?: boolean;
}

/** Read local build inputs only; never query GitHub or infer the latest release. */
export function readBuildInfo(
  directory = process.cwd(),
  packageVersion = version,
): BuildInfo {
  const info: BuildInfo = {
    version: packageVersion,
    versionLabel: `v${packageVersion}`,
  };
  const git = (...args: string[]) =>
    execFileSync('git', args, {
      cwd: directory,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
      timeout: 2000,
    }).trim();

  const isPublished = (ref: string): boolean => {
    try {
      const origin = git('remote', 'get-url', 'origin')
        .replace(/^git@github\.com:/, 'https://github.com/')
        .replace(/\.git$/, '');
      return (
        origin === REPOSITORY_URL &&
        git(
          'for-each-ref',
          `--contains=${ref}`,
          '--format=%(refname)',
          'refs/remotes/origin/',
        ).length > 0
      );
    } catch {
      return false;
    }
  };
  const releaseTag = `v${packageVersion}`;
  // Release notes describe the package version even when HEAD has moved on.
  if (isPublished(`refs/tags/${releaseTag}`)) info.releaseTag = releaseTag;

  try {
    const hash = git('rev-parse', '--verify', 'HEAD');
    if (!/^[a-f0-9]{40}$/.test(hash)) return info;
    const dirty = git('status', '--porcelain', '--untracked-files=normal');
    info.versionLabel = `v${packageVersion}-dev`;
    // A dirty tree contains changes that a commit link cannot describe.
    if (dirty) return info;
    info.commitHash = hash;
    // Only link commits known in the public origin's remote-tracking refs.
    // Unpushed local builds must not produce a GitHub 404.
    info.commitPublished = isPublished(hash);
    if (
      info.commitPublished &&
      git('tag', '--points-at', 'HEAD').split('\n').includes(releaseTag)
    ) {
      info.versionLabel = releaseTag;
    }
  } catch {
    // Source archives and environments without Git retain the package version.
  }
  return info;
}

// Resolve once per build, rather than spawning Git for every generated page.
export const buildInfo = readBuildInfo();
