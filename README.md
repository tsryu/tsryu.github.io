# tominews

## 테마

```
src/themes/
  base.css         레이아웃·글자 크기 (공통)
  transitions.ts   페이지 전환 효과 (pageTurn: 책장, pagePeel: 신문지 모서리)
  index.ts         테마 등록, 선택
  <id>/index.ts    문구, 전환 효과, 폰트 import
  <id>/<id>.css    색·서체 변수와 장식
```

- 적용 테마 변경: `src/themes/index.ts` 의 `DEFAULT_THEME_ID` 를 `nyt`, `rdr`, `classic` 중 하나로 바꾼다. 로딩 배경색은 `public/index.html` 과 `public/site_*.webmanifest` 에 따로 있으니 함께 맞춘다.
- 임시로 볼 때: `?theme=<id>` 또는 환경변수 `REACT_APP_THEME` (기본값보다 우선)
- 추가: `<id>` 폴더를 만들고 `src/themes/index.ts` 의 `themes` 배열에 넣는다.
- 개발 서버에서는 오른쪽 아래 선택 상자로 바꿔 볼 수 있다.

```
PORT=3001 REACT_APP_THEME=rdr yarn start
PORT=3002 REACT_APP_THEME=nyt yarn start
```

폰트는 모두 SIL Open Font License 다. (League Gothic, Do Hyeon, Newsreader, Nanum Myeongjo, Chomsky)
