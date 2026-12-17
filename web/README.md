# 과제 제출 연장기 · D.E.M.

원본 D.E.M.을 React, TypeScript, Vite로 다시 만든 독립 웹앱입니다. 루트의 기존 앱과 별도로 실행합니다.

## 로컬 실행

Node.js 24와 npm을 기준으로 합니다. 저장소 루트에서 아래 명령을 실행하고 터미널에 표시되는 로컬 주소를 엽니다.

```sh
cd web
npm ci
npm run dev
```

## 테스트와 빌드

```sh
npm test
npm run build
npm run preview
```

배포할 때는 빌드 결과인 `web/dist/` 안의 파일을 모두 정적 호스팅에 올리면 됩니다. 상대 경로를 사용하므로 하위 경로에서도 제공할 수 있습니다. 별도 API 서버나 환경 변수는 필요 없습니다.

## 동작

- 파일명과 확장자를 각각 선택하거나 `발표.최종.pptx`처럼 확장자를 포함해 입력합니다. 파일명 끝의 점 다음에 영문 또는 숫자 1~12자가 오면 확장자로 인식합니다.
- 용량은 1 B부터 100 MB까지입니다. 1 KB는 1,024 B이며 소수로 지정한 KB와 MB는 가장 가까운 바이트로 반올림합니다.
- 파일 내용은 브라우저에서 무작위 한글을 바이트로 채워 만듭니다. 정상 문서가 아니며 실제 과제 제출 기한을 변경하지 않습니다.
- ‘내 과제’는 최근 10건의 생성 설정만 메모리에 보관합니다. 새로고침하면 비워집니다. 모바일에서는 ‘시작’ 메뉴에서 내 과제와 사용법을 열 수 있습니다.

[Galmuri](https://galmuri.quiple.dev) 글꼴은 SIL Open Font License 1.1에 따라 사용합니다. 라이선스는 [여기](./public/Galmuri-LICENSE.txt)에 있습니다.

## GitHub Pages 자동 배포

`main`에 푸시하면 [Pages 워크플로](../.github/workflows/pages.yml)가 Node.js 24에서 테스트와 빌드를 실행하고, 기존 Google 사이트 인증 파일을 포함한 `web/dist/`를 [공개 사이트](https://hajun-myoung.github.io/project-dem/)에 배포합니다.

저장소의 **Settings → Pages → Build and deployment → Source**는 **GitHub Actions**로 설정합니다. 수동으로 재배포하려면 **Actions → Deploy D.E.M. to GitHub Pages → Run workflow**에서 `main`을 선택합니다.
