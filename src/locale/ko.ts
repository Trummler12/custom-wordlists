import type { LocaleDict } from "./index";

/** Korean UI strings. Machine-written and unreviewed by a native speaker — see
 *  the proofreading note in CONTRIBUTING.md.
 *
 *  Korean marks no plural, so the counters that other locales branch on read the
 *  same at one as at many. Where a particle would depend on the preceding sound,
 *  the phrasing avoids one — an inserted language name can end either way. */
export const ko: LocaleDict = {
  header: {
    // The link sits between the two halves, and Korean puts it first.
    taglineBefore: "",
    taglineAfter: "와 같은 단어 게임을 위한 나만의 단어 목록을 만들어 보세요.",
  },
  tree: {
    topics: "주제",
    loading: "주제를 불러오는 중…",
    loadError: (message) => `주제를 불러오지 못했습니다: ${message}`,
    empty: "아직 사용할 수 있는 주제가 없습니다.",
    toggle: (expanded, title) => `${title} ${expanded ? "접기" : "펼치기"}`,
    loadingShort: "불러오는 중…",
    wordsOf: (selected, total) => `${total}개 중 ${selected}개 단어`,
    duplicatesRemoved: (count) => `중복 ${count}개를 제거했습니다`,
    incompleteTopic: (url) => `이 주제는 미완성으로 표시되어 있습니다.{br}[빠진 것을 채우는 데 힘을 보태 주세요](${url})`,
    plannedTopic: (url) => `이 주제는 예정되어 있지만 아직 준비되지 않았습니다.{br}[데이터 준비에 힘을 보태 주세요](${url})`,
    incompleteCategory: (url) =>
      `이 카테고리에는 미완성으로 표시된 주제가 있습니다.{br}[빠진 것을 채우는 데 힘을 보태 주세요](${url})`,
    plannedCategory: (url) =>
      `이 카테고리에는 아직 준비되지 않은 예정 주제가 있습니다.{br}[데이터 준비에 힘을 보태 주세요](${url})`,
    plannedUnselectable: "예정된 주제는 아직 선택할 수 없습니다",
  },
  names: {
    form: { pref: "선호", short: "짧게", long: "길게", both: "둘 다", all: "모두" },
    formLabel: (group) => `${group}의 이름 형식`,
    formHint: {
      short: "짧은 이름 우선",
      long: "전체/공식 이름 우선",
      both: "짧은 이름과 전체 이름 모두 사용",
      pref: "기본 레이블만 사용",
      all: "사용 가능한 모든 표기 사용",
    },
  },
  fame: {
    depthLabel: (group) => `${group}의 인지도 단계`,
    valueText: (depth, total) => `${total}단계 중 상위 ${depth}단계`,
    groupsDefined: (count) => `정의된 인지도 그룹: ${count}`,
    none: "아직 정의된 인지도 그룹이 없습니다. 하단의 Contribution Guide에서 제안할 수 있습니다.",
    selected: "선택됨:",
    mostlySelected: "대부분 선택됨:",
    stored: (body) => `(저장됨: ${body})`,
    toggle: (shown) =>
      shown ? "이 목록의 인지도 슬라이더 숨기기" : "이 목록의 인지도 슬라이더 표시",
    toggleAll: (allShown) =>
      allShown ? "이 인지도 슬라이더들 숨기기" : "이 인지도 슬라이더들 표시",
  },
  omitted: {
    label: "이 목록에서 빠진 항목",
    title: "이 목록에서 제외됨:",
    toggle: (omitted) => (omitted ? "켜면 목록에 포함합니다" : "켜면 제외합니다"),
    locked: "단어가 아니라 게임 데이터라서 추가할 수 없습니다.",
    upTo: (n) => `최대 ${n}개`,
    unknown: (n, primary, secondary) =>
      `원본 데이터에 ${primary}${secondary} 이름이 없는 항목 최대 ${n}개`,
    unknownHint: (omitted) =>
      omitted
        ? "켜면 유일하게 알려진 영어 이름으로 포함합니다."
        : "켜면 다시 제외합니다.",
    unknownTier: (tier, n) => `${tier}단계: ${n}개 해당`,
    tooLong: (n, maxLen) => `${maxLen}자를 넘는 이름 최대 ${n}개`,
    tooLongHint: (omitted) =>
      omitted
        ? "켜면 그래도 포함합니다. skribbl.io는 받지 않지만 다른 게임은 받을 수도 있습니다."
        : "켜면 다시 제외합니다.",
    helpAdd: (url) => ` ([빠진 것을 채우는 데 힘을 보태 주세요](${url}))`,
    tooShort: (n, minLen) => `${minLen}자 미만인 이름 최대 ${n}개`,
    tooShortHint: (omitted) =>
      omitted ? "켜면 그래도 포함합니다." : "켜면 다시 제외합니다.",
    separatorIn: (n, sep, removing) =>
      `선택한 구분자({code}${sep}{/code})를 ${removing ? "{i}포함하게 될{/i}" : "포함한"} 이름 최대 ${n}개`,
    separatorHint: (omitted, removing) =>
      omitted
        ? removing
          ? "켜면 구분자를 제거한 채로 유지합니다."
          : "켜면 그래도 포함합니다. skribbl.io는 구분자에서 각 이름을 나눕니다."
        : removing
          ? "켜면 구분자를 제거하는 대신 제외합니다."
          : "켜면 다시 제외합니다.",
  },
  coverage: {
    label: "Geoguessr / 스트리트 뷰 지원",
    all: "모든 국가",
    withCoverage: "공식 지원 포함",
    reliable: "안정적 지원만",
  },
  languageType: {
    label: "포함할 언어 유형",
    base: "살아 있는 현대 언어",
    submillion: "사용자 100만 명 미만 언어도 포함",
    notRecommended: "가벼운 그림 그리기에는 부적합: 사용자 수에 비해 훨씬 덜 알려져 있습니다.",
    toggle: (included) =>
      included ? "선택됨: 목록에 포함되어 있습니다. 해제하면 제외됩니다." : "선택하면 목록에 추가됩니다.",
  },
  sovereignty: {
    label: "주권과 승인",
    wiki: "https://ko.wikipedia.org/wiki/미승인_국가_목록",
    axisRow: "법률상",
    axisCol: "사실상",
    cols: ["완전 독립", "부분 자치"],
    rows: ["보편적 승인", "폭넓은 승인", "부분적 승인", "미승인"],
    colDefs: [
      "국경·사법·군대·조세를 스스로 관장한다.",
      "고유의 법률과 의회를 갖지만 통화·국방·외교 등 핵심 권한은 다른 국가와 공유한다.",
    ],
    rowDefs: [
      "유엔 회원국으로, 사실상 모든 나라가 승인한다.",
      "다수의 유엔 회원국이 승인하나 일부 반대가 있다.",
      "소수 국가만 승인하지만 사실상·인식상 존재감이 큰 경우가 많다.",
      "국제적으로 다른 주권 국가의 일부로 여겨진다.",
    ],
    regular: "일반 국가",
  },
  language: {
    label: (current) => `언어: ${current}`,
    unsupported: (language) => `${language}은(는) 아직 확인되지 않았습니다. 이 주제는 불완전할 수 있습니다.`,
    fallback: "번역이 없는 곳에는 영어가 사용됩니다.",
    usesEnglish: (primary, secondary) =>
      `${primary}${secondary}에서도 공식적으로 영어 이름을 사용합니다.`,
    variant: {
      romaji: "목록 항목에 로마자 사용",
      es419: "목록 항목에 라틴 아메리카 스페인어 사용",
    },
    variantNote: { romaji: "장음을 모음 반복으로 적는 헵번식(Moomoomiruku).{br}워프로 로마자는 지원하지 않습니다. 공식 표기(Batafurii가 아니라 Butterfree)와 충돌하기 때문입니다.{br}이 문제와 그로부터 생기는 문제들의 해결은 현재 범위를 벗어납니다." },
    generatedRomaji:
      "이 로마자는 일본어 이름에서 자동 생성했습니다. 실제 표기와 다르면 언제든 [알려주세요](https://github.com/Trummler12/custom-wordlists/issues/new)!",
    variantDiffers: (n) => `${n}개 항목의 표기가 다릅니다`,
    variantShowList: "어떤 항목인지 보기",
    panelTitle: "언어 설정",
    slot: { primary: "기본:", interface: "인터페이스:", fallback: "인터페이스 대체:" },
    slotHint: {
      primary: "목록 항목의 기본 언어이며, 다른 언어 설정 대부분의 기본값이기도 합니다.",
      interface: "인터페이스에 쓰이는 언어입니다.",
      fallback: "인터페이스 언어에 번역이 없는 곳에 사용됩니다.{br}여기에도 없으면 영어가 사용됩니다.",
    },
    followPrimary: "{i}기본{/i}",
    showSecondaryBefore: "", showSecondaryAfter: "항목을 사용하는 옵션 표시",
    showSecondaryHint:
      "예를 들어 국가 이름은 모국어로, 시리즈 캐릭터 이름은 선호하는 더빙 언어로 사용할 수 있습니다.",
    secondaryMoot: "이 스위치는 기본 언어와 보조 언어가 다를 때만 나타납니다.",
    flagType: "국기 유형:",
    flagTypes: { country: "국가", mixed: "혼합", linguistic: "언어" },
    useSecondary: (forced, secondary) =>
      forced ? "이 목록을 선택한 언어로 표시" : `이 목록의 ${secondary} 항목 사용`,
    useSecondaryAll: (allForced, secondary) =>
      allForced ? "이 목록들을 선택한 언어로 표시" : `이 목록들의 ${secondary} 항목 사용`,
  },
  settings: {
    label: "설정",
    reset: "선택 설정{br}초기화",
    resetConfirm: "다시 클릭하면 초기화",
    resetCancel: "취소",
    outputSeparator: "출력 구분자:",
    outputSeparatorHint:
      "skribbl.io는 구분자로 {code},{/code}만 받습니다. 다른 구분자는 복사되는 내용만 바꾸며, 출력 화면은 어느 쪽이든 똑같이 보입니다.",
    charLimits: "글자 수 제한:",
    minChars: "최소",
    maxChars: "최대",
    removeSeparator: (sep) => `이름에 있는 {code}${sep}{/code} 제거`,
    charMaxOver: (gameMax) => `skribbl.io는 이름 하나에 최대 ${gameMax}자까지 받습니다.`,
    scriptLimitsHint:
      "이 언어 고유의 문자로 쓴 이름에 대한 제한입니다. 한 글자가 대개 한 음절이나 한 단어 전체를 나타내기 때문입니다. 로마자 등 라틴 문자로 쓴 이름은 일반 제한을 따릅니다.",
    showTopicsBefore: "",
    showTopicsAfter: "주제 표시",
    showTopicsKind: { incomplete: "미완성", planned: "예정된", all: "모든" },
    showTopicsHint:
      "미완성 주제에는 아직 빠진 항목이 있습니다. 예정된 주제는 공지되었지만 아직 선택할 수 없습니다.",
  },
  output: {
    label: "결과",
    copy: "복사",
    copied: "복사했습니다",
    copyFailed: "복사하지 못했습니다",
    copyManual: "목록을 선택했습니다. 직접 복사해 주세요.",
    empty: "주제, 카테고리 또는 사용자 목록을 선택하면 출력이 생성됩니다.",
    generatedList: "생성된 단어 목록",
    words: "단어",
    chars: "글자",
    belowMin: (min) => `· skribbl 최소 개수(${min}) 미만`,
    overMax: "· 최대치 초과",
    overLong: (count, maxLen) => `${maxLen}자를 넘는 단어 ${count}개`,
    splitting: (count, sep) => `구분자 "${sep}"가 들어 있는 단어 ${count}개 (붙여넣을 때 나뉩니다)`,
  },
  footer: {
    repository: "GitHub 저장소",
    helpOut: "프로젝트를 돕고 싶으신가요? 하단의",
    // The guide itself is English only, so the link keeps its name.
    contributionGuide: "Contribution Guide",
    helpOutAfter: "를 확인해 보세요.",
  },
  coveragePage: {
    home: "메인 앱으로",
    topicLabel: "주제:",
    uiLanguage: "인터페이스 언어",
    title: "언어 커버리지",
    intro: "주제를 선택하면 각 항목에 대해 Wikidata가 어떤 언어의 레이블을 가지고 있는지 볼 수 있습니다.",
    lead: "이 주제의 내용은 [Wikidata](https://www.wikidata.org/wiki/Wikidata:Main_Page)에서 가져옵니다. 표는 각 항목이 어떤 언어의 레이블을 이미 가지고 있는지 보여 줍니다.",
    notesTitle: "돕는 방법",
    noteAdd: "첫 번째 열에서 항목을 열고, 로그인한 뒤 확실한 누락 레이블을 추가해 주세요.",
    noteLabelLister: "전혀 표시되지 않는 언어를 추가하려면 [Wikidata 환경 설정](https://www.wikidata.org/wiki/Special:Preferences#mw-prefsection-gadgets)으로 가서 가젯 탭에서 {i}labelLister{/i} 가젯을 켜세요. 그러면 각 항목에 「Labels list」(오른쪽 위 도구 아래)가 나타나 어떤 언어 코드든 받습니다.",
    noteProtected: "일부 Wikidata 항목은 보호되어 있어, 편집하려면 만든 지 4일 이상이고 편집 100회 이상인 계정이 필요합니다.",
    noteStale: "이 표는 수동 덤프에서 가져오므로, 여기에 표시된 커버리지는 Wikidata의 현재 상태보다 몇 주, 경우에 따라서는 몇 달까지 뒤처질 수 있습니다.",
    itemCount: (n) => `${n.toLocaleString("ko")}개 항목`,
    uiOnly: "UI 언어만",
    uiOnlyHint: "원본 데이터 덤프에는 skribbl.io가 지원하는 모든 언어와{br}사용자가 많은 몇몇 언어가 이미 포함되어 있습니다.{br}그래서 데이터는 이미 모든 예정 언어를 지원하지만,{br}인터페이스는 저희 메인테이너가 관리하다 보니 당연히 훨씬 뒤처져 있습니다.{br}또한 해당 언어를 다루는 주제가 거의 없는 상태에서{br}새 UI 언어를 추가하려 해도 별 의미가 없습니다.{br}하지만 돕는 사람이 많아질수록 새 언어가 더 빨리 승인됩니다!{br}=> 아래의 Contribution Guide도 편하게 확인해 보세요!",
    item: "항목",
    numeric: { population: "인구", area: "면적 (km{smaller sup}2{/smaller sup})", users: "사용자", atomicNumber: "원자 번호", wikipedias: "위키백과 수" },
    first: "첫 페이지",
    prev: "이전 페이지",
    next: "다음 페이지",
    last: "마지막 페이지",
    pageParts: (current, total) => [`${total} 페이지 중 `, `${current} 페이지`, ""],
    loading: (topic) => `${topic} 불러오는 중…`,
    loadError: (topic, message) => `${topic} 커버리지를 불러오지 못했습니다: ${message}`,
    pageJumpHint: (numeric) =>
      numeric
        ? `클릭: 페이지, (영어) 항목 이름 또는 "${numeric}" 값으로 이동`
        : "클릭: 페이지 또는 (영어) 항목 이름으로 이동",
    pageJumpInput: "페이지, 값 또는 항목 이름",
    pageNoNumeric: "이 표에는 숫자 열이 없습니다.",
  },
  tip: {
    unpin: "고정 해제",
  },
  custom: {
    title: "Custom",
    infoHint:
      "아래 입력란에 나만의 단어 목록을 추가할 수 있습니다.{br}" +
      "다음 규칙이 적용됩니다:{br}" +
      "- 모든 항목은 입력 전체에서 동일한 하나의 구분자로 구분합니다.{br}" +
      "- 구분자 자체가 들어 있는 항목은 피해 주세요.{br}" +
      "- 내용이 바뀔 때마다 가장 많이 쓰인 구분자가 자동으로 구분자로 인식됩니다.{br}" +
      "- skribbl.io는 문장 부호, 그 밖의 특수 문자, 앞뒤 공백을 무시합니다. 그중 일부는 여기에서 미리 정리됩니다.",
    separatorLabel: "구분자:",
    separatorPick: "구분자",
    internalDupes: (n) => `활성 Custom 목록 안의 중복 항목 ${n}개`,
    localDupes: (n) => `활성 Custom 목록들 사이의 중복 ${n}개`,
    globalDupes: (n) => `선택한 주제와의 중복 ${n}개`,
    dupesNote: "중복은 출력에서 하나만 남습니다.",
    dupesNoteSave: "목록 안의 중복은 저장할 때도 제거됩니다.",
    dupesSamples: {
      internal: "목록 안의 중복:",
      local: "활성 Custom 목록들 사이의 중복:",
      global: "선택한 주제와의 중복:",
    },
    fitToggle: "입력란을 전체 높이에 맞추기",
    fewerRows: "행 줄이기",
    moreRows: "행 늘리기",
    moreRowsOver: (steps) => `(내용 높이보다 ${steps}단계 위)`,
    clearHint: "Custom 입력란 비우기",
    clearConfirm: "Custom 입력란을 비우려고 합니다.",
    clearConfirmButton: "여기를 클릭해 확인",
    listsLabel: "저장된 목록",
    listsTitle: "저장된 Custom 목록",
    listsInfo:
      "Custom 목록은 로컬 저장소에 저장됩니다.{br}" +
      "브라우저마다 로컬 저장소가 따로 있으며,{br}" +
      "다른 브라우저나 기기와 공유되지 않습니다.{br}" +
      "Custom 목록을 다른 곳으로 옮기려면{br}" +
      "여기에서 내보낸 뒤 옮길 곳에서 가져오세요.{br}{br}" +
      "{b}중요{/b}: 큰 변경을 할 때마다 목록을 내보내고 " +
      "그 파일을 백업으로 보관하세요. 브라우저의 여러 동작으로 " +
      "로컬 저장소가 지워질 수 있으며, Safari는 사이트를 7일 동안 " +
      "방문하지 않으면 자동으로 지우기까지 합니다.",
    listActivate: "이 목록 사용",
    listRename: "이름 바꾸기",
    listSave: "현재 입력을 이 목록에 저장",
    listLoad: "이 목록을 입력란에 불러오기",
    listDelete: "이 목록 삭제",
    listUp: "위로 이동",
    listDown: "아래로 이동",
    listSaveNew: "현재 입력을 새 목록으로 저장",
    phActivate: "빈 자리는 사용할 수 없습니다",
    phRename: "빈 자리는 이름을 바꿀 수 없습니다",
    phLoad: "빈 자리는 불러올 수 없습니다",
    phDelete: "빈 자리는 삭제할 수 없습니다",
    phMove: "빈 자리는 이동할 수 없습니다",
    exportLabel: "목록 내보내기",
    exportTitle: "저장된 목록 내보내기",
    selectAll: "모두 선택",
    exportDownload: "다운로드",
    importLabel: "목록 가져오기",
    importTitle: "저장된 목록 가져오기",
    importColName: "이름",
    importColSize: "크기",
    importColDupes: "중복",
    importColWith: "대상",
    importButton: "선택 항목 가져오기",
    importEmpty: "이 파일에는 저장된 목록이 없습니다.",
    importDupesSecondary: (pct) => `차순위: ${pct}`,
    listReplaceConfirm: (name) => `"${name}" 목록을 현재 입력으로 바꿀까요?`,
    listDeleteConfirm: (name) => `"${name}" 목록을 삭제할까요?`,
    listLoadConfirm: "입력란을 이 목록으로 덮어쓸까요?",
    confirm: "확인",
    cancel: "취소",
    charsLabel: "skribbl.io가 무시할 가능성이 높은 문자",
    charsIgnored: "skribbl.io가 무시할 가능성이 높은 문자:",
    charsProblematic: "문제가 되는 문자:",
    charsTolerated: "허용되는 문자:",
    charsRemove: "이 문자는 제거하는 것이 좋습니다.",
    charsLists: "해당 목록:",
    inputName: "{i}입력란{/i}",
    charsAccepted: "받아들여지는 문자:",
    charsRemoveMaybe: "이 문자는 제거하는 편이 나을 수도 있습니다.",
    charsLone: (char, partner) => `짝이 되는 {code}${partner}{/code} 없이 홀로 있는 {code}${char}{/code};`,
    charsPaired: (open, close) => `{code}${open}{/code}-{code}${close}{/code} 쌍의 일부로;`,
    cleanChars: "목록에 저장할 때 제거할 수 있는 드문 특수 문자가 있습니다:",
    cleanDupes: (n) => `목록 안에 중복이 ${n}개 있으며, 저장할 때 제거됩니다:`,
    settingsLabel: "Custom 설정",
    settingsTitle: "Custom 설정",
    maxPreviewItems: "미리보기 최대 항목 수",
    maxPreviewChars: "미리보기 최대 글자 수",
    exampleListS: "예시 목록 S",
    exampleListL: "예시 목록 L",
    examplePreviewEmpty: "아직 불러온 주제 이름이 없습니다.",
  },
  sportType: {
    label: "포함할 종목",
  },
  elementGroup: {
    label: "포함할 원소 분류",
    selectAll: "모든 분류 선택",
  },
  tierOrder: {
    label: "인지도 그룹 순서",
    toggle: (on) =>
      on
        ? "선택됨: 인지도 그룹이 이 순서로 정렬됩니다. 해제하면 기본 순서로 돌아갑니다."
        : "선택하면 인지도 그룹을 이 순서로 정렬합니다.",
  },
};
