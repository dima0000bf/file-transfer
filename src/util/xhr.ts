interface XhrProps {
  method: string
  url: string
  data?: XMLHttpRequestBodyInit
  headers?: Record<string, string>
  onProgress?: (progress: number) => void
  onLoad?: (response: string) => void
  onError?: (error: string) => void
}

interface XhrResult {
  promise: Promise<string>
  abort: () => void
}

export function xhr(props: XhrProps): XhrResult {
  const { method, url, data, headers, onProgress, onLoad, onError } = props

  const xhrReq = new XMLHttpRequest()
  xhrReq.open(method, url, true)

  if (headers) {
    Object.entries(headers).forEach(([key, value]) => {
      xhrReq.setRequestHeader(key, value)
    })
  }

  xhrReq.upload.onprogress = (e) => {
    if (e.lengthComputable && onProgress) {
      const progress = Math.round((e.loaded / e.total) * 100)
      onProgress(progress)
    }
  }

  const promise = new Promise<string>((resolve, reject) => {
    xhrReq.onload = () => {
      if (xhrReq.status >= 200 && xhrReq.status < 300) {
        if (onLoad) onLoad(xhrReq.responseText)
        resolve(xhrReq.responseText)
      } else {
        const error = xhrReq.statusText || 'Request failed'
        if (onError) onError(error)
        reject(new Error(error))
      }
    }

    xhrReq.onerror = () => {
      const error = 'Network error'
      if (onError) onError(error)
      reject(new Error(error))
    }

    xhrReq.onabort = () => {
      const error = 'Request aborted'
      if (onError) onError(error)
      reject(new Error(error))
    }

    xhrReq.send(data)
  })

  return {
    promise,
    abort: () => xhrReq.abort()
  }
}
