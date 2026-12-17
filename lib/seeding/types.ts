export type SeedingAccount = {
  id: string;
  handle: string;
  name: string;
  call_name: string;
  is_paid: boolean;
  followers: number | null;
  category: string;
  contact: string;
  price: string;
  care: string;
  offer_text: string;
  /** 0~6 진행 단계, 7 완료 */
  step: number;
  hold: "보류" | "거절" | null;
  /** 멘트 id → 보낸 날짜(YYYY-MM-DD) 또는 "시트" */
  sent: Record<string, string>;
  checks: Record<string, boolean>;
  next_contact: string | null;
  fee: string;
  post_date: string | null;
  ship_date: string | null;
  tracking: string;
  link_url: string;
  post_url: string;
  memo: string;
  updated_at: string;
};
import type { CustomTemplate } from "./messages";

export type SeedingBoard = {
  id: string;
  token: string;
  title: string;
  business_name: string;
  is_public: boolean;
  common: Record<string, string>;
  copies: Record<string, string>;
  templates: CustomTemplate[];
};
/** get_seeding_status(p_token) 응답 — 광고주에게 나가는 전부 */
export type SeedingStatus = {
  title: string;
  business_name: string;
  updated_at: string;
  hold_count: number;
  accounts: {
    handle: string;
    name: string;
    is_paid: boolean;
    followers: number | null;
    step: number;
    contacted: boolean;
    post_date: string | null;
    post_url: string | null;
  }[];
};
