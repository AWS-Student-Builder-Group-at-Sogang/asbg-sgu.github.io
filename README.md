# ASBG Sogang

학회 메인·소개, 세션 및 행사 아카이브, Core Team 소개를 제공하는 정적 Next.js 사이트입니다. Supabase나 회원 로그인이 필요하지 않습니다.

## 개발과 검증

```sh
npm ci
npm run dev
npm run lint
npm run typecheck
npm test
npm run build
npm start
npm run test:e2e
```

`npm start`는 이미 생성된 `out/`을 127.0.0.1:3200에서 확인하는 로컬 정적 서버입니다. 운영 백엔드가 아닙니다. E2E는 빌드 후 실행하며 Playwright Chromium이 필요합니다.

## 콘텐츠 편집

- `content/archive.json`: 세션·행사 배열. `id`, `title`, `date`, `type`, `summary`, `body`를 사용합니다. 본문은 Markdown 문자열입니다.
- `content/team.json`: 운영진 배열. `name`, `role`, `introduction`, 선택적 HTTPS `link`.
- `content/site.json`: `socialLinks`에 공식 링크의 `label`, `url` 설정.
- `public/images/`: 이미지 파일. 본문에는 `![설명](/images/파일명.png)`로 작성합니다.

실제 콘텐츠는 아직 등록하지 않았습니다. 기존 원격 DB·Storage 내용도 이관하지 않았습니다. 공개 사이트의 모든 콘텐츠는 방문자가 열람할 수 있으므로 공개할 정보만 넣습니다.

세션 목록의 **기록 업로드·수정·삭제**에서 `/sessions/manage/` 작업 화면을 열 수 있습니다.

1. 저장소의 최신 `content/archive.json`을 업로드합니다. 기본 작업본은 현재 배포된 기록입니다.
2. 새 기록 작성 또는 목록의 수정/삭제를 사용합니다. 본문 서식 버튼과 미리보기를 지원합니다.
3. 입력한 내용은 **작업본에 적용**하고 **전체 archive.json 내려받기**를 누릅니다.
4. 내려받은 파일을 저장소의 `content/archive.json`에 반영합니다. 다른 사람의 최신 변경이 있는지 먼저 비교하세요.
5. 이미지 파일은 `public/images/`에 별도로 올리고 사이트를 다시 배포합니다.

적용한 작업본은 해당 브라우저에 임시 보관하며 버튼으로 복원할 수 있습니다. 브라우저 저장과 파일 다운로드만으로 공개 사이트가 바뀌지는 않습니다. 파일을 내려받기 전에 적용하지 않은 입력이 있으면 다운로드가 차단됩니다.

## GitHub Pages

`npm run build`로 생성되는 `out/`만 배포합니다. `public/.nojekyll`을 함께 내보내 `_next` 정적 파일이 Jekyll 처리에서 누락되지 않도록 합니다. 사용자/조직 사이트는 basePath가 비어 있어야 합니다. 프로젝트 사이트는 `NEXT_PUBLIC_BASE_PATH=/저장소이름 npm run build`로 빌드합니다. 로컬에서도 같은 환경변수를 지정해 `npm start`로 확인할 수 있습니다.

`.github/workflows/pages.yml`은 `main` push 또는 수동 실행 시 검증·빌드 후 `out/`만 GitHub Pages에 배포합니다. Pages 설정에서 받은 경로를 빌드에 적용합니다. 별도 Supabase 키나 개인 토큰은 필요하지 않습니다.

최초 설정:

1. GitHub 저장소의 **Settings → Pages → Build and deployment → Source → GitHub Actions**를 선택합니다.
2. 워크플로 파일을 커밋하고 `main`에 push합니다.
3. **Actions → Deploy GitHub Pages**에서 완료 여부와 배포 URL을 확인합니다. 필요하면 **Run workflow**로 재실행합니다.

현재 저장소 `AWS-Student-Builder-Group-at-Sogang/asbg-sgu.github.io`는 프로젝트 사이트이므로 기본 예상 주소는 `https://aws-student-builder-group-at-sogang.github.io/asbg-sgu.github.io/`입니다. 실제 주소는 Pages 설정과 배포 결과에서 확인하세요. 조직 루트 주소를 사용하려면 조직 이름과 일치하는 별도 저장소 이름이 필요합니다.

`Read Pages configuration` 단계에서 `Get Pages site failed / Not Found`가 나오면 먼저 위의 Source 설정을 확인하고 워크플로를 다시 실행하세요. 이미 GitHub Actions로 설정했다면 저장소의 Pages 사용 가능 여부와 조직 정책·권한을 확인하세요. `enablement: true`는 기본 `GITHUB_TOKEN` 외 별도 권한의 토큰이 필요하므로 최초 설정은 저장소 설정 화면에서 진행합니다.

Node.js 20 지원 종료 경고를 해결하도록 `checkout`, `setup-node`, `configure-pages`는 Node.js 24 기반 `v6`를 사용합니다. `setup-node`의 `node-version: 24`는 프로젝트 빌드용 Node 버전이며 Action 자체의 실행 런타임과는 별개입니다.

나중에 구매한 도메인을 연결할 수 있습니다. **Settings → Pages → Custom domain**에 도메인을 등록하고 도메인 업체의 DNS를 GitHub Pages로 연결한 뒤, 인증서가 준비되면 **Enforce HTTPS**를 활성화하세요. 이 저장소에 직접 연결한 커스텀 도메인에서는 `/asbg-sgu.github.io` 없이 루트 주소를 사용할 수 있습니다. 도메인 설정 후 워크플로를 다시 실행하면 `configure-pages`의 `base_path`를 받아 새 경로로 빌드합니다. GitHub Actions 배포에서는 별도의 `CNAME` 파일이 필요하지 않습니다.

공식 안내: [게시 소스 설정](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site), [커스텀 도메인 연결](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site).

## 백업

`backup/backend-20261210/`에는 전환 전 소스·설정·명세·DB 마이그레이션·테스트를 보관했습니다. 원본 대조 해시는 `manifest.json`에 있습니다. 백업은 타입 검사·lint·테스트·포맷에서 제외하고 배포하지 않습니다. `/backup/`은 Git에서도 제외하므로 GitHub에 올라가지 않습니다. 이 백업을 보관하려면 로컬 폴더를 따로 보관하세요.

실제 `.env`는 원래 위치에 그대로 보존하고 Git에서 제외합니다. 백업에는 비밀키 파일이나 원격 데이터가 포함되지 않습니다. 자세한 내용은 `backup/README.md`, 작업 이력은 `docs/Codex-History.md`를 참고하세요.

### 세션 사진 넣기

1. 사진을 `public/images/sessions/` 아래에 넣습니다. 예: `public/images/sessions/week-01.jpg`. 파일명은 영문·숫자·하이픈을 권장하며 공백·괄호·한글도 사진 버튼으로 입력할 수 있습니다.
2. 기록 편집 화면의 Markdown 본문에서 원하는 위치에 다음을 작성합니다.

   ```markdown
   ![1주차 핸즈온 실습 현장](/images/sessions/week-01.jpg)
   ```

3. 미리보기로 확인하고 작업본을 적용한 뒤 `archive.json`을 다운로드합니다. 로컬 사진은 개발 서버에서는 바로 확인할 수 있고, 배포된 편집 화면에서는 사진이 먼저 배포되어 있어야 보입니다.
4. `content/archive.json`과 사진 파일을 함께 저장소에 반영하고 다시 배포합니다. 사진은 JSON에 포함되지 않습니다.

본문 경로에 `public`이나 GitHub Pages 저장소 이름을 붙이지 마세요. 사이트가 배포 경로를 자동으로 붙입니다. JPG·PNG·WebP 파일을 사용하고, 사진을 적절히 압축하면 본문을 더 빠르게 읽을 수 있습니다. HTTPS 이미지 주소도 사용할 수 있습니다.

기록 편집 화면은 푸터 오른쪽 `···` → **기록 업로드·수정·삭제** 또는 `/sessions/manage/`에서 엽니다. 메뉴를 접는 것은 접근 권한 제한이 아니며 실제 공개 변경에는 저장소 반영·배포가 필요합니다.

본문 파일 업로드 대신 본문 위 서식 버튼을 사용합니다. 글을 선택하고 굵게·제목·목록 등을 누르거나, 링크·사진 버튼에서 주소와 설명을 입력하세요. 사진 버튼은 공백과 괄호를 자동으로 인코딩합니다. 직접 작성한다면 다음처럼 주소를 꺾쇠로 감쌉니다.

```markdown
![test file](</images/sessions/aws (2).png>)
```

실제 파일 `public/images/sessions/aws (2).png`도 저장소에 반영·배포되어야 합니다. 코드 블록은 표시되지만 언어별 구문 색상과 LaTeX 수식 렌더링은 현재 지원하지 않습니다.
