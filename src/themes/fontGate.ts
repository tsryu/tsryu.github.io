/** 폰트가 이보다 늦으면 대체 서체로 먼저 보여준다 */
const FONT_TIMEOUT_MS = 2000;

const reveal = () => {
  delete document.documentElement.dataset.fonts;
};

/**
 * 대체 서체로 그렸다가 웹폰트로 바뀌는 깜빡임(FOUT)을 막는다.
 * display: none 과 달리 visibility: hidden 은 레이아웃을 잡으므로,
 * 숨긴 동안에도 브라우저가 화면에 쓰인 글자의 폰트만 골라 받는다.
 */
export function hideUntilFontsReady(): void {
  if (!document.fonts) return;
  document.documentElement.dataset.fonts = 'loading';
  // 렌더링이 실패하더라도 화면이 숨은 채로 남지 않게 여기서 건다
  window.setTimeout(reveal, FONT_TIMEOUT_MS);
}

/** 첫 렌더링 뒤에 부른다. onReady 는 화면을 보여주기 직전에 실행된다. */
export function revealWhenFontsReady(onReady: () => void): void {
  if (!document.fonts) return;
  // 레이아웃을 먼저 계산해야 폰트 요청이 시작되고 ready 가 그것을 기다린다
  void document.body.offsetHeight;
  document.fonts.ready.then(() => {
    onReady();
    reveal();
  });
}
