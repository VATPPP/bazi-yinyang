"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Eye,
  MessageSquare,
  Pencil,
  Plus,
  Trash2,
  UserRound,
  X,
} from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { usePreferences } from "@/components/PreferencesProvider";
import { Select } from "@/components/Select";
import { siteConfig } from "@/lib/site-config";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import {
  createForumComment,
  createForumPost,
  deleteForumComment,
  deleteForumPost,
  listForumComments,
  listForumPosts,
  updateForumComment,
  updateForumPost,
} from "@/lib/supabase/forum";
import { listSavedCharts } from "@/lib/supabase/saved-charts";
import type {
  ForumCommentWithAuthor,
  ForumFeedPost,
  ForumTopic,
  SavedChartRow,
} from "@/lib/supabase/types";

type TopicFilter = "all" | ForumTopic;

const TOPIC_FILTERS: TopicFilter[] = ["all", "chart", "elements", "general"];
const POST_TOPICS: ForumTopic[] = ["chart", "elements", "general"];
const MAX_REPLIES_PER_POST = 2;

const QUESTION_TEMPLATES: Record<
  "vi" | "en",
  Array<{ label: string; topic: ForumTopic; title: string; body: string }>
> = {
  vi: [
    {
      label: "Sự nghiệp & vận trình",
      topic: "chart",
      title: "Nhờ xem giúp định hướng công việc và vận trình sắp tới",
      body: "Chào thầy, em muốn nhờ xem giúp:\n- Năm/tháng/ngày/giờ sinh (Dương lịch hoặc Âm lịch): \n- Giới tính: \n- Điều đang băn khoăn (công việc / đổi hướng / tài chính): ",
    },
    {
      label: "Tình cảm & hôn nhân",
      topic: "chart",
      title: "Nhờ xem giúp đường tình cảm và thời điểm thuận lợi",
      body: "Chào thầy, em muốn hỏi về chuyện tình cảm:\n- Ngày giờ sinh & giới tính: \n- Tình trạng hiện tại: \n- Câu hỏi cụ thể: ",
    },
    {
      label: "Màu sắc & Ngũ hành hợp",
      topic: "elements",
      title: "Ngũ hành của em hợp màu sắc và hướng nào?",
      body: "Chào thầy, em muốn hỏi về Ngũ hành hợp kị:\n- Ngày giờ sinh & giới tính: \n- Mục đích (chọn màu xe / trang phục / hướng làm việc): ",
    },
    {
      label: "Hỏi kiến thức Bát Tự",
      topic: "general",
      title: "Giải thích giúp em khái niệm Đại Vận và Lưu Niên",
      body: "Chào thầy, em mới tìm hiểu Bát Tự và đang thắc mắc cách kết hợp xem Đại Vận với Lưu Niên. Mong thầy giải thích ngắn gọn giúp em ạ.",
    },
  ],
  en: [
    {
      label: "Career & luck cycle",
      topic: "chart",
      title: "Guidance on career direction and upcoming luck cycle",
      body: "Hi, I would love brief guidance on:\n- Birth date & time (Solar or Lunar): \n- Gender: \n- Main question (career / transition / finance): ",
    },
    {
      label: "Love & marriage",
      topic: "chart",
      title: "Insight on relationship timing and compatibility",
      body: "Hi, I would like to ask about relationships:\n- Birth date, time & gender: \n- Current situation: \n- Specific question: ",
    },
    {
      label: "Lucky colors & elements",
      topic: "elements",
      title: "Which Five Elements, colors, and directions suit me?",
      body: "Hi, I am looking for favorable elements guidance:\n- Birth date, time & gender: \n- Purpose (car color / wardrobe / workspace direction): ",
    },
    {
      label: "Bazi basics",
      topic: "general",
      title: "How do Luck Cycles and Annual Pillars work together?",
      body: "Hi, I am new to Bazi and curious how to read a 10-year Luck Cycle together with the current Annual Pillar. A short explanation would help a lot!",
    },
  ],
};

function formatDateTime(iso: string, locale: "vi" | "en"): string {
  try {
    return new Intl.DateTimeFormat(locale === "vi" ? "vi-VN" : "en-US", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso.slice(0, 16).replace("T", " ");
  }
}

function isEdited(createdAt: string, updatedAt: string): boolean {
  return new Date(updatedAt).getTime() - new Date(createdAt).getTime() > 5000;
}

function PostAuthorBadge({
  post,
  isAdmin,
  anonymousLabel,
  youLabel,
  adminHintLabel,
}: {
  post: ForumFeedPost;
  isAdmin: boolean;
  anonymousLabel: string;
  youLabel: string;
  adminHintLabel: string;
}) {
  const showRealAuthor = isAdmin && Boolean(post.author_name);
  const displayName = showRealAuthor ? post.author_name! : anonymousLabel;

  return (
    <div className="flex items-center gap-3">
      {showRealAuthor && post.author_avatar_url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={post.author_avatar_url}
          alt={displayName}
          referrerPolicy="no-referrer"
          className="h-9 w-9 shrink-0 rounded-full border border-[var(--border)] object-cover"
        />
      ) : showRealAuthor ? (
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--jade-soft)] text-[13px] font-semibold text-[var(--jade)]">
          {displayName.charAt(0).toUpperCase()}
        </div>
      ) : (
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface-muted)] text-[var(--muted)]">
          <UserRound className="h-4 w-4" aria-hidden="true" />
        </div>
      )}

      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[14px] font-semibold text-[var(--ink)]">
            {displayName}
          </span>
          {showRealAuthor && (
            <span className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface-muted)] px-2 py-0.5 text-[11px] font-medium text-[var(--muted)]">
              <Eye className="h-3 w-3" aria-hidden="true" />
              {adminHintLabel}
            </span>
          )}
          {post.is_owner && (
            <span className="rounded-full bg-[var(--jade-soft)] px-2 py-0.5 text-[11px] font-semibold text-[var(--jade)]">
              {youLabel}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

export function ForumView() {
  const { locale, t } = usePreferences();
  const { configured, user, profile, signInAsGuest } = useAuth();
  const F = t.forum;
  const isAdmin = profile?.role === "admin";

  // Feed state
  const [activeTopic, setActiveTopic] = useState<TopicFilter>("all");
  const [posts, setPosts] = useState<ForumFeedPost[]>([]);
  const [postsLoading, setPostsLoading] = useState(true);
  const [postsError, setPostsError] = useState<string | null>(null);

  // Composer state
  const [composerOpen, setComposerOpen] = useState(false);
  const [newTopic, setNewTopic] = useState<ForumTopic>("chart");
  const [newTitle, setNewTitle] = useState("");
  const [newBody, setNewBody] = useState("");
  const [selectedChartId, setSelectedChartId] = useState("");
  const [savedCharts, setSavedCharts] = useState<SavedChartRow[]>([]);
  const [composerSubmitting, setComposerSubmitting] = useState(false);
  const [composerError, setComposerError] = useState<string | null>(null);

  // Post edit & delete state
  const [editingPostId, setEditingPostId] = useState<string | null>(null);
  const [editPostTopic, setEditPostTopic] = useState<ForumTopic>("chart");
  const [editPostTitle, setEditPostTitle] = useState("");
  const [editPostBody, setEditPostBody] = useState("");
  const [savingPostId, setSavingPostId] = useState<string | null>(null);
  const [deletingPostId, setDeletingPostId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  // Admin replies state keyed by postId
  const [expandedPostIds, setExpandedPostIds] = useState<Record<string, boolean>>({});
  const [commentsByPost, setCommentsByPost] = useState<
    Record<string, ForumCommentWithAuthor[]>
  >({});
  const [commentsLoading, setCommentsLoading] = useState<Record<string, boolean>>({});
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({});
  const [submittingCommentFor, setSubmittingCommentFor] = useState<string | null>(null);
  const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
  const [editCommentBody, setEditCommentBody] = useState("");
  const [savingCommentId, setSavingCommentId] = useState<string | null>(null);
  const [deletingCommentId, setDeletingCommentId] = useState<string | null>(null);

  const reloadPosts = useCallback(
    async (topic: TopicFilter) => {
      const supabase = createSupabaseBrowserClient();
      const rows = await listForumPosts(supabase, topic);
      setPosts(rows);
    },
    [],
  );

  // Load posts on mount and whenever activeTopic or auth role changes.
  useEffect(() => {
    if (!configured) return;
    let active = true;
    const load = async () => {
      setPostsLoading(true);
      setPostsError(null);
      try {
        const supabase = createSupabaseBrowserClient();
        const rows = await listForumPosts(supabase, activeTopic);
        if (active) setPosts(rows);
      } catch {
        if (active) setPostsError(F.loadError);
      } finally {
        if (active) setPostsLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [configured, activeTopic, user?.id, isAdmin, F.loadError]);

  // Load user's saved charts when composer opens so they can optionally attach one.
  useEffect(() => {
    if (!configured || !user || !composerOpen) return;
    let active = true;
    const loadCharts = async () => {
      try {
        const supabase = createSupabaseBrowserClient();
        const rows = await listSavedCharts(supabase);
        if (active) setSavedCharts(rows);
      } catch {
        // Non-blocking: user can still submit a question without attaching a chart.
      }
    };
    void loadCharts();
    return () => {
      active = false;
    };
  }, [configured, user, composerOpen]);

  async function handleCreatePost(e: FormEvent) {
    e.preventDefault();
    setComposerError(null);
    const cleanTitle = newTitle.trim();
    const cleanBody = newBody.trim();
    if (cleanTitle.length < 3 || cleanBody.length < 5) {
      setComposerError(F.validationPost);
      return;
    }

    let chartSummary = "";
    if (selectedChartId) {
      const picked = savedCharts.find((c) => c.id === selectedChartId);
      if (picked) {
        const genderLabel =
          picked.gender === "male" ? t.account.maleTag : t.account.femaleTag;
        chartSummary = `${genderLabel} · ${picked.pillars_summary}`.slice(0, 120);
      }
    }

    setComposerSubmitting(true);
    try {
      if (!user) {
        await signInAsGuest();
      }
      const supabase = createSupabaseBrowserClient();
      await createForumPost(supabase, {
        topic: newTopic,
        title: cleanTitle,
        body: cleanBody,
        chart_summary: chartSummary,
      });

      const targetTopic: TopicFilter =
        activeTopic === "all" || activeTopic === newTopic ? activeTopic : newTopic;
      if (targetTopic !== activeTopic) {
        setActiveTopic(targetTopic);
      } else {
        await reloadPosts(targetTopic);
      }

      setNewTitle("");
      setNewBody("");
      setSelectedChartId("");
      setComposerOpen(false);
    } catch (err) {
      const msg = err instanceof Error ? err.message.toLowerCase() : "";
      setComposerError(
        msg.includes("anonymous") ? F.guestDisabledError : F.actionError,
      );
    } finally {
      setComposerSubmitting(false);
    }
  }

  function startEditPost(post: ForumFeedPost) {
    setActionError(null);
    setEditingPostId(post.id);
    setEditPostTopic(post.topic);
    setEditPostTitle(post.title);
    setEditPostBody(post.body);
  }

  async function handleSavePostEdit(postId: string) {
    setActionError(null);
    const cleanTitle = editPostTitle.trim();
    const cleanBody = editPostBody.trim();
    if (cleanTitle.length < 3 || cleanBody.length < 5) {
      setActionError(F.validationPost);
      return;
    }

    setSavingPostId(postId);
    try {
      const supabase = createSupabaseBrowserClient();
      await updateForumPost(supabase, postId, {
        topic: editPostTopic,
        title: cleanTitle,
        body: cleanBody,
      });
      await reloadPosts(activeTopic);
      setEditingPostId(null);
    } catch {
      setActionError(F.actionError);
    } finally {
      setSavingPostId(null);
    }
  }

  async function handleDeletePost(postId: string) {
    if (!window.confirm(F.deletePostConfirm)) return;
    setActionError(null);
    setDeletingPostId(postId);
    try {
      const supabase = createSupabaseBrowserClient();
      await deleteForumPost(supabase, postId);
      setPosts((prev) => prev.filter((item) => item.id !== postId));
    } catch {
      setActionError(F.actionError);
    } finally {
      setDeletingPostId(null);
    }
  }

  async function handleToggleReplies(postId: string) {
    const nextOpen = !expandedPostIds[postId];
    setExpandedPostIds((prev) => ({ ...prev, [postId]: nextOpen }));

    if (nextOpen && commentsByPost[postId] === undefined) {
      setCommentsLoading((prev) => ({ ...prev, [postId]: true }));
      try {
        const supabase = createSupabaseBrowserClient();
        const rows = await listForumComments(supabase, postId);
        setCommentsByPost((prev) => ({ ...prev, [postId]: rows }));
      } catch {
        setActionError(F.actionError);
      } finally {
        setCommentsLoading((prev) => ({ ...prev, [postId]: false }));
      }
    }
  }

  async function handleCreateReply(postId: string, e: FormEvent) {
    e.preventDefault();
    if (!isAdmin) return;
    setActionError(null);
    const draft = (commentDrafts[postId] ?? "").trim();
    if (!draft) {
      setActionError(F.validationComment);
      return;
    }

    setSubmittingCommentFor(postId);
    try {
      const supabase = createSupabaseBrowserClient();
      const created = await createForumComment(supabase, postId, draft);
      setCommentsByPost((prev) => ({
        ...prev,
        [postId]: [...(prev[postId] ?? []), created],
      }));
      setPosts((prev) =>
        prev.map((item) =>
          item.id === postId
            ? { ...item, reply_count: item.reply_count + 1 }
            : item,
        ),
      );
      setCommentDrafts((prev) => ({ ...prev, [postId]: "" }));
    } catch {
      setActionError(F.actionError);
    } finally {
      setSubmittingCommentFor(null);
    }
  }

  async function handleSaveReplyEdit(postId: string, commentId: string) {
    if (!isAdmin) return;
    setActionError(null);
    const cleanBody = editCommentBody.trim();
    if (!cleanBody) {
      setActionError(F.validationComment);
      return;
    }

    setSavingCommentId(commentId);
    try {
      const supabase = createSupabaseBrowserClient();
      const updated = await updateForumComment(supabase, commentId, cleanBody);
      setCommentsByPost((prev) => ({
        ...prev,
        [postId]: (prev[postId] ?? []).map((c) =>
          c.id === commentId ? updated : c,
        ),
      }));
      setEditingCommentId(null);
    } catch {
      setActionError(F.actionError);
    } finally {
      setSavingCommentId(null);
    }
  }

  async function handleDeleteReply(postId: string, commentId: string) {
    if (!isAdmin) return;
    if (!window.confirm(F.deleteCommentConfirm)) return;
    setActionError(null);
    setDeletingCommentId(commentId);
    try {
      const supabase = createSupabaseBrowserClient();
      await deleteForumComment(supabase, commentId);
      setCommentsByPost((prev) => ({
        ...prev,
        [postId]: (prev[postId] ?? []).filter((c) => c.id !== commentId),
      }));
      setPosts((prev) =>
        prev.map((item) =>
          item.id === postId
            ? { ...item, reply_count: Math.max(0, item.reply_count - 1) }
            : item,
        ),
      );
    } catch {
      setActionError(F.actionError);
    } finally {
      setDeletingCommentId(null);
    }
  }

  const topicOptions = POST_TOPICS.map((slug) => ({
    value: slug,
    label: F.topics[slug],
  }));

  const chartOptions = [
    { value: "", label: F.attachChartNone },
    ...savedCharts.map((c) => ({
      value: c.id,
      label: `${c.label} (${c.pillars_summary})`,
    })),
  ];

  return (
    <div className="space-y-7">
      {/* Header */}
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl space-y-2.5">
          <h1 className="font-serif text-3xl font-bold text-[var(--ink)]">
            {F.title}
          </h1>
          <p className="text-[16px] leading-relaxed text-[var(--muted)]">
            {F.subtitle}
          </p>
        </div>

        {configured && (
          <div>
            <button
              type="button"
              onClick={() => {
                setComposerError(null);
                setComposerOpen((prev) => !prev);
              }}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[var(--jade)] px-4 py-2.5 text-[14px] font-semibold text-[var(--jade-fg)] transition-colors hover:bg-[var(--jade-hover)]"
            >
              {composerOpen ? (
                <>
                  <X className="h-4 w-4" aria-hidden="true" />
                  <span>{F.closeComposerBtn}</span>
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>{F.newPostBtn}</span>
                </>
              )}
            </button>
          </div>
        )}
      </header>

      {/* Topic filter bar */}
      <div className="flex flex-wrap gap-2 border-b border-[var(--border)] pb-4">
        {TOPIC_FILTERS.map((slug) => {
          const active = activeTopic === slug;
          return (
            <button
              key={slug}
              type="button"
              onClick={() => setActiveTopic(slug)}
              className={`cursor-pointer rounded-full px-4 py-1.5 text-[14px] font-medium transition-colors ${
                active
                  ? "bg-[var(--jade)] text-white"
                  : "border border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] hover:border-[var(--jade)]/50 hover:text-[var(--ink)]"
              }`}
            >
              {F.topics[slug]}
            </button>
          );
        })}
      </div>

      {/* Global action error */}
      {actionError && (
        <div className="rounded-xl border border-[var(--el-hoa)]/30 bg-[var(--el-hoa)]/10 px-4 py-3 text-[14px] text-[var(--el-hoa)]">
          {actionError}
        </div>
      )}

      {/* New Question Composer */}
      {composerOpen && (
        <section className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--panel-body)]">
          <div className="border-b border-[var(--border)] bg-[var(--surface-muted)] px-5 py-3.5">
            <h2 className="font-serif text-[17px] font-bold text-[var(--ink)]">
              {F.composerTitle}
            </h2>
            <p className="mt-0.5 text-[13px] text-[var(--muted)]">
              {user ? F.composerPrivacyNote : F.guestHint}
            </p>
          </div>

          <form onSubmit={handleCreatePost} className="space-y-4 p-5">
            <div className="space-y-2">
              <p className="text-[12.5px] font-medium text-[var(--muted)]">
                {F.templatesLabel}
              </p>
              <div className="flex flex-wrap gap-2">
                {QUESTION_TEMPLATES[locale].map((tpl) => (
                  <button
                    key={tpl.label}
                    type="button"
                    onClick={() => {
                      setComposerError(null);
                      setNewTopic(tpl.topic);
                      setNewTitle(tpl.title);
                      setNewBody(tpl.body);
                    }}
                    className="cursor-pointer rounded-full border border-[var(--jade)]/30 bg-[var(--jade-soft)]/50 px-3 py-1 text-[12.5px] font-medium text-[var(--jade)] transition-colors hover:border-[var(--jade)]/60 hover:bg-[var(--jade-soft)]"
                  >
                    {tpl.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-end gap-4">
              <div className="space-y-1.5">
                <label className="block text-[13px] font-medium text-[var(--muted)]">
                  {F.topicLabel}
                </label>
                <Select
                  value={newTopic}
                  onChange={(v) => setNewTopic(v as ForumTopic)}
                  options={topicOptions}
                  ariaLabel={F.topicLabel}
                />
              </div>

              {savedCharts.length > 0 && (
                <div className="space-y-1.5">
                  <label className="block text-[13px] font-medium text-[var(--muted)]">
                    {F.attachChartLabel}
                  </label>
                  <Select
                    value={selectedChartId}
                    onChange={setSelectedChartId}
                    options={chartOptions}
                    ariaLabel={F.attachChartLabel}
                  />
                </div>
              )}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="forum-post-title"
                className="block text-[13px] font-medium text-[var(--muted)]"
              >
                {F.postTitleLabel}
              </label>
              <input
                id="forum-post-title"
                type="text"
                maxLength={140}
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder={F.postTitlePlaceholder}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-[15px] text-[var(--ink)] outline-none transition-colors focus:border-[var(--jade)]"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="forum-post-body"
                className="block text-[13px] font-medium text-[var(--muted)]"
              >
                {F.postBodyLabel}
              </label>
              <textarea
                id="forum-post-body"
                rows={4}
                maxLength={3000}
                required
                value={newBody}
                onChange={(e) => setNewBody(e.target.value)}
                placeholder={F.postBodyPlaceholder}
                className="w-full resize-y rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-[15px] leading-relaxed text-[var(--ink)] outline-none transition-colors focus:border-[var(--jade)]"
              />
            </div>

            {composerError && (
              <p className="text-[13px] text-[var(--el-hoa)]">{composerError}</p>
            )}

            <div className="flex items-center justify-end gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setComposerOpen(false)}
                className="cursor-pointer rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-[14px] font-medium text-[var(--muted)] transition-colors hover:text-[var(--ink)]"
              >
                {F.cancelBtn}
              </button>
              <button
                type="submit"
                disabled={composerSubmitting}
                className="cursor-pointer rounded-xl bg-[var(--jade)] px-5 py-2 text-[14px] font-semibold text-[var(--jade-fg)] transition-colors hover:bg-[var(--jade-hover)] disabled:opacity-60"
              >
                {composerSubmitting ? F.submitting : F.submitPostBtn}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Feed states */}
      {!configured ? (
        <section className="rounded-2xl border border-[var(--border)] bg-[var(--panel-body)] px-6 py-10 text-center">
          <p className="text-[15px] text-[var(--muted)]">{F.notConfigured}</p>
        </section>
      ) : postsLoading ? (
        <section className="rounded-2xl border border-[var(--border)] bg-[var(--panel-body)] px-6 py-10 text-center">
          <p className="text-[15px] text-[var(--muted)]">{F.loading}</p>
        </section>
      ) : postsError ? (
        <section className="rounded-2xl border border-[var(--border)] bg-[var(--panel-body)] px-6 py-10 text-center">
          <p className="text-[15px] text-[var(--el-hoa)]">{postsError}</p>
        </section>
      ) : posts.length === 0 ? (
        <section className="rounded-2xl border border-[var(--border)] bg-[var(--panel-body)] px-6 py-10 text-center">
          <p className="font-serif text-lg font-bold text-[var(--ink)]">
            {F.emptyTitle}
          </p>
          <p className="mx-auto mt-2 max-w-md text-[14px] leading-relaxed text-[var(--muted)]">
            {F.emptyDesc}
          </p>
        </section>
      ) : (
        <div className="space-y-4">
          {posts.map((post) => {
            const canModifyPost = post.is_owner || isAdmin;
            const isEditingThisPost = editingPostId === post.id;
            const isExpanded = Boolean(expandedPostIds[post.id]);
            const replies = commentsByPost[post.id] ?? [];
            const loadingThisReplies = Boolean(commentsLoading[post.id]);
            const hasReplies = post.reply_count > 0;
            const reachedLimit = replies.length >= MAX_REPLIES_PER_POST;

            return (
              <article
                key={post.id}
                className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--panel-body)]"
              >
                <div className="space-y-3.5 p-5">
                  {/* Meta row: full metadata for admin and post owner only */}
                  {(isAdmin || post.is_owner) && (
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <PostAuthorBadge
                          post={post}
                          isAdmin={isAdmin}
                          anonymousLabel={F.anonymousAuthor}
                          youLabel={F.youTag}
                          adminHintLabel={F.adminOnlyAuthorHint}
                        />
                        <p className="mt-1 pl-12 text-[12px] text-[var(--muted)]">
                          {formatDateTime(post.created_at, locale)}
                          {isEdited(post.created_at, post.updated_at) && (
                            <span> · {F.editedTag}</span>
                          )}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-full px-3 py-1 text-[12px] font-semibold ${
                            hasReplies
                              ? "bg-[var(--jade-soft)] text-[var(--jade)]"
                              : "border border-[var(--border)] bg-[var(--surface-muted)] text-[var(--muted)]"
                          }`}
                        >
                          {hasReplies ? F.answeredStatus : F.waitingStatus}
                        </span>
                        <span className="rounded-full border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-1 text-[12px] font-medium text-[var(--muted)]">
                          {F.topics[post.topic]}
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Content or Edit Form */}
                  {isEditingThisPost ? (
                    <div className="space-y-3 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] p-4">
                      <Select
                        value={editPostTopic}
                        onChange={(v) => setEditPostTopic(v as ForumTopic)}
                        options={topicOptions}
                        ariaLabel={F.topicLabel}
                      />
                      <input
                        type="text"
                        maxLength={140}
                        value={editPostTitle}
                        onChange={(e) => setEditPostTitle(e.target.value)}
                        className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-[15px] font-semibold text-[var(--ink)] outline-none focus:border-[var(--jade)]"
                      />
                      <textarea
                        rows={4}
                        maxLength={3000}
                        value={editPostBody}
                        onChange={(e) => setEditPostBody(e.target.value)}
                        className="w-full resize-y rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-[14px] leading-relaxed text-[var(--ink)] outline-none focus:border-[var(--jade)]"
                      />
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingPostId(null)}
                          className="cursor-pointer rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3.5 py-1.5 text-[13px] font-medium text-[var(--muted)] hover:text-[var(--ink)]"
                        >
                          {F.cancelBtn}
                        </button>
                        <button
                          type="button"
                          disabled={savingPostId === post.id}
                          onClick={() => void handleSavePostEdit(post.id)}
                          className="cursor-pointer rounded-lg bg-[var(--jade)] px-4 py-1.5 text-[13px] font-semibold text-[var(--jade-fg)] hover:bg-[var(--jade-hover)] disabled:opacity-60"
                        >
                          {savingPostId === post.id ? F.saving : F.saveChangesBtn}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      <h2 className="font-serif text-[19px] font-bold leading-snug text-[var(--ink)]">
                        {post.title}
                      </h2>
                      {post.chart_summary && (isAdmin || post.is_owner) && (
                        <div className="inline-flex items-center rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-1.5 text-[13px] font-medium text-[var(--ink)]">
                          {post.chart_summary}
                        </div>
                      )}
                      <p className="whitespace-pre-wrap text-[15px] leading-relaxed text-[var(--ink)]/90">
                        {post.body}
                      </p>
                    </div>
                  )}

                  {/* Footer action bar */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-3">
                    <button
                      type="button"
                      onClick={() => void handleToggleReplies(post.id)}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[13px] font-medium text-[var(--muted)] transition-colors hover:bg-[var(--surface-muted)] hover:text-[var(--ink)]"
                    >
                      <MessageSquare className="h-4 w-4" aria-hidden="true" />
                      <span>
                        {post.reply_count}/{MAX_REPLIES_PER_POST} {F.repliesLabel}
                      </span>
                      <span className="text-[var(--border)]">·</span>
                      <span className="text-[var(--jade)]">
                        {isExpanded
                          ? F.hideRepliesBtn
                          : !hasReplies && isAdmin
                            ? F.replyActionBtn
                            : F.showRepliesBtn}
                      </span>
                    </button>

                    {canModifyPost && !isEditingThisPost && (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => startEditPost(post)}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[13px] font-medium text-[var(--muted)] transition-colors hover:bg-[var(--surface-muted)] hover:text-[var(--ink)]"
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{F.editBtn}</span>
                        </button>
                        <button
                          type="button"
                          disabled={deletingPostId === post.id}
                          onClick={() => void handleDeletePost(post.id)}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[13px] font-medium text-[var(--el-hoa)] transition-colors hover:bg-[var(--el-hoa)]/10 disabled:opacity-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>
                            {deletingPostId === post.id ? F.deleting : F.deleteBtn}
                          </span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Expanded Admin Replies & Contact CTA */}
                {isExpanded && (
                  <div className="space-y-4 border-t border-[var(--border)] bg-[var(--surface-muted)] px-5 py-4">
                    {loadingThisReplies ? (
                      <p className="text-[13px] text-[var(--muted)]">
                        {F.loadingReplies}
                      </p>
                    ) : replies.length === 0 ? (
                      <p className="text-[13px] leading-relaxed text-[var(--muted)]">
                        {F.waitingReplyNotice}
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {replies.map((reply) => {
                          const isEditingThisReply = editingCommentId === reply.id;
                          return (
                            <div
                              key={reply.id}
                              className="rounded-xl border border-[var(--border)] bg-[var(--panel-body)] p-4"
                            >
                              <div className="flex items-start justify-between gap-3">
                                <div className="flex items-center gap-2.5">
                                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--jade)] text-[12px] font-bold text-white">
                                    陰
                                  </div>
                                  <div>
                                    <div className="flex flex-wrap items-center gap-1.5">
                                      <span className="text-[13px] font-semibold text-[var(--ink)]">
                                        {F.adminReplyName}
                                      </span>
                                      <span className="rounded-full bg-[var(--jade-soft)] px-2 py-0.5 text-[10px] font-semibold text-[var(--jade)]">
                                        {F.adminBadge}
                                      </span>
                                    </div>
                                    <p className="text-[11px] text-[var(--muted)]">
                                      {formatDateTime(reply.created_at, locale)}
                                      {isEdited(
                                        reply.created_at,
                                        reply.updated_at,
                                      ) && <span> · {F.editedTag}</span>}
                                    </p>
                                  </div>
                                </div>

                                {isAdmin && !isEditingThisReply && (
                                  <div className="flex items-center gap-1">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setActionError(null);
                                        setEditingCommentId(reply.id);
                                        setEditCommentBody(reply.body);
                                      }}
                                      className="cursor-pointer rounded-md p-1.5 text-[var(--muted)] transition-colors hover:bg-[var(--surface-muted)] hover:text-[var(--ink)]"
                                      aria-label={F.editBtn}
                                    >
                                      <Pencil className="h-3.5 w-3.5" />
                                    </button>
                                    <button
                                      type="button"
                                      disabled={deletingCommentId === reply.id}
                                      onClick={() =>
                                        void handleDeleteReply(post.id, reply.id)
                                      }
                                      className="cursor-pointer rounded-md p-1.5 text-[var(--el-hoa)] transition-colors hover:bg-[var(--el-hoa)]/10 disabled:opacity-50"
                                      aria-label={F.deleteBtn}
                                    >
                                      <Trash2 className="h-3.5 w-3.5" />
                                    </button>
                                  </div>
                                )}
                              </div>

                              {isEditingThisReply ? (
                                <div className="mt-2.5 space-y-2">
                                  <textarea
                                    rows={3}
                                    maxLength={1500}
                                    value={editCommentBody}
                                    onChange={(e) =>
                                      setEditCommentBody(e.target.value)
                                    }
                                    className="w-full resize-y rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-[14px] leading-relaxed text-[var(--ink)] outline-none focus:border-[var(--jade)]"
                                  />
                                  <div className="flex justify-end gap-2">
                                    <button
                                      type="button"
                                      onClick={() => setEditingCommentId(null)}
                                      className="cursor-pointer rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-[12px] font-medium text-[var(--muted)] hover:text-[var(--ink)]"
                                    >
                                      {F.cancelBtn}
                                    </button>
                                    <button
                                      type="button"
                                      disabled={savingCommentId === reply.id}
                                      onClick={() =>
                                        void handleSaveReplyEdit(post.id, reply.id)
                                      }
                                      className="cursor-pointer rounded-lg bg-[var(--jade)] px-3 py-1 text-[12px] font-semibold text-white hover:bg-[var(--jade-hover)] disabled:opacity-60"
                                    >
                                      {savingCommentId === reply.id
                                        ? F.saving
                                        : F.saveChangesBtn}
                                    </button>
                                  </div>
                                </div>
                              ) : (
                                <p className="mt-2.5 whitespace-pre-wrap text-[14px] leading-relaxed text-[var(--ink)]/90">
                                  {reply.body}
                                </p>
                              )}
                            </div>
                          );
                        })}

                        {/* Contact CTA below Admin replies */}
                        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--panel-body)] px-4 py-3">
                          <div className="max-w-lg">
                            <p className="text-[13px] font-semibold text-[var(--ink)]">
                              {F.contactCtaTitle}
                            </p>
                            <p className="mt-0.5 text-[12px] text-[var(--muted)]">
                              {F.contactCtaDesc}
                            </p>
                          </div>
                          <div className="flex flex-wrap items-center gap-2">
                            {siteConfig.socials.map((social) => (
                              <a
                                key={social.key}
                                href={social.href}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-[12px] font-semibold text-[var(--ink)] transition-colors hover:border-[var(--jade)] hover:text-[var(--jade)]"
                              >
                                <span>{social.label}</span>
                                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                              </a>
                            ))}
                            <Link
                              href="/#footer-contact"
                              className="inline-flex items-center gap-1 rounded-lg bg-[var(--jade)] px-3 py-1.5 text-[12px] font-semibold text-white transition-colors hover:bg-[var(--jade-hover)]"
                            >
                              <span>{F.contactPageBtn}</span>
                            </Link>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Admin-only Reply Form (capped at 2 replies per post) */}
                    {isAdmin && (
                      reachedLimit ? (
                        <p className="text-[12px] font-medium text-[var(--muted)]">
                          {F.replyLimitReached}
                        </p>
                      ) : (
                        <form
                          onSubmit={(e) => void handleCreateReply(post.id, e)}
                          className="space-y-2 pt-1"
                        >
                          <textarea
                            rows={3}
                            maxLength={1500}
                            value={commentDrafts[post.id] ?? ""}
                            onChange={(e) =>
                              setCommentDrafts((prev) => ({
                                ...prev,
                                [post.id]: e.target.value,
                              }))
                            }
                            placeholder={F.replyPlaceholder}
                            className="w-full resize-y rounded-xl border border-[var(--border)] bg-[var(--panel-body)] px-3.5 py-2.5 text-[14px] leading-relaxed text-[var(--ink)] outline-none transition-colors focus:border-[var(--jade)]"
                          />
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[12px] text-[var(--muted)]">
                              {replies.length}/{MAX_REPLIES_PER_POST}{" "}
                              {F.replyCountBadge}
                            </span>
                            <button
                              type="submit"
                              disabled={submittingCommentFor === post.id}
                              className="cursor-pointer rounded-xl bg-[var(--jade)] px-4 py-2 text-[13px] font-semibold text-white transition-colors hover:bg-[var(--jade-hover)] disabled:opacity-60"
                            >
                              {submittingCommentFor === post.id
                                ? F.submitting
                                : F.sendReplyBtn}
                            </button>
                          </div>
                        </form>
                      )
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
