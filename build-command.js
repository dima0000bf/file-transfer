import {build} from 'esbuild'
import fsp from 'node:fs/promises'

async function main() {
  const result = await build({
    bundle: true,
    entryPoints: ['src/server.ts'],
    platform: 'node',
    format: 'cjs',
    write: false,
    minify: true,
    legalComments: 'none',
    treeShaking: true,
    loader: {
      '.css': 'text'
    }
  })

  const out = './dist/file-transfer.command'
  const text = result.outputFiles[0].text
  const cmd = `#!/bin/bash
node <<'END'
${text}
END`

  await fsp.writeFile(out, cmd)
  await fsp.chmod(out, 0o755)
}

main()