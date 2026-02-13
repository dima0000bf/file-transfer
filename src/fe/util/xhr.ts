interface XhrProps {
  method: string
  url: string
  data?: XMLHttpRequestBodyInit
  headers?: Record<string, string>
  onUploadProgress?: (event: ProgressEvent) => void
  onLoad?: (response: string) => void
  onError?: (error: string) => void
}

interface XhrResult {
  promise: Promise<string>
  abort: () => void
}

export function xhr(props: XhrProps): XhrResult {
  const { method, url, data, headers, onUploadProgress, onLoad, onError } = props

  const xhrReq = new XMLHttpRequest()
  xhrReq.open(method, url, true)

  if (headers) {
    Object.entries(headers).forEach(([key, value]) => {
      xhrReq.setRequestHeader(key, value)
    })
  }

  xhrReq.upload.onprogress = (e) => {
    onUploadProgress?.(e)
  }

  const promise = new Promise<string>((resolve, reject) => {
    xhrReq.onload = () => {
      if (xhrReq.status >= 200 && xhrReq.status < 300) {
        onLoad?.(xhrReq.responseText)
        resolve(xhrReq.responseText)
      } else {
        const error = xhrReq.statusText || 'Request failed'
        onError?.(error)
        reject(new Error(error))
      }
    }

    xhrReq.onerror = () => {
      const error = 'Network error'
      onError?.(error)
      reject(new Error(error))
    }

    xhrReq.onabort = () => {
      const error = 'Request aborted'
      onError?.(error)
      reject(new Error(error))
    }

    xhrReq.send(data)
  })

  return {
    promise,
    abort: () => xhrReq.abort()
  }
}
