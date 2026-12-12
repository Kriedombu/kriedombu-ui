# LLM · 에이전트가 디자인 시스템 · 컴포넌트 세트 위에서 화면을 만들 때의 실패와, 안정성을 높인 개입 (2024-2026 연구 · 업계 보고)

> 조사일 2026-12-03. 이번 세션에서 직접 열어 확인한 출처와, 검색 결과 요약으로만 본 출처를 나눠 적었다.
> 「[검색 요약]」 표시는 원문을 열지 않고 검색 결과 요약에서 가져온 것이고, 「[주장]」은 측정 없이 업체가 말한 것이다.
> 맥락: React 19 / Next 16 디자인 시스템 패키지(Atomic Design · atoms→pages). 이 패키지를 쓰는 에이전트가 배치 조각(카드 · 칩 · 수치 그리드 · 얼럿)을 직접 만들고, 카드 안에 카드를 넣고, 테마 색을 덮어쓰는 문제.

## Q1. 화면 코드 생성 벤치마크(학술)가 보고한 실패 유형과 지표

### Takeaway
측정된 실패 가운데 가장 많은 것은 **공간 · 배치 실패**(크기 · 위치가 틀리거나 요소가 빠짐)다. 프레임워크 코드(React 등)를 만들게 하면 모델이 **재사용 컴포넌트를 거의 만들거나 쓰지 않는다**(DesignBench: React에서 평균 0.24%). 지표는 대부분 시각 유사도(CLIP · SSIM)이거나 MLLM 심판(MLLM-as-judge) 점수다. 「주어진 컴포넌트 세트를 맞게 썼는가」를 직접 측정하는 벤치마크는 찾지 못했다.

### Cited Findings
- **DesignBench**(arXiv 2506.06251, 2025-06): 표본 900개(생성 430 · 수정 359 · 고침 111). 프레임워크는 React · Vue · Angular · 순수 HTML/CSS이고, MLLM 9개(Claude-3.7 · GPT-4o · Gemini-2.0 · Llama · Pixtral · Qwen)를 쟀다. 지표는 CLIP · SSIM · 컴파일 성공률(CSR) · 수정 위치 유사도(CMLS, AST 연산의 Jaccard) · 수정 내용 유사도(CMCS, CodeBLEU 기반) · GPT-4o 심판 점수(0-10)다. 심판과 사람의 일치도는 수정 95.54% · 고침 91.89%, 주석자 사이 Kappa는 0.8648 / 0.8428 — [DesignBench](https://arxiv.org/html/2506.06251v3)
- DesignBench의 실패 분류. 생성 7종은 컴파일 오류 · **배치 무너짐(layout disorder)** · 요소 빠짐 · 속성 오류 4종(위치 · 색 · 글 · 크기)이다. 수정 · 고침은 각 6종으로 컴파일 오류 · 손대지 않음 · 엉뚱한 대상 · 틀린 수정 · 일부만 수정 · **불필요한 수정**이다. 초록은 「22종」이라고 하지만 본문에 나열된 것은 19종이고 논문은 이 차이를 설명하지 않는다 — [DesignBench](https://arxiv.org/html/2506.06251v3)
- DesignBench: 생성에서 가장 잦은 실패는 공간 실패(크기 · 빠진 요소 · 위치)이고, 수정 작업에서는 요청과 상관없는 코드까지 크게 다시 쓰는 과잉 수정(over-edit)이 흔하다 — [DesignBench (검색 요약)](https://www.alphaxiv.org/abs/2506.06251) [검색 요약]
- DesignBench 표 9 **재사용 컴포넌트 사용률**(평균): React 0.24% · Vue 5% · Angular 19%. Claude-3.7은 0.23% / 6% / 38%, GPT-4o는 0.71% / 6.3% / 10%, Gemini-2.0은 0.7% / 0.23% / 41%였다. 여러 모델이 React에서 0%였다 — [DesignBench](https://arxiv.org/html/2506.06251v3)
- DesignBench: 순수 HTML/CSS 성적이 가장 좋다(CLIP 0.72 이상 · 컴파일 100%). Angular가 가장 약하고(CSR 0.6867-0.7590, React · Vue는 0.83 이상), React의 대표 컴파일 오류에는 「Use Client Missing」이 있다. 모델이 UI 디자인 문제를 알아맞힌 정확도는 평균 0.2714, 컴파일 오류 고침 성공률은 0.53이었다 — [DesignBench](https://arxiv.org/html/2506.06251v3)
- DesignBench: 수정 · 고침 작업에서 **코드만 준 입력이 그림만 준 입력보다 나았다**(수정 8.40-8.43 대 7.37-7.67, 고침 6.53-6.70 대 5.47-5.81). 코드와 그림을 함께 줘도 거의 나아지지 않았고 조금 나빠지기도 했다. 수정 위치 알려 주기 · 문제를 명시하기 · 작업 쪼개기는 논의에서 권고만 했고 실험하지 않았다 — [DesignBench](https://arxiv.org/html/2506.06251v3)
- **ArtifactsBench**(arXiv 2507.04952, 2025-07): 작업 1,825개. 결과물을 그린 뒤 시간 순 화면 그림(temporal screenshots)을 찍고, MLLM 심판이 작업마다 다른 세부 점검 목록(checklist)으로 채점한다. WebDev Arena 순위와 94.4% 일치하고 전문가와의 쌍 비교 일치는 90% 이상이다. 30개 넘는 LLM을 쟀고, 「범용 모델이 특화 모델보다 나은 경우가 많다」고 보고한다 — [ArtifactsBench](https://arxiv.org/abs/2507.04952)
- **FrontendBench**: 프롬프트-테스트 쌍 148개 · 복잡도 5단계 · Puppeteer 단위 테스트로 채점한다. **WebGen-Bench**는 브라우저에서 돌리는 테스트와 겉모습 평가를 함께 쓴다. 두 벤치마크의 실패 유형별 분석은 이번에 확인하지 못했다 — [검색 요약](https://arxiv.org/pdf/2510.15306) [검색 요약]
- **CANVAS**(arXiv 2511.20737, 2025-11): 도구 기반 UI 디자인 과제 598개(디자인 복제 · 디자인 수정). 컴포넌트 단위로 정답 디자인과 비교한다 — [CANVAS](https://arxiv.org/html/2511.20737) [검색 요약]
- **WebGen-V Bench**(arXiv 2510.15306, 2025-10): 웹 생성의 시각 디자인을 높이려고 「구조화 표현」과 섹션별 평가(section-wise evaluation)를 쓴다. 이번에는 PDF 본문을 읽지 못해 수치를 확인하지 못했다 — [WebGen-V](https://arxiv.org/pdf/2510.15306)

### Inferences
- 「에이전트가 카드 · 칩 · 수치 그리드를 직접 다시 만든다」는 현상은 DesignBench의 재사용 컴포넌트 사용률 0.24%(React)와 같은 방향이다. 모델의 기본 습관은 컴포넌트를 import하는 것이 아니라 그 자리에서 마크업을 펼쳐 쓰는 것이다. 다만 DesignBench가 측정한 것은 「모델이 스스로 컴포넌트로 나누는가」이지, 「주어진 컴포넌트 세트를 쓰는가」가 아니다.
- 가장 잦은 실패가 배치 · 공간이라는 점은 여러 벤치마크에서 같다. 그러니 색 · 모양 검사보다 배치 구조 검사의 효과가 클 것으로 보인다(추정).
- 「과잉 수정」 실패를 보면 고칠 위치를 좁혀 주는 장치(수정 위치 · 작은 편집 전용 경로)가 효과가 있을 것으로 보인다. v0의 Quick Edit 모델도 같은 착상이다(Q4).

### Gaps
- Design2Code(arXiv 2403.03163) · Interaction2Code(arXiv 2411.03292) · WebCode2M(arXiv 2404.06369) · Sketch2Code(arXiv 2410.13648) · UICrit(arXiv 2407.08850)의 세부 수치는 이번 세션에서 원문을 열지 못해 적지 않았다. Design2Code는 「요소 빠짐 · 배치 위치 오류가 주된 실패이고 자기 수정 프롬프트(self-revision)의 이득은 작다」고 보고한 것으로 기억하지만, 원문으로 확인하지 못했다.
- 이름 있는 디자인 시스템(Material · Radix · shadcn 등)을 주고 「컴포넌트 API를 맞게 썼는가 · 속성(props)을 지어냈는가 · 중첩 규칙을 지켰는가」를 측정하는 학술 벤치마크는 찾지 못했다. 검색 결과는 블로그 · 업체 글뿐이었다.
- 2026년 번호(2601 이후) 논문(SchemaGUI 2608.22390 · TaoD2C-Bench 2610.10374 · Design Creativity Bench 2610.11539 · AlignUI 2601.17614)은 제목만 확인하고 내용은 읽지 못했다. SchemaGUI(「스키마 기반 · 통제 가능한 GUI 생성 평가」)와 TaoD2C-Bench(「시각 충실도를 넘는 산업용 UI 코드 생성」)가 이 주제에 가장 가까워 보인다 — [SchemaGUI](https://arxiv.org/pdf/2608.22390) · [TaoD2C-Bench](https://arxiv.org/pdf/2610.10374)

## Q2. 배치를 의식한 생성 · 중간 표현(IR) · DSL · UI 문법 논문

### Takeaway
**배치 트리를 먼저 만들고 그다음 코드를 채우는** 계층 방식(DCGen · LayoutCoder · UICopilot)이 한 번에 만드는 방식보다 시각 유사도를 재현 가능하게 올린다. 이득 크기는 CLIP 기준 약 4-15%이고, 화면 그림을 코드로 바꾸는(screenshot-to-code) 과제에서 측정한 것이다. 「UI 문법」의 근거는 예비 · 정성적이다.

### Cited Findings
- **DCGen**(분할 정복, arXiv 2406.16386 · ACM 게재 doi 10.1145/3729364): 화면 그림을 재귀로 조각내 조각마다 코드를 만들고 다시 합친다. 직접 프롬프트보다 시각 유사도(CLIP)가 15% 좋아졌다고 보고한다 — [DCGen arXiv](https://arxiv.org/html/2406.16386v3) · [ACM](https://dl.acm.org/doi/10.1145/3729364) · [GitHub](https://github.com/WebPAI/DCGen) [검색 요약]
- **LayoutCoder**(arXiv 2506.10376, ISSTA 2025): 요소 관계 구성(비슷한 구조끼리 묶기) → **UI 배치 트리** 해석 → 배치를 보존하는 코드 합치기의 3단계다. 자체 데이터셋 Snap2Code(실제 웹사이트 350개, 본 것 / 못 본 것으로 나눠 데이터 누출을 줄임)와 Design2Code에서 쟀고, 가장 좋은 기준선보다 BLEU +10.14% · CLIP +3.95%(데이터셋 평균)였다 — [LayoutCoder](https://arxiv.org/abs/2506.10376)
- LayoutCoder 쪽은 DCGen처럼 MLLM에게 합치기를 맡기면 복잡한 배치에서 무너진다고 비판하고, 트리의 배치 관계대로 잎 노드 코드를 합친다 — [검색 요약](https://arxiv.org/pdf/2506.10376) [검색 요약]
- **UICopilot**: 거친 HTML 계층 예측과 세부 코드 생성을 떼어 낸다(계층 생성) — [검색 요약](https://www.researchgate.net/publication/392855503_Divide-and-Conquer_Generating_UI_Code_from_Screenshots) [검색 요약]
- 2026년 image-to-code 개관 논문은 「거친 계층 구조를 먼저 복원한 뒤 세부 코드를 만드는 것」을 주된 접근으로 꼽는다. 따로 한 논문은 분해 방식에 약점이 있다고 지적한다 — 분할 · 계층 예측 · 컴포지션에 중간 의존이 생겨 초기 구조 오류가 뒤로 번진다 — [Image-to-Code 개관 arXiv 2611.18575](https://arxiv.org/pdf/2611.18575) · [From Visual Widgets to UI Code arXiv 2608.12611](https://arxiv.org/pdf/2608.12611) [검색 요약]
- **UI 문법**(Lu 등, arXiv 2310.15455, ICML 2023 AI&HCI 워크숍 입장 논문): 화면의 계층 구조를 문법으로 나타내 LLM 생성을 이끌고 설명 · 통제 가능성을 높이자고 제안한다. GPT-4 컨텍스트 내 학습(in-context learning)으로 실험했고, 예비 비교에서 「일부 측면에서」 나아졌다고만 하고 수치는 내지 않았다 — [UI Grammar](https://arxiv.org/abs/2310.15455)
- **Google A2UI**(2025): 에이전트가 코드가 아니라 **선언형 JSON**을 보내고, 클라이언트는 미리 승인한 컴포넌트 목록(catalog)에 있는 것만 그린다. 컴포넌트마다 JSON Schema로 속성을 선언해 모델 출력을 검증하고, SDK가 목록에서 추론용 문법 규칙(grammar)을 만든다. 기본 목록은 범용 기본 컴포넌트 18개이고, 실제 앱 대부분은 자기 목록을 정의한다고 한다. 평가 수치는 없다 — [Google Developers Blog](https://developers.googleblog.com/introducing-a2ui-an-open-project-for-agent-driven-interfaces/) · [a2ui.org 개요](https://a2ui.org/concepts/overview/) · [A2UI × CopilotKit](https://developers.googleblog.com/build-generative-ui-apps-with-a2ui-copilotkit-agents/) [검색 요약]
- 오픈소스 생성 UI 도구들(Hashbrown · GenUIKit 등)은 「모델이 앱에 이미 있는 컴포넌트 가운데에서 고르게 하고, 컴포넌트 이름이 등록됐는지와 속성이 스키마에 맞는지를 그리기 전에 검증」하는 패턴을 쓴다. Hashbrown은 스키마와 컴포넌트 속성 타입이 어긋나면 편집기와 빌드에서 오류가 난다고 적는다. 측정치는 없다 — [Hashbrown docs](https://hashbrown.dev/docs/react/concept/components) · [GenUIKit (DEV)](https://dev.to/mohammad_ashrafian/from-llm-json-to-real-ui-building-safer-ai-interfaces-with-genuikit-3mkb) [주장]
- 깊게 중첩된 JSX 생성은 AST가 깊을수록 모델의 기억(attention recall)이 떨어져 약하다는 의견 글이 있다. 벤치마크 근거는 없다 — [DEV 의견 글](https://dev.to/wisethewizard/why-asking-llms-to-generate-reactnested-code-is-a-dead-end-for-agent-ui-2821) [주장]

### Inferences
- 계층 · IR 방식의 측정된 이득은 모두 **화면 그림을 코드로 바꾸는** 과제에서 나왔다. 「글로 된 요구 → 디자인 시스템 컴포넌트 컴포지션」에 그대로 옮겨진다는 직접 증거는 없다(추정).
- A2UI의 「승인된 목록 + 스키마 검증 + 문법 제약」 구조는 「카드 안 카드」 · 「테마 색 덮어쓰기」를 생성 단계에서 막을 수 있는 설계다. 하지만 효과를 측정한 자료는 없다.
- 분해 방식의 약점(앞 단계 구조 오류가 번짐)을 보면, 배치 트리를 쓸 때 트리 자체를 검사하는 단계(정적 검사)가 따로 필요해 보인다(추정).

### Gaps
- LayoutGPT(arXiv 2305.15393, NeurIPS 2023 — CSS 형식 배치 프로그램)와 제약 기반 배치 생성 논문은 2023년이라 이번 범위(2024-2026) 밖이고, 원문을 확인하지 않았다.
- A2UI · JSON 생성 UI 방식이 자유 JSX 생성보다 오류율이 낮다는 측정 비교는 찾지 못했다.

## Q3. 여러 에이전트 · 계획 후 컴포지션 · 화면 그림 자기 비평 고리

### Takeaway
**그린 결과를 보고 고치는 고리**(렌더러를 고리 안에 둠)가 시각 충실도를 높인다는 논문이 여럿 있다. 다만 DesignBench는 MLLM이 UI 문제를 알아맞히는 정확도가 약 27%에 그친다고 했고, 코드와 그림을 함께 줘도 이득이 거의 없었다. 그래서 비평의 질 자체가 병목이다. 점검 목록(rubric)으로 비평을 구조화하면 나아진다는 결과가 있다.

### Cited Findings
- **UICrit**(Duan 등, UIST 2024, arXiv 2407.08850): 화면 영역에 묶인 사람 UI 비평 데이터셋이다. few-shot과 시각 프롬프트로 LLM의 UI 피드백이 55% 나아졌다고 보고한다. 비평 생성 → 영역(bounding box) 짚기의 2단 사슬이다 — [UICrit arXiv](https://arxiv.org/html/2407.08850v2) · [UIST PDF](https://people.eecs.berkeley.edu/~bjoern/papers/duan-uicrit-uist2024.pdf) [검색 요약]
- **반복 정제 디자인 비평**(arXiv 2412.16829): UICrit을 넓혀 비평 글과 영역 위치를 되풀이해 다듬는다. 코드 생성 고리가 아니라 비평 방법이다 — [arXiv 2412.16829](https://arxiv.org/html/2412.16829) [검색 요약]
- **ReLook**(arXiv 2510.11498): 렌더러를 고리 안에 둔 웹 코딩 에이전트를 강화학습으로 훈련하고, 정제 단계마다 찍은 화면 그림으로 보상한다 — [ReLook](https://arxiv.org/pdf/2510.11498) [검색 요약]
- **Vision-Guided Iterative Refinement**(arXiv 2604.05839): VLM 비평가가 그린 페이지를 보고 피드백하면 코드 생성 모델 셋 모두에서 시각 충실도가 높아졌다고 보고한다 — [arXiv 2604.05839](https://arxiv.org/pdf/2604.05839) [검색 요약 · 수치 미확인]
- **RubSE**(arXiv 2608.24138): 생성 코드를 그려 목표 그림과 비교하고, 유형이 붙은 점검 목록(typed rubrics)으로 시각 차이를 구조화한 고침 컨텍스트로 바꿔 여러 회차 돈다 — [RubSE](https://arxiv.org/html/2608.24138v1) [검색 요약]
- **Designer feedback으로 UI 생성 모델 개선**(Wu 등, arXiv 2509.16779): 디자이너 피드백으로 UI 생성 모델을 개선한다. UICoder(Wu 등, 2024)는 자동 피드백(컴파일러 · 시각 모델)으로 UI 코드 생성 LLM을 미세조정했다고 다른 논문들이 인용한다 — [arXiv 2509.16779](https://arxiv.org/pdf/2509.16779) [검색 요약 · 본문 미확인]
- DesignBench: MLLM이 UI 디자인 문제를 알아맞히는 평균 정확도는 0.2714였다. 코드+그림 입력은 코드만 준 것보다 이득이 없거나 조금 나빴다 — [DesignBench](https://arxiv.org/html/2506.06251v3)
- ArtifactsBench는 시간 순 화면 그림과 작업별 점검 목록으로 MLLM 심판을 이끌어 사람 선호와 94.4% 순위가 일치했다. 「점검 목록으로 이끄는 화면 그림 판정」이 믿을 만한 평가 신호가 될 수 있다는 증거다 — [ArtifactsBench](https://arxiv.org/abs/2507.04952)

### Inferences
- 화면 그림 비평은 **자유 서술**보다 **정해진 점검 목록**(예: 「카드 안에 카드가 있는가」 · 「테마 밖 색이 쓰였는가」)으로 돌릴 때 믿을 만하다는 쪽으로 증거가 모인다(ArtifactsBench · RubSE · UICrit). 다만 이 레포의 문제 대부분(카드 중첩 · 색 덮어쓰기 · 직접 만든 배치 조각)은 **그림 없이 코드 · DOM 정적 검사로 결정적으로 잡을 수 있는** 패턴이다. 그러니 그림 비평은 보조로 두는 편이 맞아 보인다(추정).
- 「계획 → 배치 → 컴포넌트」 다단계 여러 에이전트 방식을 텍스트-to-UI에서 측정한 논문은 이번에 찾지 못했다. 근거는 그림-to-코드 분해 방식(Q2)에서 나온 것뿐이다.

### Gaps
- Interaction2Code · Sketch2Code의 대화형 피드백 결과는 원문을 확인하지 못했다.
- 2026년 번호 논문(ReLook 이후 2604 · 2608 · 2611)의 수치는 검색 요약만 봤고, 본문 수치를 확인하지 못했다.
- 여러 에이전트(planner / layout / component 역할 분리)를 하나의 에이전트와 통제 비교한 연구는 찾지 못했다.

## Q4. 업계 보고: v0 · Figma Make · Builder.io · A2UI · Anthropic · 기타

### Takeaway
업계에서 **측정치를 낸 곳은 사실상 Vercel v0뿐**이고, 그것도 「오류 없는 생성률」(컴파일 · 가져오기(import) · 의존성)이지 배치 · 컴포지션의 질이 아니다. 디자인 시스템 연동(v0 Design Systems · Figma Make kits · Builder 컴포넌트 매핑 · MCP)은 모두 「컨텍스트 주입 + 지침 파일」 방식이고, 효과는 정성적 주장이다.

### Cited Findings
- **v0 composite model**(Vercel, 2025-06-01): 사전처리(시스템 프롬프트 · 오래된 대화 요약 · 문서 · **UI 예시** · 프로젝트 소스 검색) → 최전선 기반 모델(v0-1.5-md = Sonnet 4) → 작은 편집 전용 Quick Edit 모델 → 생성 중 · 생성 뒤 AutoFix 모델(`vercel-autofixer-01`, Fireworks RFT) + 린터 순서다 — [Vercel blog](https://vercel.com/blog/v0-composite-model-family)
- 같은 글의 「오류 없는 생성률」: v0-1.5-md 93.87% · v0-1.5-lg 89.80% · claude-4-opus 78.43% · claude-4-sonnet 64.71% · gemini-2.5-pro 58.82% · gpt-4.1 58.82%. autofixer-01은 86.14%로 gpt-4o-mini · gemini-2.5-flash와 비슷하고 10-40배 빠르다. **평가 세트 이름 · 표본 수는 밝히지 않았고**, 디자인 시스템 · 배치 질은 측정하지 않았다 — [Vercel blog](https://vercel.com/blog/v0-composite-model-family)
- **How we made v0 an effective coding agent**(Vercel, 2026-01-07): 생성 코드에 오류가 「최대 10% 확률로」 생긴다. 고친 것은 가져오기 오류 · 없는 lucide 아이콘(임베딩 검색으로 가까운 아이콘으로 바꿈, 100ms 안) · 낡은 AI SDK API(의도를 알아채 버전 안내 주입) · 빠진 Provider(QueryClientProvider) · package.json 의존성 빠짐이다. 방법은 AST 결정적 고침 + 작은 미세조정 모델(250ms 안)이고, 「성공률 두 자리 수 증가」라고 하지만 기준선 수치는 없다. **배치 실패와 디자인 시스템은 다루지 않는다** — [Vercel blog](https://vercel.com/blog/how-we-made-v0-an-effective-coding-agent)
- v0 디자인 시스템: shadcn registry는 「디자인 시스템의 컨텍스트를 AI 모델에 전달하는 배포 규격」이었고, 지금은 legacy다. Design Systems 2.0은 GitHub 레포 · npm 패키지 · Storybook · Figma 프레임을 가져온다 — [v0 docs: design systems](https://v0.app/docs/design-systems) · [legacy](https://v0.app/docs/design-systems-legacy) · [AI-powered prototyping with design systems](https://vercel.com/blog/ai-powered-prototyping-with-design-systems) [검색 요약]
- Vercel 커뮤니티 세션 제목은 「Why design systems are at odds with LLMs」 — [Vercel community](https://community.vercel.com/live/community-session-why-design-systems-are-at-odds-with-llms/11919.md) [제목만 확인]
- **Figma Make kits**(Schema 2025 발표): React 디자인 시스템 npm 패키지나 Figma 라이브러리의 스타일 · 변수를 kit으로 묶는다. Figma는 `Guidelines.md` 지침이 「Make kit을 써서 질 높고 믿을 만한 출력을 내는 데 결정적」이라고 하고 자동 생성 후 검토를 권한다. 첫 `Guidelines.md` 말고 다른 지침 파일은 정해진 순서로 읽지 않는다. 패키지는 Vite로 빌드돼야 하고 워크스페이스 의존성은 빼야 한다 — [Figma help: bring your design system package](https://help.figma.com/hc/articles/43602872461079) · [Schema 2025 recap](https://www.figma.com/blog/schema-2025-design-systems-recap/)
- Figma 포럼 사용자 보고: Make가 라이브러리 컴포넌트 대신 일반 컴포넌트를 끌어 쓰고, 「no components were extracted from this library」 오류가 난다. 사용자 글이고 검증되지 않았다 — [Figma forum: not using my library components](https://forum.figma.com/suggest-a-feature-11/figma-make-not-using-my-library-components-42235/index2.html) · [forum: no components extracted](https://forum.figma.com/report-a-problem-6/make-kit-no-components-were-extracted-from-this-library-54140) [사용자 보고]
- **Builder.io Visual Copilot**: Figma 컴포넌트를 코드 컴포넌트에 잇는 「컴포넌트 매핑」이 있다. 기본 매핑 정확도 약 70% · 브랜드 색 · 글꼴 적용 약 90%라는 수치는 제3자 비교 · 사용자 후기에서 나온 것으로 검증되지 않았다 — [Builder blog: Visual Copilot 1.0](https://www.builder.io/blog/visual-copilot) · [AlterSquare 비교](https://altersquare.io/blog/figma-to-code-top-design-to-code-tools-compare-real-component-work) [주장 · 검증 안 됨]
- **Anthropic 「Improving frontend design through Skills」**(2025-11-12): 실패 유형으로 「분포 수렴(distributional convergence)」을 든다 — 안내가 없으면 확률이 높은 가운데로 표본을 뽑아 Inter 글꼴 · 흰 바탕 보라 그라데이션 · 최소 모션으로 모인다. 개입은 재사용 가능한 skill(글꼴 · 색과 테마 · 모션 · 배경 지침)이고, 「일관성을 위해 CSS 변수를 써라」 · 「skill에 회사 디자인 시스템과 컴포넌트 패턴을 담을 수 있다」고 적는다. **측정 평가는 없고** 화면 스크린샷 비교만 있다 — [Claude blog](https://claude.com/blog/improving-frontend-design-through-skills)
- 같은 skill이 2026-06에 다시 쓰였고 새 버전은 이전 버전과 중심 주장이 반대라는 제3자 보고가 있다. 검증하지 못했다 — [DEV](https://dev.to/kenimo49/anthropic-rewrote-frontend-design-skill-3-ai-design-cliches-named-with-hex-codes-22m4) [검증 안 됨]
- **Uber**: 디자인 시스템 팀이 에이전트 + Figma Console MCP로 컴포넌트 명세서를 문서 템플릿에 맞춰 「몇 주 → 몇 분」으로 만든다. UI 컴포지션이 아니라 명세 문서 생성 사례다 — [Uber blog](https://www.uber.com/en-BG/blog/automate-design-specs) [검색 요약]
- MCP 도구: Storybook MCP(10.3, React — 컴포넌트 · 속성 타입 · 쓰는 예를 조회하고 컴포넌트 · 접근성 테스트를 돌림) · Figma Dev Mode MCP(2025-06) · shadcn MCP. 업체 글은 「MCP 컨텍스트가 없으면 에이전트가 없는 변형을 지어낸다」고 한다. 반대로 「MCP는 구조화된 정보 조회를 잘 풀지만 그것만으로 화면 질을 풀지는 못한다」는 지적도 있다. 모두 측정치가 없다 — [setproduct](https://www.setproduct.com/blog/agent-ui-vocabulary-design-system) · [DEV: inventing component props](https://dev.to/ozzy_design/your-ai-keeps-inventing-component-props-give-it-your-design-system-over-mcp-1mli) · [headway: DESIGN.md vs MCP](https://www.headway.io/blog/designmd-vs-design-system-mcp) [주장]

### Inferences
- 업계가 **측정으로** 보인 개입은 「생성 뒤 결정적 고침(AST) + 작은 고침 모델 + 린터」뿐이다(v0). 대상도 컴파일 · 가져오기 계층이다. 이것을 배치 · 컴포지션 규칙(카드 중첩 · 테마 색 덮어쓰기 · 직접 만든 배치 조각)으로 넓히는 것이 가장 근거에 가까운 일반화다. 규칙을 AST · 린트 검사로 만들어 생성 뒤 자동으로 돌리는 방식이다(추정).
- Figma · v0 · Anthropic 모두 「지침 파일(Guidelines.md · skill · 시스템 프롬프트) + 예시 검색」을 주 장치로 쓰지만, 그 효과를 측정한 수치는 공개하지 않았다.
- Google Stitch(옛 Galileo AI) · Uizard · Lovable · Bolt · OpenAI 프론트엔드 지침은 이번 조사에서 1차 자료를 찾지 못했다(Gaps).

### Gaps
- Google Stitch · Uizard · Lovable · Bolt의 디자인 시스템 · 배치 관련 공식 엔지니어링 글을 찾지 못했다.
- OpenAI의 프론트엔드 생성 지침(예: GPT-5 프론트엔드 가이드)은 이번에 확인하지 못했다.
- v0 Design Systems 2.0이 출력 일관성을 얼마나 올렸는지 수치는 공개된 것이 없다.
- 회사 내부 디자인 시스템에서 에이전트가 화면을 구성하는 대규모 사례(측정 포함)는 Uber(명세 문서) 말고는 찾지 못했다.

## Q5. 원자(atoms) 대신 상위 템플릿 · 패턴(templates / patterns)을 주면 일관성이 오르는가 · 계층 중간 표현의 증거

### Takeaway
**「atoms 대신 상위 패턴을 주면 일관성이 오른다」를 직접 통제 실험한 2024-2026 연구는 찾지 못했다.** 간접 증거는 셋이다. (1) 모델은 스스로 컴포넌트를 거의 재사용하지 않는다(DesignBench). (2) 배치 트리 · 분해를 먼저 고정하면 시각 충실도가 3.95-15% 오른다(LayoutCoder · DCGen). (3) 업계는 「승인된 컴포넌트 목록 + 스키마 검증」(A2UI · 생성 UI 도구)으로 생성 공간 자체를 좁힌다. 모두 같은 방향을 가리키지만, 이 레포 상황(텍스트 요구 → 디자인 시스템 컴포지션)에서 측정한 것은 없다.

### Cited Findings
- 모델이 스스로 재사용 컴포넌트를 쓰는 비율: React 0.24% · Vue 5% · Angular 19% — [DesignBench](https://arxiv.org/html/2506.06251v3)
- 배치 트리로 이끈 생성: BLEU +10.14% · CLIP +3.95%(최고 기준선 대비) — [LayoutCoder](https://arxiv.org/abs/2506.10376)
- 분할 정복 생성: CLIP +15%(직접 프롬프트 대비) — [DCGen](https://arxiv.org/html/2406.16386v3) [검색 요약]
- 분해 방식은 앞 단계 구조 오류가 뒤로 번지는 약점이 있다 — [arXiv 2608.12611](https://arxiv.org/pdf/2608.12611) [검색 요약]
- UI 문법(계층 구조 표현)이 생성을 「일부 측면에서」 낫게 한다는 예비 결과뿐이고 수치는 없다 — [UI Grammar](https://arxiv.org/abs/2310.15455)
- A2UI: 승인된 목록에 없는 컴포넌트는 요청할 수 없고, 속성은 JSON Schema로 검증하며, 목록에서 문법을 만든다. 실제 앱 대부분은 기본 18개가 아니라 자기 목록(더 높은 수준의 도메인 컴포넌트)을 정의한다 — [a2ui.org](https://a2ui.org/concepts/overview/) · [Google Developers Blog](https://developers.googleblog.com/build-generative-ui-apps-with-a2ui-copilotkit-agents/) [검색 요약]
- 같은 설계 목표 · 같은 UI 원형(archetype)에서 영역만 바꾼 디자인 요청 쌍으로 LLM 생성 UI의 다양성을 측정하는 벤치마크가 있다(Design Creativity Bench). 원형 단위가 평가 단위로 쓰인다는 신호다 — [arXiv 2610.11539](https://arxiv.org/pdf/2610.11539) [제목 · 요약만]
- Anthropic: 안내가 없으면 출력이 확률 높은 가운데로 모인다(분포 수렴). 재사용 가능한 지침(skill)이 출력을 바꾼다 — 정성적 — [Claude blog](https://claude.com/blog/improving-frontend-design-through-skills)

### Inferences
- 이 레포의 증상(배치 조각을 직접 만듦 · 카드 중첩 · 색 덮어쓰기)은 DesignBench의 「재사용 거의 없음」, Anthropic의 「분포 수렴」(흔한 패턴 = 카드 · 그라데이션으로 모임)과 맞아떨어진다. 증거로 보아 지침만으로는 약하다. **생성 공간을 좁히는 장치**(상위 패턴 컴포넌트 제공 + 등록 목록 밖 사용 · 테마 밖 색 · 중첩 규칙의 정적 검사)와 **생성 뒤 결정적 고침 · 검사**(v0 방식)를 함께 쓰는 쪽이 근거에 가장 가깝다(추정).
- 상위 패턴(templates · organisms)을 주는 것은 LayoutCoder · DCGen의 「배치 트리를 먼저 고정」과 같은 효과를 노리는 셈이다. 그 연구들의 이득(약 4-15%)은 그림-to-코드에서 측정한 것이라 크기를 그대로 옮길 수는 없다(추정).
- 계층 IR 방식에는 「구조 오류가 번지는」 약점이 있다. 그러니 상위 패턴을 쓰더라도 패턴 선택 · 조합 단계를 검사하는 장치가 필요하다(추정).

### Gaps
- 「atoms만 준 조건 대 templates · patterns까지 준 조건」을 통제해서 일관성(컴포넌트 재사용률 · 규칙 위반 수 · 시각 일관성)을 측정한 연구는 찾지 못했다. 이것이 이번 조사에서 가장 큰 빈칸이다.
- 텍스트 요구 → 배치 트리 / 와이어프레임 JSON / DSL → 코드 파이프라인을 직접 코드 생성과 비교한 2024-2026 측정 연구는 찾지 못했다(A2UI 등은 설계 문서이고 측정이 없다).
- 이번 조사는 도구 호출 약 20회로 마쳤다. 2026년 번호 논문 여럿(SchemaGUI · TaoD2C-Bench · WebDesignIter 2607.10621 · VISTA 2605.26144 · Asuka-Bench 2606.05920 · LiveWorkspace 2611.12112)은 제목만 확인했고, 이 빈칸을 메울 수 있을지 확인하지 못했다 — [WebDesignIter](https://arxiv.org/pdf/2607.10621) · [VISTA](https://arxiv.org/pdf/2605.26144) · [Asuka-Bench](https://arxiv.org/pdf/2606.05920) · [LiveWorkspace](https://arxiv.org/pdf/2611.12112)
