import { appendFileSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'

const canonicalUrl =
  'https://raw.githubusercontent.com/petebot/portfolio26/main/DESIGN_SYSTEM_CONTRACT.md'
const apiUrl = 'https://api.github.com/repos/petebot/portfolio26/contents/DESIGN_SYSTEM_CONTRACT.md'
const localContract = await readFile(
  resolve(import.meta.dirname, '../DESIGN_SYSTEM_CONTRACT.md'),
  'utf8',
)
const localVersion = localContract.match(/^\*\*Version:\*\*\s*(\S+)\s*$/m)?.[1]
const token = process.env.DESIGN_SYSTEM_CONTRACT_TOKEN

if (!localVersion) throw new Error('The local design-system contract has no declared version')

const response = await fetch(token ? apiUrl : canonicalUrl, {
  headers: {
    accept: token ? 'application/vnd.github.raw+json' : 'text/plain',
    ...(token ? { authorization: `Bearer ${token}` } : {}),
    'user-agent': 'grande-burrito-design-system-check',
  },
})

if (!response.ok) {
  throw new Error(
    `Could not read the canonical contract (${response.status}). If the source is private, configure DESIGN_SYSTEM_CONTRACT_TOKEN with read access.`,
  )
}

const upstream = await response.text()
const upstreamVersion = upstream.match(/^\*\*Version:\*\*\s*(\S+)\s*$/m)?.[1]

if (!upstreamVersion)
  throw new Error('The canonical design-system contract has no declared version')
function parseVersion(value: string | undefined) {
  if (!value || !/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.test(value)) {
    throw new Error('Expected a numeric major.minor.patch contract version')
  }
  const [major = NaN, minor = NaN, patch = NaN] = value.split('.').map(Number)
  if (![major, minor, patch].every(Number.isSafeInteger))
    throw new Error('Invalid contract version')
  return { major, minor, patch }
}

const current = parseVersion(localVersion)
const next = parseVersion(upstreamVersion)
if (localVersion !== upstreamVersion) {
  const newer =
    next.minor > current.minor || (next.minor === current.minor && next.patch > current.patch)
  if (next.major !== current.major || !newer) {
    throw new Error(`Contract review required: local ${localVersion}, upstream ${upstreamVersion}.`)
  }
  console.warn(`Review optional contract update from ${localVersion} to ${upstreamVersion}.`)
  if (process.env.GITHUB_OUTPUT) {
    appendFileSync(process.env.GITHUB_OUTPUT, `update=${upstreamVersion}\n`)
  }
  process.exit(0)
}

console.log(`Design-system contract ${localVersion} matches the canonical source.`)
