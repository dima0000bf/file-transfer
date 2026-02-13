interface OpenFileDialogOptions {
  multiple?: boolean
  accept?: string
}

export async function openFileDialog(options: OpenFileDialogOptions = {}): Promise<File[]> {
  const { multiple = false, accept } = options

  return new Promise((resolve, reject) => {
    const input = document.createElement('input')
    input.type = 'file'
    input.multiple = multiple
    if (accept) {
      input.accept = accept
    }

    input.onchange = (e) => {
      const target = e.target as HTMLInputElement
      const files = Array.from(target.files || [])
      resolve(files)
    }

    input.oncancel = () => {
      resolve([])
    }

    input.onerror = () => {
      reject(new Error('File dialog failed'))
    }

    input.click()
  })
}
