// A deliberate local release. No scheduled jobs, cloud build or stored token.
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'

const cwd=fileURLToPath(new URL('../',import.meta.url))
const git=(...args)=>execFileSync('git',args,{cwd,encoding:'utf8'}).trim()
const args=process.argv.slice(2)
if(args.length>1||args.length===1&&args[0]!=='--dry-run')throw Error('Use node tools/publish.mjs [--dry-run].')
const preview=args[0]==='--dry-run'
const branch=git('branch','--show-current')
if(branch!=='main')throw Error('Run a release from the main branch.')
if(git('status','--porcelain'))throw Error('Review and commit your changes before publishing.')
const commit=git('rev-parse','HEAD')
const site=git('subtree','split','--quiet','--prefix=site',commit)
if(git('rev-parse',site+'^{tree}')!==git('rev-parse',commit+':site'))throw Error('The site tree does not match the checked files.')
console.log('Source '+commit+' and website '+site)
if(preview)console.log('Dry run complete. Nothing was pushed.')
else{
  // Atomic fast-forward updates leave both branches alone if either one is behind.
  execFileSync('git',['push','--atomic','origin',commit+':refs/heads/main',site+':refs/heads/gh-pages'],{cwd,stdio:'inherit'})
  console.log('Pushed the source and the website. Check the Pages build before sharing.')
}
