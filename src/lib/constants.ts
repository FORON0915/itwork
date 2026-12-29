// DB enum ↔ 화면 표시 이름. 화면에서 한글을 직접 쓰지 말고 여기서 가져다 쓰세요.
export const SERVICE_NAME = "행사 매칭(가칭)";

export const ROLE_LABEL = { client: "의뢰인", freelancer: "프리랜서" } as const;

export const CATEGORY_LABEL = {
  vocal: "축가·보컬",
  band: "연주·밴드",
  mc: "사회·MC",
  dj: "DJ",
  sound: "음향·장비",
} as const;

export const PROJECT_STATUS_LABEL = { open: "모집중", closed: "모집마감", cancelled: "취소됨" } as const;

export const APPLICATION_STATUS_LABEL = {
  pending: "검토중",
  accepted: "수락",
  rejected: "거절",
  withdrawn: "철회",
} as const;

export const CONTRACT_STATUS_LABEL = {
  pending_payment: "계약(결제 대기)",
  in_progress: "진행중",
  completed: "완료",
  cancelled: "취소됨",
} as const;
