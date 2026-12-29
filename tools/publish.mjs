// Git runs only inside the collector's own checkout. Dry runs never contact a remote.
import { spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { root } from './photos/frames.mjs'

function git(args, problem) {
  const result = spawnSync('git', args, { cwd: root, encoding: 'utf8', windowsHide: true })
  if (result.error?.code === 'ENOENT') throw Error('Install Git with git subtree to publish to GitHub Pages.')
  // Remote errors can include a private URL. Keep raw Git output out of the log.
  if (result.status !== 0) throw Error(problem)
  return result.stdout.trim()
}

async function publish(flags) {
  if (flags.some(flag => !['--site-only', '--dry-run'].includes(flag))) {
    throw Error('Use node tools/publish.mjs [--site-only] [--dry-run].')
  }
  if (!existsSync(join(root, '.git'))) {
    throw Error('This folder has no Git history. Open site/index.html locally or follow the publishing steps in CONTRIBUTING.md.')
  }
  const dryRun = flags.includes('--dry-run')
  const siteOnly = flags.includes('--site-only')
  if (git(['branch','--show-current'], 'Open your own Git project.') !== 'main') {
    throw Error('Run a release from the main branch.')
  }
  const commit = git(['rev-parse','--verify','HEAD'], 'Make a first local commit before publishing.')
  if (git(['status','--porcelain'], 'Could not check local changes.')) {
    throw Error('Review and commit your changes before publishing.')
  }
  await import('./check-public.mjs')
  if (process.exitCode) return

  const site = git(['subtree','split','--quiet','--prefix=site',commit],
    'Could not prepare site/. Check that Git includes git subtree and this checkout has full history.')
  if (git(['rev-parse',site+'^{tree}'], 'Cannot read the site tree.') !==
      git(['rev-parse',commit+':site'], 'Cannot read site/ from this commit.')) {
    throw Error('The site tree does not match the checked files.')
  }
  const refs = [site + ':refs/heads/gh-pages']
  if (!siteOnly) refs.unshift(commit + ':refs/heads/main')
  console.log('Git destination: origin. Branches: ' + (siteOnly ? 'gh-pages (site only).' : 'main (source) and gh-pages (site).'))
  console.log('Local commit ' + commit + ' · site ' + site)
  if (dryRun) {
    console.log('Dry run complete. Nothing was pushed.')
    return
  }
  if (!git(['remote'], 'Could not list Git remotes.').split('\n').includes('origin')) {
    throw Error('Set origin to your own repository. See CONTRIBUTING.md.')
  }
  git(['push','--atomic','origin',...refs],
    'Git push failed. Check your origin, sign-in and branch history. Do not force-push.')
  console.log('Pushed. Verify the GitHub Pages build and open the published link before sharing.')
}

try {
  await publish(process.argv.slice(2))
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
}
