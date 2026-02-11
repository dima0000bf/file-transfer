import fs from 'node:fs'

async function main() {
  const FE_DIR = 'dist/fe'
  const OUT_DIR = 'dist/file-transfer.command'
  
  const files = fs.readdirSync(FE_DIR, { recursive: true })

  const staticFE = files.reduce((acc, f) => {
    const name = f.toString()
    const path = `${FE_DIR}/${name}`
    const stat = fs.statSync(path)
    if (stat.isDirectory()) return acc
    
    const content = fs.readFileSync(path).toString()

    acc[name] = { name, path, content }
    return acc
  }, {})

  const be = fs.readFileSync('dist/be/server.js').toString()
  
  const exec = `#!/bin/bash
node <<'END'

process.env.NODE_ENV = 'production'

globalThis.__custom__ = ${JSON.stringify(staticFE)};

${be}
END`

  fs.writeFileSync(OUT_DIR, exec)
  fs.chmodSync(OUT_DIR, 0o755)
}

main()