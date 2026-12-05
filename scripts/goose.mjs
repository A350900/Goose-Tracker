#!/usr/bin/env node
// The `goose` command. Run `setup-windows.bat` / `setup-mac.command` once to
// install it, then from any terminal:
//
//   goose start    start Goose Tracker in the background (gets the latest version first)
//   goose stop     stop it
//   goose status   is it running?
//   goose update   get the latest changes from GitHub right now
//   goose sync     upload your own changes (logos, pictures…) and get everyone else's, in one go
//   goose data     download real aircraft registrations (OpenSky aircraft database)
//   goose logos    download airline logos now and list airlines that still have none
//
// While running it also checks GitHub every 30 seconds: new changes from GitHub show
// up in the browser by themselves, and logos/pictures you add here are uploaded.

import { spawn, spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync, createWriteStream } from 'node:fs'
import { homedir, hostname } from 'node:os'
import { setTimeout as sleep } from 'node:timers/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const LOG_DIR = join(ROOT, 'logs')
const LOG_FILE = join(LOG_DIR, 'autorun.log')
const PID_FILE = join(LOG_DIR, 'autorun.pid')
const IS_WIN = process.platform === 'win32'
const CHECK_EVERY_MS = 30_000
const URL = 'http://localhost:5174'

const SCRIPT = fileURLToPath(import.meta.url)
// Where the `goose` command goes. WindowsApps is on every Windows user's PATH.
const WIN_CMD_DIR = join(process.env.LOCALAPPDATA ?? '', 'Microsoft', 'WindowsApps')
const WIN_CMD = join(WIN_CMD_DIR, 'goose.cmd')
const MAC_RC_FILES = ['.zshrc', '.bash_profile'].map((f) => join(homedir(), f))
const RC_START = '# >>> goose-tracker >>>'
const RC_END = '# <<< goose-tracker <<<'

mkdirSync(LOG_DIR, { recursive: true })

// ---------------------------------------------------------------- helpers

/**
 * Run a program. git runs directly (no shell), so arguments with spaces stay whole
 * on every OS. On Windows npm is a .cmd script that needs the shell; it gets one
 * command line (its arguments here never contain spaces).
 */
function sh(cmd, args, opts = {}) {
  if (IS_WIN && cmd === 'npm') return spawnSync([cmd, ...args].join(' '), { cwd: ROOT, encoding: 'utf8', shell: true, windowsHide: true, ...opts })
  return spawnSync(cmd, args, { cwd: ROOT, encoding: 'utf8', windowsHide: true, ...opts })
}

function isAlive(pid) {
  try {
    process.kill(pid, 0)
    return true
  } catch {
    return false
  }
}

function runningPid() {
  if (!existsSync(PID_FILE)) return null
  const pid = Number(readFileSync(PID_FILE, 'utf8'))
  return pid && isAlive(pid) ? pid : null
}

function killTree(pid) {
  if (IS_WIN) sh('taskkill', ['/pid', String(pid), '/T', '/F'])
  else {
    try { process.kill(-pid, 'SIGTERM') } catch { try { process.kill(pid, 'SIGTERM') } catch { /* gone */ } }
  }
}

/** True when this folder is a git clone whose branch tracks a GitHub branch. */
const hasUpstream = () => sh('git', ['rev-parse', '--abbrev-ref', '@{u}']).status === 0

const lockHash = () => {
  const f = join(ROOT, 'package-lock.json')
  return existsSync(f) ? createHash('sha1').update(readFileSync(f)).digest('hex') : ''
}

// ---------------------------------------------------------------- run

function run() {
  if (runningPid()) return
  writeFileSync(PID_FILE, String(process.pid))
  const log = createWriteStream(LOG_FILE, { flags: 'w' })
  const say = (msg) => log.write(`[${new Date().toLocaleString()}] ${msg}\n`)

  let dev = null
  let stopping = false
  let restartDelay = 2000

  // Get GitHub's changes and upload this computer's (logos, pictures…), merged.
  const pull = () => {
    if (!hasUpstream()) return say('git: no GitHub upstream set, skipping auto-update')
    syncCore((m) => say(`sync: ${m}`))
  }
  const install = () => {
    say('npm install…')
    const r = sh('npm', ['install', '--no-audit', '--no-fund'])
    say(r.status === 0 ? 'npm install done' : `npm install failed: ${r.stderr}`)
  }
  const startDev = () => {
    say('starting dev server')
    dev = spawn(IS_WIN ? 'npm run dev' : 'npm', IS_WIN ? [] : ['run', 'dev'], {
      cwd: ROOT,
      shell: IS_WIN,
      windowsHide: true,
      detached: !IS_WIN, // own process group so we can stop the whole tree
      env: { ...process.env, FORCE_COLOR: '0' },
    })
    dev.stdout.pipe(log, { end: false })
    dev.stderr.pipe(log, { end: false })
    dev.on('exit', (code) => {
      dev = null
      if (stopping) return
      say(`dev server exited (${code}); restarting in ${restartDelay / 1000}s`)
      setTimeout(startDev, restartDelay)
      restartDelay = Math.min(restartDelay * 2, 60_000)
    })
    setTimeout(() => (restartDelay = 2000), 60_000)
  }
  const stopDev = () => new Promise((resolve) => {
    if (!dev) return resolve()
    dev.once('exit', () => resolve())
    killTree(dev.pid)
  })

  // Initial update + start
  pull()
  if (!existsSync(join(ROOT, 'node_modules'))) install()
  let lastLock = lockHash()
  startDev()

  // Every 30 s: upload changes made on this computer (once nothing has changed for a
  // whole check, so a file still being copied isn't uploaded half-done) and get
  // GitHub's new commits.
  let lastLocal = ''
  setInterval(async () => {
    if (!hasUpstream()) return
    const local = sh('git', ['status', '--porcelain']).stdout.trim()
    const settled = local !== '' && local === lastLocal
    lastLocal = local
    if (local && !settled) return // still changing; look again next time
    const fetch = sh('git', ['fetch', '--quiet'])
    if (fetch.status !== 0) return // offline; try again later
    const behind = Number(sh('git', ['rev-list', '--count', 'HEAD..@{u}']).stdout.trim() || 0)
    const ahead = Number(sh('git', ['rev-list', '--count', '@{u}..HEAD']).stdout.trim() || 0)
    if (!settled && !behind && !ahead) return
    pull()
    lastLocal = sh('git', ['status', '--porcelain']).stdout.trim()
    const lock = lockHash()
    if (lock !== lastLock) {
      lastLock = lock
      await stopDev()
      install()
      startDev()
    } // otherwise the dev server hot-reloads the changed files itself
  }, CHECK_EVERY_MS)

  const shutdown = async () => {
    stopping = true
    await stopDev()
    rmSync(PID_FILE, { force: true })
    process.exit(0)
  }
  process.on('SIGTERM', shutdown)
  process.on('SIGINT', shutdown)
}

// ---------------------------------------------------------------- start / stop

async function start() {
  if (runningPid()) return console.log(`Goose Tracker is already running: ${URL}`)
  const child = spawn(process.execPath, [SCRIPT, 'run'], {
    cwd: ROOT,
    detached: true, // keeps running after this terminal window is closed
    stdio: 'ignore',
    windowsHide: true,
  })
  child.unref()

  process.stdout.write('Starting Goose Tracker')
  for (let i = 0; i < 240; i++) {
    await sleep(1000)
    try {
      const res = await fetch(URL)
      if (res.ok) {
        console.log(`\nReady: ${URL}`)
        console.log('Type "goose stop" when you are done.')
        return
      }
    } catch { /* not up yet */ }
    process.stdout.write('.')
    if (i === 15 && !existsSync(join(ROOT, 'node_modules', '.bin'))) {
      process.stdout.write(' (first start: installing, this takes a minute or two) ')
    }
  }
  console.log(`\nStill starting. Check ${LOG_FILE} if ${URL} does not load soon.`)
}

function stop() {
  const pid = runningPid()
  if (!pid) return console.log('Goose Tracker is not running.')
  killTree(pid)
  rmSync(PID_FILE, { force: true })
  console.log('Stopped.')
}

/** Pull right now instead of waiting for the next automatic check. */
/**
 * Upload what changed on this computer (new logos, pictures, edits) and get
 * what changed on GitHub, merging the two. Safe to run any time:
 *   1. commit everything changed here
 *   2. merge GitHub's changes in; where both sides touched the same file,
 *      this computer's version wins (it's the one you just worked on)
 *   3. push the result
 */
/**
 * The shared upload-and-merge step (used by "goose sync" and, automatically, by the
 * background process that "goose start" runs). `say` is where messages go.
 * Returns true if this computer now matches GitHub.
 */
function syncCore(say) {
  if (!hasUpstream()) return say('This folder is not linked to a GitHub branch yet.'), false
  const run = (args, quiet = false) => {
    const r = sh('git', args)
    if (!quiet && r.status !== 0) say(`${r.stdout ?? ''}${r.stderr ?? ''}`.trim())
    return r
  }
  // git needs a name to commit with; fall back to the computer's name if none is set
  if (!sh('git', ['config', 'user.name']).stdout.trim()) sh('git', ['config', 'user.name', `Goose Tracker on ${hostname()}`])
  if (!sh('git', ['config', 'user.email']).stdout.trim()) sh('git', ['config', 'user.email', 'goose-tracker@localhost'])

  run(['add', '-A'])
  const staged = sh('git', ['diff', '--cached', '--name-only']).stdout.trim().split('\n').filter(Boolean)
  if (staged.length) {
    if (run(['commit', '-q', '-m', `Sync from ${hostname()}: ${staged.length} file${staged.length > 1 ? 's' : ''}`]).status !== 0) {
      return say('Could not save the changes on this computer (see the message above). Nothing was uploaded; nothing was lost.'), false
    }
    say(`Saved ${staged.length} changed file${staged.length > 1 ? 's' : ''} from this computer.`)
  }
  if (run(['fetch', '-q']).status !== 0) return say('Could not reach GitHub. Check the internet connection; will try again.'), false
  // what this computer changed since it last matched GitHub: these must survive the merge as they are here
  const mine = sh('git', ['rev-parse', 'HEAD']).stdout.trim()
  const base = sh('git', ['merge-base', 'HEAD', '@{u}']).stdout.trim()
  const changedHere = sh('git', ['diff', '--name-only', '--no-renames', '--diff-filter=AM', base, mine]).stdout.trim().split('\n').filter(Boolean)
  const merge = sh('git', ['merge', '--no-edit', '-X', 'ours', '@{u}'])
  if (merge.status !== 0) {
    // Leftover conflicts -X ours can't settle (e.g. a file edited here but deleted on GitHub): keep this computer's file.
    const conflicted = sh('git', ['diff', '--name-only', '--diff-filter=U']).stdout.trim().split('\n').filter(Boolean)
    for (const f of conflicted) {
      if (existsSync(join(ROOT, f))) sh('git', ['add', '--', f])
      else sh('git', ['rm', '-q', '--', f])
    }
    if (sh('git', ['commit', '-q', '--no-edit']).status !== 0) {
      sh('git', ['merge', '--abort'])
      return say('Could not merge automatically. Nothing was lost. Please send this to Claude:\n' + `${merge.stdout}${merge.stderr}`.trim()), false
    }
    say(`Merged; kept this computer's version of: ${conflicted.join(', ')}`)
  }
  // Git can still let GitHub's side win in a few cases (e.g. a file edited here but deleted there):
  // put this computer's version back for anything it added or changed.
  const lost = changedHere.filter((f) => sh('git', ['diff', '--quiet', mine, 'HEAD', '--', f]).status !== 0)
  if (lost.length) {
    sh('git', ['checkout', mine, '--', ...lost])
    if (sh('git', ['commit', '-q', '-m', `Keep ${hostname()}'s version of ${lost.length} file${lost.length > 1 ? 's' : ''}`]).status !== 0) {
      return say(`Could not keep this computer's version of: ${lost.join(', ')}. Nothing was uploaded; please send this to Claude.`), false
    }
    say(`Kept this computer's version of: ${lost.join(', ')}`)
  }
  const ahead = Number(sh('git', ['rev-list', '--count', '@{u}..HEAD']).stdout.trim() || 0)
  if (ahead && run(['push', '-q']).status !== 0) return say('Saved and merged here, but could not upload yet; will try again.'), false
  sh('git', ['fetch', '-q'])
  const stillAhead = Number(sh('git', ['rev-list', '--count', '@{u}..HEAD']).stdout.trim() || 0)
  if (stillAhead) return say('The upload did not reach GitHub; will try again.'), false
  say(ahead ? 'Uploaded to GitHub. Other computers get it within 30 seconds while Goose Tracker runs there.' : 'Up to date with GitHub.')
  return true
}

/** "goose sync": upload and merge right now (Goose Tracker does this by itself while running). */
async function sync() {
  const before = lockHash()
  syncCore(console.log)
  if (lockHash() !== before) {
    console.log('Dependencies changed, reinstalling...')
    sh('npm', ['install', '--no-audit', '--no-fund'], { stdio: 'inherit' })
    if (runningPid()) {
      stop()
      await start()
    }
  }
}

async function update() {
  if (!hasUpstream()) return console.log('This folder is not linked to a GitHub branch yet, so there is nothing to pull.')
  const before = lockHash()
  const r = sh('git', ['pull', '--ff-only'])
  const out = `${r.stdout ?? ''}${r.stderr ?? ''}`.trim()
  if (r.status !== 0) {
    console.log('Could not update:\n' + out)
    if (/local changes|overwritten/i.test(out)) {
      console.log('\nYou have unsaved edits in this folder that clash with the new version.')
    }
    return
  }
  if (/Already up to date/i.test(out)) return console.log('Already up to date.')
  console.log('Updated to the latest version.')
  if (lockHash() !== before) {
    console.log('Dependencies changed, reinstalling...')
    sh('npm', ['install', '--no-audit', '--no-fund'], { stdio: 'inherit' })
    if (runningPid()) {
      stop()
      await start()
      return
    }
  }
  if (runningPid()) console.log('The page will refresh by itself in a moment.')
  else console.log('Type "goose start" to run it.')
}

/** Download real registrations (OpenSky aircraft database) for the airlines in data/airlines.json. */
function importData() {
  const r = spawnSync(process.execPath, [join(ROOT, 'scripts', 'import-opensky.mjs'), ...process.argv.slice(3)], { cwd: ROOT, stdio: 'inherit' })
  if (r.status === 0) console.log(runningPid() ? 'The site picks it up by itself.' : 'Type "goose start" to see it.')
}

// ---------------------------------------------------------------- setup

function stripBlock(text) {
  const a = text.indexOf(RC_START)
  const b = text.indexOf(RC_END)
  return a === -1 || b === -1 ? text : text.slice(0, a).trimEnd() + '\n' + text.slice(b + RC_END.length).replace(/^\n/, '')
}

function setup() {
  if (IS_WIN) {
    mkdirSync(WIN_CMD_DIR, { recursive: true })
    writeFileSync(WIN_CMD, `@echo off\r\n"${process.execPath}" "${SCRIPT}" %*\r\n`)
  } else {
    const block = `${RC_START}\ngoose() { "${process.execPath}" "${SCRIPT}" "$@"; }\n${RC_END}\n`
    for (const rc of MAC_RC_FILES) {
      // Always set up zsh (the macOS default); bash only if it is in use.
      if (!rc.endsWith('.zshrc') && !existsSync(rc)) continue
      const old = existsSync(rc) ? readFileSync(rc, 'utf8') : ''
      writeFileSync(rc, stripBlock(old).trimEnd() + (old.trim() ? '\n\n' : '') + block)
    }
  }
  console.log('Done! The "goose" command is installed.\n')
  console.log(`Open a NEW ${IS_WIN ? 'Command Prompt' : 'Terminal'} window, then:`)
  console.log('  goose start   -> then open http://localhost:5174')
  console.log('  goose stop    -> when you are done')
  console.log('  goose update  -> get the latest changes right now')
  console.log('  goose sync    -> upload your new logos/pictures and get everyone else\'s')
  console.log('  goose data    -> download real aircraft registrations')
  console.log('\nIf you move this folder, run setup again from its new location.')
}

function removeSetup() {
  stop()
  if (IS_WIN) rmSync(WIN_CMD, { force: true })
  else {
    for (const rc of MAC_RC_FILES) {
      if (existsSync(rc)) writeFileSync(rc, stripBlock(readFileSync(rc, 'utf8')))
    }
  }
  console.log('The "goose" command was removed.')
}

// ---------------------------------------------------------------- main

const cmd = process.argv[2]
if (cmd === 'run') run()
else if (cmd === 'start') await start()
else if (cmd === 'stop') stop()
else if (cmd === 'update') await update()
else if (cmd === 'sync') await sync()
else if (cmd === 'data') importData()
else if (cmd === 'logos') sh('npm', ['run', 'logos', '--silent'], { stdio: 'inherit' })
else if (cmd === 'status') console.log(runningPid() ? `Running: ${URL}` : 'Not running. Type "goose start".')
else if (cmd === 'setup') setup()
else if (cmd === 'remove') removeSetup()
else console.log("Usage: goose start | goose stop | goose status | goose update | goose sync | goose data | goose logos")
