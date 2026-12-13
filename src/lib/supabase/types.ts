// TypeScript definitions for Supabase PostgreSQL tables and RPCs.

import type {
  BaziChartResult,
  BaziInput,
  CalendarType,
  Gender,
  TimeMode,
} from "@/lib/bazi/engine";
import { BRANCHES, STEMS } from "@/lib/bazi/constants";

export type UserRole = "user" | "admin";

export type ProfileRow = {
  id: string;
  display_name: string;
  avatar_url: string | null;
  role: UserRole;
  created_at: string;
  updated_at: string;
};

export type ProfileUpdate = {
  display_name?: string;
  avatar_url?: string | null;
};

export type SavedChartRow = {
  id: string;
  user_id: string;
  label: string;
  notes: string;
  gender: Gender;
  calendar_type: CalendarType;
  birth_year: number;
  birth_month: number;
  birth_day: number;
  is_leap_month: boolean;
  time_mode: TimeMode;
  birth_hour: number | null;
  birth_minute: number | null;
  shichen_index: number | null;
  tz_offset_hours: number;
  day_master_stem: number | null;
  pillars_summary: string;
  created_at: string;
  updated_at: string;
};

export type SavedChartInsert = {
  id?: string;
  user_id?: string;
  label: string;
  notes?: string;
  gender: Gender;
  calendar_type: CalendarType;
  birth_year: number;
  birth_month: number;
  birth_day: number;
  is_leap_month?: boolean;
  time_mode: TimeMode;
  birth_hour?: number | null;
  birth_minute?: number | null;
  shichen_index?: number | null;
  tz_offset_hours?: number;
  day_master_stem?: number | null;
  pillars_summary?: string;
};

export type SavedChartUpdate = {
  label?: string;
  notes?: string;
  gender?: Gender;
  calendar_type?: CalendarType;
  birth_year?: number;
  birth_month?: number;
  birth_day?: number;
  is_leap_month?: boolean;
  time_mode?: TimeMode;
  birth_hour?: number | null;
  birth_minute?: number | null;
  shichen_index?: number | null;
  tz_offset_hours?: number;
  day_master_stem?: number | null;
  pillars_summary?: string;
};

export type ForumTopic = "chart" | "elements" | "general";

export type ForumPostRow = {
  id: string;
  user_id: string | null;
  author_label: string;
  topic: ForumTopic;
  title: string;
  body: string;
  chart_summary: string;
  created_at: string;
  updated_at: string;
};

export type ForumPostInsert = {
  id?: string;
  user_id?: string | null;
  author_label?: string;
  topic: ForumTopic;
  title: string;
  body: string;
  chart_summary?: string;
};

export type ForumPostUpdate = {
  topic?: ForumTopic;
  title?: string;
  body?: string;
  chart_summary?: string;
};

export type ForumCommentRow = {
  id: string;
  post_id: string;
  user_id: string | null;
  body: string;
  created_at: string;
  updated_at: string;
};

export type ForumCommentInsert = {
  id?: string;
  post_id: string;
  user_id?: string | null;
  body: string;
};

export type ForumCommentUpdate = {
  body?: string;
};

export type ForumAuthor = Pick<ProfileRow, "id" | "display_name" | "avatar_url" | "role">;

/** Privacy-safe feed item returned by public.get_forum_posts(). */
export type ForumFeedPost = {
  id: string;
  topic: ForumTopic;
  title: string;
  body: string;
  chart_summary: string;
  created_at: string;
  updated_at: string;
  is_owner: boolean;
  author_name: string | null;
  author_avatar_url: string | null;
  reply_count: number;
};

export type ForumCommentWithAuthor = ForumCommentRow & {
  author: ForumAuthor | null;
};

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: ProfileRow;
        Insert: {
          id: string;
          display_name?: string;
          avatar_url?: string | null;
          role?: UserRole;
        };
        Update: ProfileUpdate;
        Relationships: [];
      };
      saved_charts: {
        Row: SavedChartRow;
        Insert: SavedChartInsert;
        Update: SavedChartUpdate;
        Relationships: [];
      };
      forum_posts: {
        Row: ForumPostRow;
        Insert: ForumPostInsert;
        Update: ForumPostUpdate;
        Relationships: [
          {
            foreignKeyName: "forum_posts_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      forum_comments: {
        Row: ForumCommentRow;
        Insert: ForumCommentInsert;
        Update: ForumCommentUpdate;
        Relationships: [
          {
            foreignKeyName: "forum_comments_post_id_fkey";
            columns: ["post_id"];
            isOneToOne: false;
            referencedRelation: "forum_posts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "forum_comments_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: Record<string, never>;
    Functions: {
      is_admin: {
        Args: Record<PropertyKey, never>;
        Returns: boolean;
      };
      get_forum_posts: {
        Args: { p_topic?: string | null };
        Returns: {
          id: string;
          topic: string;
          title: string;
          body: string;
          chart_summary: string;
          created_at: string;
          updated_at: string;
          is_owner: boolean;
          author_name: string | null;
          author_avatar_url: string | null;
          reply_count: number;
        }[];
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};

/** Builds a compact Vietnamese Four Pillars summary string for list cards. */
function formatPillarsSummary(chart: BaziChartResult): string {
  const ordered = [
    chart.pillars.year,
    chart.pillars.month,
    chart.pillars.day,
    chart.pillars.hour,
  ];
  return ordered
    .map((pillar) =>
      pillar
        ? `${STEMS[pillar.stemIndex].name.vi} ${BRANCHES[pillar.branchIndex].name.vi}`
        : "?",
    )
    .join(" · ")
    .slice(0, 80);
}

/** Converts a BaziInput (and optional computed chart) into a validated DB insert payload. */
export function baziInputToSavedChartInsert(
  input: BaziInput,
  options: {
    label?: string;
    notes?: string;
    chart?: BaziChartResult;
  } = {},
): SavedChartInsert {
  const fallbackLabel = `${String(input.day).padStart(2, "0")}/${String(input.month).padStart(2, "0")}/${input.year}`;
  const cleanLabel = (options.label ?? input.name ?? "").trim() || fallbackLabel;
  const isLunar = input.calendarType === "lunar";

  return {
    label: cleanLabel.slice(0, 80),
    notes: (options.notes ?? "").trim().slice(0, 500),
    gender: input.gender,
    calendar_type: input.calendarType,
    birth_year: input.year,
    birth_month: input.month,
    birth_day: input.day,
    is_leap_month: isLunar ? Boolean(input.isLeapMonth) : false,
    time_mode: input.timeMode,
    birth_hour: input.timeMode === "exact" ? (input.hour ?? 0) : null,
    birth_minute: input.timeMode === "exact" ? (input.minute ?? 0) : null,
    shichen_index:
      input.timeMode === "shichen" ? (input.shichenIndex ?? 0) : null,
    tz_offset_hours: input.tzOffsetHours ?? 7,
    day_master_stem: options.chart ? options.chart.dayMaster.stemIndex : null,
    pillars_summary: options.chart ? formatPillarsSummary(options.chart) : "",
  };
}

/** Converts a saved_charts DB row back into a BaziInput for recalculating the chart. */
export function savedChartToBaziInput(row: SavedChartRow): BaziInput {
  return {
    name: row.label,
    gender: row.gender,
    calendarType: row.calendar_type,
    year: row.birth_year,
    month: row.birth_month,
    day: row.birth_day,
    isLeapMonth: row.calendar_type === "lunar" ? row.is_leap_month : false,
    timeMode: row.time_mode,
    hour: row.birth_hour ?? undefined,
    minute: row.birth_minute ?? undefined,
    shichenIndex: row.shichen_index ?? undefined,
    tzOffsetHours: Number(row.tz_offset_hours) || 7,
  };
}
