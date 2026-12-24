# Portfolio

Next.js App Router, React, TypeScript, Tailwind CSS로 만든 정적 포트폴리오. 환경 변수와 DB가 필요 없다.

## 내용 수정

`content/portfolio.json`을 고치고 main에 푸시하면 Vercel이 배포한다. 형식이 틀리면 빌드가 실패한다(규칙은 `lib/model.ts`). 쓰지 않는 값은 `""`로 둔다.

`projects`에 적은 순서대로 메인과 `/projects`에 하나씩 나온다.

```json
{
  "id": "my-project",
  "title": "프로젝트 이름",
  "summary": "한 줄 소개",
  "role": "역할",
  "period": "2026.01 - 2026.03",
  "duty": "내가 담당한 일",
  "award": "",
  "stack": "Next.js, React",
  "problem": "해결하려던 문제",
  "solution": "내가 구현한 부분\n줄마다 목록 한 칸",
  "result": "결과와 회고",
  "github": "https://github.com/...",
  "demo": "",
  "image": "my-project.webp",
  "features": [
    {
      "title": "기능 이름",
      "description": "무엇을 하는 기능인지",
      "image": "my-project-feature.webp"
    }
  ]
}
```

- `id`는 주소(`/projects/my-project`)가 된다. 영문 소문자, 숫자, `-`만 쓰고 겹치지 않게 한다.
- `image`는 `public/images/`에 넣은 파일 이름이다. 1360x800으로 캡처한다.
- `features`는 상세 페이지의 Key features에 순서대로 나온다. 없으면 `[]`로 둔다.

`entries`는 학력, 수상, 경험이다. `category`가 같은 항목은 이어서 적는다. `project`에 프로젝트 `id`를 적으면 그 프로젝트로 연결된다. 메인과 `/resume`에 함께 나오고, `/resume`에서 PDF로 저장할 수 있다.

```json
{
  "category": "학력",
  "title": "학교 이름",
  "description": "",
  "role": "풀스택 개발",
  "stack": "Next.js, Supabase",
  "details": "한 일\n줄마다 목록 한 칸",
  "period": "2022 - 2026",
  "project": ""
}
```

`skills`는 분야별 기술 목록이다. 분야 이름을 쓰고 기술은 쉼표와 공백(`, `)으로 나눈다.

공개 저장소이므로 커밋한 내용은 이전 기록에도 남는다. 민감한 정보를 올리지 않는다.

## 로컬

`npm ci` 후 `npm run dev`를 실행하고 http://127.0.0.1:3000 을 연다. `npm run typecheck`와 `npm run build`로 검증한다.
