# 러키드로우

몬스터볼 버튼을 클릭하면 `public/participants.txt`에서 참가자 명단을 읽고 랜덤 당첨자를 보여주는 React 사이트입니다.

## 실행

```bash
npm install
npm run dev
```

## 빌드

```bash
npm run build
```

Netlify는 `netlify.toml` 설정에 따라 `npm run build`를 실행하고 `dist` 폴더를 배포합니다.

## 참가자 명단

`public/participants.txt` 파일에 한 줄에 한 명씩 입력합니다.

```txt
홍길동
김철수
이영희
```

빈 줄은 무시됩니다. `#`으로 시작하는 줄도 무시되므로 메모용 주석으로 쓸 수 있습니다.

## 배경 이미지

완성된 배경 이미지를 `public/background.png`로 넣으면 자동으로 사이트 배경에 적용됩니다. 파일명이 다르다면 `src/styles.css`의 `--background-image` 값을 바꾸면 됩니다.

## 다음 설계 방향

- 추첨 이력을 저장하려면 브라우저 `localStorage` 또는 별도 데이터베이스를 붙일 수 있습니다.
- 한 번 당첨된 사람을 제외하려면 현재 명단에서 당첨자를 제거하는 상태를 추가하면 됩니다.
- 관리자 화면에서 명단을 붙여넣고 즉시 추첨하는 방식도 가능합니다.
