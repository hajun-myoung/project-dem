export const units = { B: 1, KB: 1024, MB: 1024 ** 2 }
export const extensions = ['pdf', 'hwp', 'hwpx', 'docx', 'pptx', 'xlsx', 'zip']
export type Unit = keyof typeof units
export type Settings = { name: string, extension: string, size: string, unit: Unit }

const maxBytes = 100 * units.MB

export function splitName(input: string) {
  const match = /^(.+)\.([a-zA-Z0-9]{1,12})$/.exec(input.trim())
  return match ? { name: match[1], extension: match[2] } : { name: input }
}

export function validate({ name, extension, size, unit }: Settings) {
  const base = name.trim()
  const filename = base + '.' + extension
  const bytes = Math.round(Number(size) * units[unit])
  let nameError = ''
  let sizeError = ''
  if (!base || /^\.+$/.test(base)) nameError = '파일 이름을 입력해 주세요.'
  else if (/[\\/:*?"<>|\x00-\x1f\u202a-\u202e\u2066-\u2069]/.test(base) ||
    /^(con|prn|aux|nul|com\d|lpt\d)(\.|$)/i.test(base))
    nameError = '파일 이름에 사용할 수 없는 이름이나 문자가 있어요.'
  else if (new TextEncoder().encode(filename).length > 240) nameError = '파일 이름을 조금 줄여 주세요.'
  if (!/^(?:\d+\.?\d*|\.\d+)$/.test(size) || bytes < 1 || bytes > maxBytes)
    sizeError = '1 B부터 100 MB까지 입력해 주세요.'
  else if (unit === 'B' && !Number.isInteger(Number(size))) sizeError = '바이트는 정수로 입력해 주세요.'
  return { filename, bytes, nameError, sizeError }
}

// Fill one chunk at a time, preserving the original garbled Hangul and the exact byte count.
export function createFile(bytes: number) {
  if (!Number.isInteger(bytes) || bytes < 1 || bytes > maxBytes) throw new RangeError('Invalid size')
  const chunks: Uint8Array<ArrayBuffer>[] = []
  while (bytes > 0) {
    const data = crypto.getRandomValues(new Uint8Array(Math.min(bytes, 65535)))
    for (let i = 0; i + 2 < data.length; i += 3) {
      const code = 0xac00 + ((data[i] * 256 + data[i + 1]) % 11172)
      data[i] = 0xe0 | (code >> 12)
      data[i + 1] = 0x80 | ((code >> 6) & 63)
      data[i + 2] = 0x80 | (code & 63)
    }
    chunks.push(data)
    bytes -= data.length
  }
  return new Blob(chunks, { type: 'application/octet-stream' })
}

export function download(filename: string, bytes: number) {
  const link = document.createElement('a')
  link.download = filename
  link.href = URL.createObjectURL(createFile(bytes))
  try {
    link.click()
  } finally {
    setTimeout(() => URL.revokeObjectURL(link.href), 10000)
  }
}
