import { StrictMode, useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import Generator, { initial } from './Generator'
import type { Settings } from './files'
import './style.css'

function Clock() {
  const [date, setDate] = useState(() => new Date())
  useEffect(() => {
    const timer = setInterval(() => setDate(new Date()), 10000)
    return () => clearInterval(timer)
  }, [])
  return <time title={date.toLocaleDateString('ko-KR')}>{date.toLocaleTimeString('ko-KR', { hour: 'numeric', minute: '2-digit', hour12: true })}</time>
}

let audio: AudioContext | undefined
function chime() {
  if (!window.AudioContext) return
  try {
    audio ??= new AudioContext()
  } catch {
    return
  }
  const ctx = audio
  if (ctx.state === 'suspended') void ctx.resume()
  for (const [i, note] of [523, 659, 784].entries()) {
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'square'
    osc.frequency.value = note
    const start = ctx.currentTime + i * .075
    gain.gain.setValueAtTime(.03, start)
    gain.gain.exponentialRampToValueAtTime(.001, start + .12)
    osc.connect(gain).connect(ctx.destination)
    osc.start(start)
    osc.stop(start + .13)
  }
}

type Panel = 'history' | 'manual'

function App() {
  const [mode, setMode] = useState<'open' | 'minimized' | 'closed'>('open')
  const [large, setLarge] = useState(false)
  const [panel, setPanel] = useState<Panel>('manual')
  const [sound, setSound] = useState(true)
  const [settings, setSettings] = useState(initial)
  const [revision, setRevision] = useState(0)
  const [history, setHistory] = useState<Settings[]>([])
  const dialog = useRef<HTMLDialogElement>(null)
  const menu = useRef<HTMLElement>(null)
  const start = useRef<HTMLButtonElement>(null)

  function openPanel(next: Panel) {
    menu.current?.hidePopover()
    setPanel(next)
    dialog.current?.showModal()
  }
  function openGenerator(next: Settings) {
    menu.current?.hidePopover()
    dialog.current?.close()
    setSettings(next)
    setRevision(value => value + 1)
    setMode('open')
  }
  function generated(item: Settings) {
    setHistory(prev => [item, ...prev].slice(0, 10))
    if (sound) chime()
  }
  const shortcuts = <>
    <button onClick={() => openPanel('history')}><img src="./folder.png" alt=""/>내 과제</button>
    <button onClick={() => openPanel('manual')}><img src="./manual.png" alt=""/>사용법.txt</button>
    <a href="https://github.com/hajun-myoung/project-dem" target="_blank" rel="noopener noreferrer"><img src="./github.png" alt=""/>GitHub</a>
  </>

  return <div className="desktop">
    <main>
      <nav className="shortcuts" aria-label="바탕화면">
        {mode === 'closed' && <button onClick={() => openGenerator(settings)}><img src="./disk.png" alt="" />D.E.M.exe</button>}
        {shortcuts}
      </nav>
      <div className="cat" aria-hidden="true"><span>z</span><span>Z</span><img src="./cat.png" alt=""/></div>
      {mode !== 'closed' && <section className={'window' + (large ? ' large' : '')} hidden={mode === 'minimized'} aria-label="과제 제출 연장기">
        <div className="bar">
          <img src="./disk.png" alt="" />D.E.M.exe
          <div className="window-buttons">
            <button aria-label="최소화" title="최소화" onClick={() => setMode('minimized')}><i className="minus"/></button>
            <button aria-label={large ? '이전 크기' : '확대'} title={large ? '이전 크기' : '확대'} onClick={() => setLarge(!large)}><i className={large ? 'restore' : 'plus'}/></button>
            <button className="close" aria-label="닫기" title="닫기" onClick={() => { setMode('closed'); setLarge(false); start.current?.focus() }}/>
          </div>
        </div>
        <Generator key={revision} settings={settings} onChange={setSettings} onGenerated={generated}/>
      </section>}

      <dialog className="window" aria-labelledby="dialog-heading" ref={dialog}>
        <div className="bar">
          <img src={panel === 'manual' ? './manual.png' : './folder.png'} alt=""/>
          <strong id="dialog-heading">{panel === 'manual' ? '사용법.txt' : '내 과제'}</strong>
          <div className="window-buttons"><button className="close" aria-label="닫기" onClick={() => dialog.current?.close()}/></div>
        </div>
        {panel === 'manual' ? <div className="help">
          <h2>과제 제출 연장기 사용법</h2>
          <ol>
            <li>파일 이름을 적고 확장자를 골라 주세요. 확장자를 포함한 파일명을 붙여 넣어도 돼요.</li>
            <li>1 B부터 100 MB까지 용량을 정하세요. 1 KB는 1,024 B예요.</li>
            <li>‘깨진 파일 다운로드’를 누르면 무작위 한글이 담긴 파일이 생성돼요.</li>
          </ol>
          <p>정상 문서로 열리지 않는 장난용 파일이에요. 실제 제출 기한은 그대로랍니다!</p>
        </div> : <div className="history">
          {history.length === 0 ? <p>아직 만든 과제가 없어요.</p> : <>
            <p>파일을 누르면 설정을 다시 불러와요.</p>
            {history.map((item, i) => <button key={i} onClick={() => openGenerator(item)}>
              <img src="./manual.png" alt=""/><span>{item.name}.{item.extension}</span>{item.size} {item.unit}
            </button>)}
            <button className="clear" onClick={() => setHistory([])}>목록 비우기</button>
          </>}
          <small>이 탭을 새로고침하면 기록이 사라져요.</small>
        </div>}
      </dialog>
    </main>
    <footer>
      <nav ref={menu} id="menu" popover="auto" aria-label="시작 메뉴">
        <button onClick={() => openGenerator(settings)}><img src="./disk.png" alt="" />과제 제출 연장기</button>
        {shortcuts}
      </nav>
      <button ref={start} className="start" popoverTarget="menu"><img src="./computer.png" alt=""/>시작</button>
      <div className="separator"/>
      {mode !== 'closed' && <button className="task" aria-pressed={mode === 'open'} onClick={() => setMode(mode === 'open' ? 'minimized' : 'open')}>
        <img src="./disk.png" alt=""/>D.E.M.exe
      </button>}
      <div className="tray">
        <button type="button" aria-pressed={sound} aria-label="효과음" title={sound ? '효과음 끄기' : '효과음 켜기'}
          onClick={() => { setSound(!sound); if (!sound) chime() }}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M1 8h4V6h3V4h2V2h3v20h-3v-2H8v-2H5v-2H1z"/>
            {sound ? <path d="M15 8h2v2h2v4h-2v2h-2v-3h2v-2h-2zM18 4h2v2h2v3h2v6h-2v3h-2v2h-2v-3h2v-3h2v-4h-2V7h-2z"/> :
              <path d="M15 8h3v2h2V8h3v3h-2v2h2v3h-3v-2h-2v2h-3v-3h2v-2h-2z"/>}
          </svg>
        </button>
        <Clock/>
      </div>
    </footer>
  </div>
}

createRoot(document.getElementById('root')!).render(<StrictMode><App/></StrictMode>)
