"use client";

import { signInWithKakao } from "@/features/auth/api/actions";
import { SubmitButton } from "@/shared/ui/submit-button";

export function KakaoLoginButton() {
  return (
    <form action={signInWithKakao}>
      <SubmitButton
        className="w-full bg-[#FEE500] text-[#191919] hover:bg-[#FEE500]/90 font-medium text-base h-12"
        pendingText="로그인 중..."
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 18 18"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M9 0.5C4.029 0.5 0 3.59 0 7.38C0 9.76 1.558 11.85 3.931 13.08L2.933 16.67C2.844 16.96 3.184 17.19 3.438 17.02L7.695 14.18C8.126 14.22 8.561 14.25 9 14.25C13.971 14.25 18 11.16 18 7.38C18 3.59 13.971 0.5 9 0.5Z"
            fill="#191919"
          />
        </svg>
        카카오로 시작하기
      </SubmitButton>
    </form>
  );
}
