import { useRef, useState, type FormEvent } from 'react'
import { download, extensions, splitName, units, validate, type Settings, type Unit } from './files'

const names = ['기말과제_진짜최종', '레포트_최종의최종', '발표자료_수정완료_v7', '중간과제_이걸로제출', '팀플_최종_진짜끝', '보고서_교수님확인용', '과제_더이상수정없음']
export const initial: Settings = { name: names[0], extension: 'pdf', size: '2.5', unit: 'MB' }

type Props = {
  settings: Settings
  onChange: (settings: Settings) => void
  onGenerated: (settings: Settings) => void
}

export default function Generator({ settings, onChange, onGenerated }: Props) {
  const [draft, setDraft] = useState<string | null>(null)
  const current = draft === null ? settings : { ...settings, ...splitName(draft) }
  const { name, extension, size, unit } = current
  const { filename, bytes, nameError, sizeError } = validate(current)
  const [submitted, setSubmitted] = useState(false)
  const [status, setStatus] = useState<'idle' | 'busy' | 'ready' | 'error'>('idle')
  const nameInput = useRef<HTMLInputElement>(null)
  const sizeInput = useRef<HTMLInputElement>(null)

  function change(patch: Partial<Settings>) {
    setStatus('idle')
    onChange({ ...settings, ...patch })
  }

  function commitName() {
    if (draft === null) return
    onChange(current)
    setDraft(null)
  }

  function shuffle() {
    const options = names.filter(item => item !== name)
    change({ name: options[Math.floor(Math.random() * options.length)] })
  }

  async function generate(event: FormEvent) {
    event.preventDefault()
    if (status === 'busy') return
    setSubmitted(true)
    if (nameError || sizeError) {
      (nameError ? nameInput : sizeInput).current?.focus()
      return
    }
    commitName()
    setStatus('busy')
    try {
      // Let the browser paint before creating a large file.
      await new Promise(resolve => setTimeout(resolve, 30))
      download(filename, bytes)
      setStatus('ready')
    } catch {
      setStatus('error')
      return
    }
    onGenerated(current)
  }

  return <form onSubmit={generate} noValidate>
    <div className="hero">
      <img src="./runner.png" alt="" />
      <div>
        <h1>과제 제출 연장기</h1>
        <p>교수님, 제 컴퓨터에선 분명 열렸는데요...</p>
      </div>
    </div>
    <fieldset disabled={status === 'busy'}>
      <div className="label-line">
        <label htmlFor="filename">파일 이름</label>
        <button className="shuffle" type="button" onClick={shuffle}>
          <img src="./dice.png" alt=""/>랜덤 이름
        </button>
      </div>
      <div className="controls">
        <input id="filename" ref={nameInput} value={draft ?? name} autoComplete="off" spellCheck="false"
          placeholder="예) 기말과제_최종" aria-invalid={submitted && !!nameError} aria-describedby="name-error"
          onChange={e => {
            setStatus('idle')
            setDraft(e.target.value)
          }}
          onBlur={commitName} />
        <div className="extension">
          <select aria-label="파일 확장자" value={extension} onChange={e => change({ extension: e.target.value })}>
            {(extensions.includes(extension) ? extensions : [extension, ...extensions]).map(ext =>
              <option key={ext} value={ext}>.{ext}</option>)}
          </select>
        </div>
      </div>
      <div id="name-error" role="alert">{submitted && nameError}</div>

      <div className="label-line"><label htmlFor="size">파일 용량</label></div>
      <div className="controls">
        <input id="size" ref={sizeInput} value={size} inputMode="decimal" autoComplete="off" placeholder="1 B ~ 100 MB"
          aria-invalid={submitted && !!sizeError} aria-describedby="size-error"
          onChange={e => change({ size: e.target.value.replace(',', '.') })} />
        <div className="units" role="radiogroup" aria-label="용량 단위">
          {(Object.keys(units) as Unit[]).map(key =>
            <label key={key}><input type="radio" name="unit" value={key} checked={unit === key}
              onChange={() => change({ unit: key })} />{key}</label>)}
        </div>
      </div>
      <div id="size-error" role="alert">{submitted && sizeError}</div>

      <button className="download" type="submit">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 1h4v10h3V9h3v3h-2v2h-2v2h-2v2h-4v-2H8v-2H6v-2H4V9h3v2h3zM2 16h3v4h14v-4h3v7H2z"/></svg>
        {status === 'busy' ? '파일 생성 중...' : '깨진 파일 다운로드'}
      </button>
    </fieldset>
    <div className={'status ' + status} role="status">
      {status === 'idle' && <><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 1h6v2H5zM3 3h2v4h6V3h2v4h1v8H2V7h1zm4 6v4h2V9z" fillRule="evenodd"/></svg>파일은 이 기기에서만 생성돼요.</>}
      {status === 'busy' && '잠시만 기다려 주세요.'}
      {status === 'ready' && '✓ 생성 완료! 다운로드 목록을 확인해 주세요.'}
      {status === 'error' && '파일을 만들지 못했어요. 용량을 줄여 다시 시도해 주세요.'}
    </div>
  </form>
}
