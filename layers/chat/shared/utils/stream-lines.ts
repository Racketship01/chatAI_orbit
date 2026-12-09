// Transport chunks can split both JSON lines and multibyte characters.
export async function* streamLines(stream: ReadableStream<Uint8Array>) {
  const reader = stream.getReader()
  const decoder = new TextDecoder()
  let pending = ''
  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      const lines = (pending + decoder.decode(value, { stream: true })).split('\n')
      pending = lines.pop() ?? ''
      for (const line of lines) yield line.trimEnd()
    }
    pending += decoder.decode()
    if (pending) yield pending.trimEnd()
  } finally {
    await reader.cancel().catch(() => undefined)
    reader.releaseLock()
  }
}
