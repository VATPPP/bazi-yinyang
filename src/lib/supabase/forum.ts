// Typed client-side data access helpers for the anonymous Q&A consulting forum.

import type { SupabaseClient } from "@supabase/supabase-js";
import type {
  Database,
  ForumAuthor,
  ForumCommentWithAuthor,
  ForumFeedPost,
  ForumPostInsert,
  ForumPostUpdate,
  ForumTopic,
} from "./types";

type Client = SupabaseClient<Database>;

const AUTHOR_SELECT = "author:profiles(id, display_name, avatar_url, role)";

type RawCommentRow = Database["public"]["Tables"]["forum_comments"]["Row"] & {
  author: ForumAuthor | ForumAuthor[] | null;
};

function normalizeAuthor(
  raw: ForumAuthor | ForumAuthor[] | null | undefined,
): ForumAuthor | null {
  if (!raw) return null;
  return Array.isArray(raw) ? (raw[0] ?? null) : raw;
}

function mapComment(row: RawCommentRow): ForumCommentWithAuthor {
  return {
    id: row.id,
    post_id: row.post_id,
    user_id: row.user_id,
    body: row.body,
    created_at: row.created_at,
    updated_at: row.updated_at,
    author: normalizeAuthor(row.author),
  };
}

/** Fetches public Q&A posts via privacy-safe RPC (author visible to admin only). */
export async function listForumPosts(
  supabase: Client,
  topic?: ForumTopic | "all",
): Promise<ForumFeedPost[]> {
  const { data, error } = await supabase.rpc("get_forum_posts", {
    p_topic: topic && topic !== "all" ? topic : null,
  });

  if (error) throw error;
  return (data ?? []).map((row) => ({
    id: row.id,
    topic: row.topic as ForumTopic,
    title: row.title,
    body: row.body,
    chart_summary: row.chart_summary,
    created_at: row.created_at,
    updated_at: row.updated_at,
    is_owner: Boolean(row.is_owner),
    author_name: row.author_name,
    author_avatar_url: row.author_avatar_url,
    reply_count: Number(row.reply_count) || 0,
  }));
}

export async function createForumPost(
  supabase: Client,
  input: Pick<ForumPostInsert, "topic" | "title" | "body" | "chart_summary">,
): Promise<void> {
  const payload: ForumPostInsert = {
    topic: input.topic,
    title: input.title.trim().slice(0, 140),
    body: input.body.trim().slice(0, 3000),
    chart_summary: (input.chart_summary ?? "").trim().slice(0, 120),
  };

  const { error } = await supabase.from("forum_posts").insert(payload);
  if (error) throw error;
}

export async function updateForumPost(
  supabase: Client,
  postId: string,
  patch: ForumPostUpdate,
): Promise<void> {
  const payload: ForumPostUpdate = {};
  if (patch.topic !== undefined) payload.topic = patch.topic;
  if (patch.title !== undefined) payload.title = patch.title.trim().slice(0, 140);
  if (patch.body !== undefined) payload.body = patch.body.trim().slice(0, 3000);
  if (patch.chart_summary !== undefined) {
    payload.chart_summary = patch.chart_summary.trim().slice(0, 120);
  }

  const { error } = await supabase
    .from("forum_posts")
    .update(payload)
    .eq("id", postId);

  if (error) throw error;
}

export async function deleteForumPost(
  supabase: Client,
  postId: string,
): Promise<void> {
  const { error } = await supabase.from("forum_posts").delete().eq("id", postId);
  if (error) throw error;
}

export async function listForumComments(
  supabase: Client,
  postId: string,
): Promise<ForumCommentWithAuthor[]> {
  const { data, error } = await supabase
    .from("forum_comments")
    .select(`*, ${AUTHOR_SELECT}`)
    .eq("post_id", postId)
    .order("created_at", { ascending: true });

  if (error) throw error;
  return ((data ?? []) as unknown as RawCommentRow[]).map(mapComment);
}

export async function createForumComment(
  supabase: Client,
  postId: string,
  body: string,
): Promise<ForumCommentWithAuthor> {
  const { data, error } = await supabase
    .from("forum_comments")
    .insert({
      post_id: postId,
      body: body.trim().slice(0, 1500),
    })
    .select(`*, ${AUTHOR_SELECT}`)
    .single();

  if (error) throw error;
  return mapComment(data as unknown as RawCommentRow);
}

export async function updateForumComment(
  supabase: Client,
  commentId: string,
  body: string,
): Promise<ForumCommentWithAuthor> {
  const { data, error } = await supabase
    .from("forum_comments")
    .update({ body: body.trim().slice(0, 1500) })
    .eq("id", commentId)
    .select(`*, ${AUTHOR_SELECT}`)
    .single();

  if (error) throw error;
  return mapComment(data as unknown as RawCommentRow);
}

export async function deleteForumComment(
  supabase: Client,
  commentId: string,
): Promise<void> {
  const { error } = await supabase
    .from("forum_comments")
    .delete()
    .eq("id", commentId);
  if (error) throw error;
}
