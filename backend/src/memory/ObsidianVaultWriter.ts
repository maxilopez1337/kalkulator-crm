import { execSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

const REPO_ROOT = resolve(process.cwd(), '..')
const VAULT_ROOT = join(REPO_ROOT, 'docs', 'agent-memory')

export class ObsidianVaultWriter {
  upsertClientNote(clientId: string, clientName: string, entry: string): void {
    const dir = join(VAULT_ROOT, 'clients')
    if (!existsSync(dir)) mkdirSync(dir, { recursive: true })

    const slug = clientName.toUpperCase().replace(/\s+/g, '-').replace(/[^A-Z0-9-]/g, '')
    const filePath = join(dir, `${slug}.md`)
    const timestamp = new Date().toISOString().split('T')[0]

    let content = existsSync(filePath)
      ? readFileSync(filePath, 'utf8')
      : `# ${clientName}\nid: [[${clientId}]]\n\n## Historia działań\n`

    content += `- ${timestamp} ${entry}\n`
    writeFileSync(filePath, content, 'utf8')
    this.gitCommit(`agent: update client note — ${slug}`)
  }

  writePattern(slug: string, content: string): void {
    const dir = join(VAULT_ROOT, 'patterns')
    if (!existsSync(dir)) mkdirSync(dir, { recursive: true })
    writeFileSync(join(dir, `${slug}.md`), content, 'utf8')
    this.gitCommit(`agent: update pattern — ${slug}`)
  }

  private gitCommit(message: string): void {
    try {
      execSync(`git -C "${REPO_ROOT}" add docs/agent-memory/`, { stdio: 'ignore' })
      execSync(`git -C "${REPO_ROOT}" commit --no-verify -m "${message}" --allow-empty`, { stdio: 'ignore' })
    } catch {
      // silently skip if nothing to commit
    }
  }
}
