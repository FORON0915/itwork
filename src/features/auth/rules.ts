// 회원 화면의 입력 규칙. 브라우저와 서버가 같은 규칙을 씁니다.
export const PASSWORD_MIN = 8;
export const NAME_MAX = 30;
export const BIO_MAX = 2000;

/** DB의 char_length와 같은 방식으로 글자 수 세기 */
export const countChars = (text: string) => [...text].length;

export function checkRole(role: string) {
  return role === "client" || role === "freelancer" ? undefined : "의뢰인과 프리랜서 중 하나를 골라 주세요.";
}

export function checkName(name: string) {
  const length = countChars(name.trim());
  return length >= 1 && length <= NAME_MAX ? undefined : `활동 이름을 1~${NAME_MAX}자로 적어 주세요.`;
}

/** 로그인 뒤 돌아갈 주소. 우리 사이트 안의 주소만 허용하고, 회원 화면이면 무시 */
export function safeNext(path: unknown) {
  if (typeof path !== "string" || !/^\/(?!\/)[^\s\\]*$/.test(path)) return "";
  return /^\/(login|signup|onboarding|auth)?([/?#]|$)/.test(path) ? "" : path;
}
