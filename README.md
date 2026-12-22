# Portfolio

Next.js App Router, React, TypeScript, Tailwind CSS. 관리자 화면에서 프로필, 프로젝트, 학력과 경험을 편집한다. DB 없이 GitHub의 hkg109/hkg109-portfolio 저장소 main 브랜치를 사용한다.

## Vercel 최초 연결

1. [Vercel Import](https://vercel.com/new/import?s=https%3A%2F%2Fgithub.com%2Fhkg109%2Fhkg109-portfolio)에서 GitHub 저장소를 연결한다. 프레임워크는 Next.js, 루트는 저장소 최상위, 프로덕션 브랜치는 main이다. GitHub 자동 배포를 활성화한다.
2. [GitHub 세부 권한 토큰](https://github.com/settings/personal-access-tokens/new)에서 소유자 hkg109, Only select repositories, hkg109-portfolio 하나를 선택한다. Repository permissions에서 Contents 권한만 Read and write로 설정한다. 자동으로 부여되는 Metadata 읽기 권한은 유지한다. 토큰 만료 전에 교체한다.
3. Vercel의 Production 환경에 아래 네 값을 등록하고 배포한다. 로컬 .env.local의 값을 복사할 때 PORTFOLIO_GH_CLI는 제외한다. 모든 값은 서버 전용이며 NEXT_PUBLIC_ 접두사를 쓰지 않는다. Preview에서는 관리자 API가 비활성화된다.
4. 배포 주소의 /admin에서 로그인해 프로필을 저장한다. 커밋 보기로 GitHub 기록을 확인하고, Vercel 배포가 끝나면 반영 확인으로 배포된 콘텐츠 버전을 확인한다. 실패 사유는 Vercel Deployments에서 확인한다.

| 변수 | 용도 |
| --- | --- |
| ADMIN_PASSWORD | 16자 이상의 긴 무작위 비밀번호 |
| SESSION_SECRET | 서명 쿠키용 무작위 비밀값, 32자 이상 |
| CONTENT_KEY | 32바이트 무작위 키를 64자리 16진수로 표현. 로컬과 프로덕션에 같은 값 사용 |
| GITHUB_TOKEN | 위 저장소 전용 토큰 |

**CONTENT_KEY를 비밀번호 관리자에 별도 백업한다.** 이 키를 잃으면 암호화된 프로젝트와 이미지, 이전 기록을 복원할 수 없다. SESSION_SECRET과는 별개로 유지한다. GitHub에 저장하거나 채팅에 붙여 넣지 않는다. 새 설치에서만 Node 명령 `node -p "require('node:crypto').randomBytes(32).toString('hex')"`으로 키마다 별도의 난수를 생성한다.

## 로컬

Node.js 24에서 검증했다. npm ci 후 .env.example을 .env.local로 복사하고 값을 입력한다. 이미 설정한 파일은 덮어쓰지 않는다. npm run dev 실행 후 http://127.0.0.1:3000/admin 에서 로그인한다. npm test, npm run typecheck, npm run build로 검증한다.

- 로컬에서 GITHUB_TOKEN 대신 PORTFOLIO_GH_CLI=1과 gh auth login으로 인증할 수도 있다. 이 경우도 저장하면 실제 main에 반영된다. 두 설정이 모두 없으면 data/에만 저장하는 별도 로컬 모드다. 로컬 파일의 내용은 자동 이관되지 않는다.
- 관리자 커밋 후 소스 작업 전 git pull --ff-only로 동기화한다. content/portfolio.json은 관리자에서 관리한다. 파일을 직접 편집하면 공개본과 암호화된 원본이 달라질 수 있다.
- GitHub 모드의 로컬 화면은 최신 원격 데이터를 읽는다. Vercel 공개 화면은 해당 배포의 파일을 읽는다. 로컬 반영 확인은 Vercel 빌드 성공을 의미하지 않는다.

## 편집과 공개 범위

- 프로필 및 학력·경험은 공개된다. 프로젝트는 기본 비공개다. 공개 순서에 따라 대표 한 개와 보조 두 개를 표시하고 전체 목록에 모든 공개 작업을 표시한다.
- 입력 도중 임시 저장하면 탭의 sessionStorage에 보관한다. 로그아웃하거나 저장하면 지운다. 이미지 선택 시 최대 4MB인 PNG, JPEG, WebP를 WebP로 변환하고 암호화된 Git blob으로 먼저 전송한다. 아직 커밋하지 않은 이미지는 장기 보관되지 않는다.
- GitHub에 저장하면 공개 JSON과 암호화한 편집용 원본, 이미지 변경을 하나의 커밋으로 묶는다. 다른 창에서 같은 콘텐츠를 저장한 경우 덮어쓰지 않는다. 브랜치 정책이 직접 커밋을 금지하면 저장할 수 없다.
- 변경 이력에서 최근 10개 콘텐츠 커밋을 불러올 수 있다. 불러오기는 편집 상태만 바꾸며 저장할 때 새 커밋을 만든다. 소스 코드는 되돌리지 않는다.
- 공개 저장소이므로 한 번 공개한 텍스트와 과거 배포에 제공한 이미지가 이전 기록이나 캐시에 남을 수 있다. 민감한 정보를 올리지 않는다.
