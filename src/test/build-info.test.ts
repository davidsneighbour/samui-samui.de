import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { REPOSITORY_URL, readBuildInfo } from '@utils/build-info';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

describe('build provenance', () => {
  let directory: string;
  const git = (...args: string[]) =>
    execFileSync(
      'git',
      [
        '-c',
        'user.name=Build test',
        '-c',
        'user.email=build@example.test',
        ...args,
      ],
      {
        cwd: directory,
        encoding: 'utf8',
        env: {
          ...process.env,
          GIT_CONFIG_GLOBAL: '/dev/null',
          GIT_CONFIG_NOSYSTEM: '1',
        },
        stdio: ['ignore', 'pipe', 'pipe'],
        timeout: 5000,
      },
    ).trim();
  const commit = () => {
    git('add', '.');
    git('commit', '-m', 'test fixture');
    return git('rev-parse', 'HEAD');
  };

  beforeEach(() => {
    directory = mkdtempSync(join(tmpdir(), 'samui-build-info-'));
  });
  afterEach(() => rmSync(directory, { force: true, recursive: true }));

  it('retains only the package version without Git metadata', () => {
    expect(readBuildInfo(directory, '2.4.1')).toEqual({
      version: '2.4.1',
      versionLabel: 'v2.4.1',
    });
  });

  it('links only the matching release tag at the built commit', () => {
    git('init');
    writeFileSync(join(directory, 'source.txt'), 'release');
    const hash = commit();
    git('tag', '-a', 'v2.4.1', '-m', 'release', '--', hash);
    git('remote', 'add', 'origin', `${REPOSITORY_URL}.git`);
    git('update-ref', 'refs/remotes/origin/main', hash);
    expect(readBuildInfo(directory, '2.4.1')).toEqual({
      commitHash: hash,
      commitPublished: true,
      releaseTag: 'v2.4.1',
      version: '2.4.1',
      versionLabel: 'v2.4.1',
    });
    expect(readBuildInfo(directory, '2.5.0').releaseTag).toBeUndefined();
  });

  it('marks commits after a release as development builds', () => {
    git('init');
    writeFileSync(join(directory, 'source.txt'), 'release');
    commit();
    git('tag', 'v2.4.1');
    git('remote', 'add', 'origin', `${REPOSITORY_URL}.git`);
    git('update-ref', 'refs/remotes/origin/main', 'HEAD');
    writeFileSync(join(directory, 'source.txt'), 'next change');
    const hash = commit();
    expect(readBuildInfo(directory, '2.4.1')).toEqual({
      commitHash: hash,
      commitPublished: false,
      releaseTag: 'v2.4.1',
      version: '2.4.1',
      versionLabel: 'v2.4.1-dev',
    });
  });

  it('does not link an unpushed tag or commit to GitHub', () => {
    git('init');
    writeFileSync(join(directory, 'source.txt'), 'unpublished release');
    const hash = commit();
    git('tag', 'v2.4.1');
    git('remote', 'add', 'origin', `${REPOSITORY_URL}.git`);
    expect(readBuildInfo(directory, '2.4.1')).toEqual({
      commitHash: hash,
      commitPublished: false,
      version: '2.4.1',
      versionLabel: 'v2.4.1-dev',
    });
  });

  it('does not claim that a dirty build is the tagged release or commit', () => {
    git('init');
    writeFileSync(join(directory, 'source.txt'), 'release');
    commit();
    git('tag', 'v2.4.1');
    writeFileSync(join(directory, 'uncommitted.txt'), 'local changes');
    expect(readBuildInfo(directory, '2.4.1')).toEqual({
      version: '2.4.1',
      versionLabel: 'v2.4.1-dev',
    });
  });

  it('keeps the public repository destination free of the Git suffix', () => {
    expect(REPOSITORY_URL).toBe(
      'https://github.com/davidsneighbour/samui-samui.de',
    );
  });
});
