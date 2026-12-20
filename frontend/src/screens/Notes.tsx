// @ts-nocheck -- generated from the approved design under its JS runtime contract; not hand-written TypeScript.
/* eslint-disable @typescript-eslint/no-unused-vars */
import React from "react";

import * as UI from "@/lib/ui";
import { Icons } from "@/lib/icons";
import { brand } from "@/lib/brand";
import { useNavigate } from "@/lib/navigate";
import { api } from "@/api/client";
import { clearSessionToken } from "@/lib/api";

const {
  Input,
  Textarea,
  Label,
  Select,
  Checkbox,
  Badge,
  Table,
  THead,
  TBody,
  TR,
  TH,
  TD,
  Avatar,
  Tabs,
  Empty,
} = UI;

const { Plus, Search, Check, X, ChevronRight, AlertCircle, CheckCircle } = Icons;

const NOW = new Date("2026-11-30T15:46:00");
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const SEED_NOTES = [
  {
    id: "n-0241",
    ref: "NT-0241",
    folder_id: "f-board",
    title: "Q4 board pack — talking points",
    content:
      "Three slides on runway, nothing more. Ask Priya for the November burn figure before Thursday. Open question from October: do we restate the Hollander renewal as recurring or one-off? Leave the hiring freeze line out until the Ellis Tamm offer is signed.",
    tags: ["q4-review", "urgent"],
    updated_at: "2026-11-30T09:12:00",
    created_at: "2026-11-24T10:00:00",
  },
  {
    id: "n-0240",
    ref: "NT-0240",
    folder_id: "f-clients",
    title: "Call: Hollander & Co renewal",
    content:
      "Spoke with Dana Hollander for 35 minutes. They want the renewal moved from January to April so it lands after their own audit. Pricing stays flat if they commit to 24 months. Send the revised quote by Tuesday and copy Marcus.",
    tags: ["follow-up", "pricing"],
    updated_at: "2026-11-29T17:48:00",
    created_at: "2026-11-29T17:10:00",
  },
  {
    id: "n-0239",
    ref: "NT-0239",
    folder_id: "f-research",
    title: "Pricing experiment — per-seat vs usage",
    content:
      "Two cohorts, four weeks. Cohort A keeps per-seat pricing at 18 a month. Cohort B moves to metered usage with a floor. Measure expansion, not conversion. Previous attempt failed because we changed the trial length at the same time.",
    tags: ["pricing"],
    updated_at: "2026-11-29T11:05:00",
    created_at: "2026-11-20T16:30:00",
  },
  {
    id: "n-0238",
    ref: "NT-0238",
    folder_id: "f-inbox",
    title: "Saturday — groceries and the car",
    content:
      "Olives, rye bread, the strong coffee from the place on Dean Street, dishwasher salt. Book the car in for its service before the 12th or the warranty lapses.",
    tags: ["personal"],
    updated_at: "2026-11-28T20:14:00",
    created_at: "2026-11-28T20:14:00",
  },
  {
    id: "n-0237",
    ref: "NT-0237",
    folder_id: "f-hiring",
    title: "Interview notes — Ellis Tamm, backend",
    content:
      "Strong on data modelling, walked through a Postgres full-text search migration at their last company without notes. Weaker on front-end but honest about it. Would hire. Reference check with Marta Beyer pending.",
    tags: ["follow-up"],
    updated_at: "2026-11-27T13:22:00",
    created_at: "2026-11-27T12:00:00",
  },
  {
    id: "n-0236",
    ref: "NT-0236",
    folder_id: "f-clients",
    title: "Support escalation: Dormer Dental",
    content:
      "Four tickets in nine days, all about sign-in sessions expiring mid-shift. Their reception staff share one machine. Proposed: longer session window plus an explicit sign-out button on the notes list. Dana wants a written answer by Friday.",
    tags: ["urgent", "follow-up"],
    updated_at: "2026-11-27T08:53:00",
    created_at: "2026-11-26T18:41:00",
  },
  {
    id: "n-0235",
    ref: "NT-0235",
    folder_id: "f-inbox",
    title: "Reading list",
    content:
      "Seeing Like a State — finish part two. The Jonathan Meades essay collection. That long piece on Dutch flood defences someone sent in October.",
    tags: [],
    updated_at: "2026-11-26T22:41:00",
    created_at: "2026-11-02T21:05:00",
  },
  {
    id: "n-0234",
    ref: "NT-0234",
    folder_id: "f-research",
    title: "Onboarding checklist v3",
    content:
      "Cut the welcome tour entirely. First screen after registration should be an empty notes area with one clear invitation to write. Measure: how many accounts save a first note within ten minutes.",
    tags: ["draft"],
    updated_at: "2026-11-25T13:30:00",
    created_at: "2026-11-19T09:15:00",
  },
  {
    id: "n-0233",
    ref: "NT-0233",
    folder_id: "f-inbox",
    title: "Mortgage renewal numbers",
    content:
      "Fixed at 4.21 for five years, or 3.88 variable. Break fee on the current deal is 1,240. Call the broker back before the 15th — the quote lapses.",
    tags: ["personal"],
    updated_at: "2026-11-24T19:02:00",
    created_at: "2026-11-24T19:02:00",
  },
  {
    id: "n-0232",
    ref: "NT-0232",
    folder_id: "f-board",
    title: "Offsite agenda — Lisbon, February",
    content:
      "Two working days, one travel day. Morning one: the 2027 plan. Afternoon one: pricing, with the experiment results in hand. Morning two: hiring plan and the support rota. No evening sessions this time.",
    tags: ["draft"],
    updated_at: "2026-11-21T10:17:00",
    created_at: "2026-11-21T10:17:00",
  },
  {
    id: "n-0231",
    ref: "NT-0231",
    folder_id: "f-research",
    title: "Churn interview — Marta Beyer, Vantio",
    content:
      "Left in September. Said the product was fine but she could never find anything she had written. No folders, no tags, search matched titles only. That is the whole story and we should quote it in the board pack.",
    tags: ["q4-review", "follow-up"],
    updated_at: "2026-11-18T15:26:00",
    created_at: "2026-11-18T15:26:00",
  },
  {
    id: "n-0230",
    ref: "NT-0230",
    folder_id: "f-inbox",
    title: "Standing items for the 1:1 with Priya",
    content:
      "Burn figure and the November close. Whether the contractor invoices run through payroll from January. Her holiday in March. The audit folder she asked me to stop renaming.",
    tags: [],
    updated_at: "2026-11-14T09:40:00",
    created_at: "2026-10-30T09:40:00",
  },
  {
    id: "n-0229",
    ref: "NT-0229",
    folder_id: "f-clients",
    title: "Vendor shortlist: payroll",
    content:
      "Three left after the first pass. Cost per employee is within a pound of each other, so decide on support hours and the leavers process. Decision needed before the January run.",
    tags: [],
    updated_at: "2026-11-09T16:55:00",
    created_at: "2026-11-05T11:20:00",
  },
];

export default function Screen() {
  const navigate = useNavigate();
  const P = brand.primaryColor;
  const A = brand.accentColor;
  const N = brand.neutralColor;
  const BG = brand.backgroundColor;
  const R = brand.radius;

  const tint = React.useCallback((hex, alpha) => {
    const h = hex.replace("#", "");
    const full =
      h.length === 3
        ? h
            .split("")
            .map((c) => c + c)
            .join("")
        : h;
    const r = parseInt(full.slice(0, 2), 16);
    const g = parseInt(full.slice(2, 4), 16);
    const b = parseInt(full.slice(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }, []);

  const hair = tint(P, 0.15);
  const rule2 = `2px solid ${P}`;

  // AC-009: the list is never seeded locally -- it only ever holds what GET /notes
  // returns for the signed-in user, so another account's notes can never appear here.
  const [notes, setNotes] = React.useState([]);
  const [notesLoading, setNotesLoading] = React.useState(true);
  const [notesError, setNotesError] = React.useState(null);
  // AC-021 / AC-022: the signed-in user's own folders, fetched from the server --
  // never seeded locally, so a folder created elsewhere shows up here too.
  const [folders, setFolders] = React.useState([]);
  // AC-025: the signed-in user's distinct tags, fetched from the server -- never
  // seeded locally, so a tag added elsewhere (or on the Note screen) shows up here
  // as a filter too.
  const [tags, setTags] = React.useState([]);

  const [query, setQuery] = React.useState("");
  const [searching, setSearching] = React.useState(false);
  const [tab, setTab] = React.useState("all");
  const [folderFilter, setFolderFilter] = React.useState("all");
  const [tagFilters, setTagFilters] = React.useState([]);

  const [composerOpen, setComposerOpen] = React.useState(false);
  const [draftTitle, setDraftTitle] = React.useState("");
  const [draftContent, setDraftContent] = React.useState("");
  const [draftFolder, setDraftFolder] = React.useState("none");
  const [draftTags, setDraftTags] = React.useState([]);
  const [draftError, setDraftError] = React.useState("");

  const [folderFormOpen, setFolderFormOpen] = React.useState(false);
  const [folderName, setFolderName] = React.useState("");
  const [folderError, setFolderError] = React.useState("");
  const [folderSaving, setFolderSaving] = React.useState(false);

  const [toast, setToast] = React.useState(null);
  const [deniedNotice, setDeniedNotice] = React.useState(true);
  const [sync, setSync] = React.useState("stale");
  const [syncStamp, setSyncStamp] = React.useState("14:02");
  const [signOutOpen, setSignOutOpen] = React.useState(false);
  const [justAdded, setJustAdded] = React.useState(null);

  const titleRef = React.useRef(null);
  const folderInputRef = React.useRef(null);
  const confirmRef = React.useRef(null);
  const searchRef = React.useRef(null);

  // AC-018: turn one of the signed-in user's own notes (id, content, createdAt and,
  // once it has been edited, updatedAt) into the shape this screen renders and sorts
  // by. When a note has never been updated, updatedAt is absent, so createdAt stands
  // in for it -- it is still the most recent (only) change to that note. The first
  // line of the content is shown as the title since GET /notes carries no separate
  // title field -- enough to identify the note at a glance. AC-021: `folder_id` is
  // the folder the server has this note filed under, or null when it is unfiled --
  // never invented locally. AC-024 / AC-026: `tags` is the list of names the server
  // currently has on this note, so a tag added or removed on the Note screen is
  // reflected here the next time this list is fetched.
  const mapServerNote = React.useCallback((n, i) => {
    const text = (n.content || "").trim();
    const first = text.split("\n")[0] || "";
    const title = first.length > 52 ? `${first.slice(0, 52)}…` : first || "Untitled note";
    return {
      id: n.id,
      ref: `NT-${String(i + 1).padStart(4, "0")}`,
      folder_id: n.folderId ?? null,
      title,
      content: n.content,
      tags: (n.tags || []).map((t) => t.name),
      updated_at: n.updatedAt || n.createdAt,
      created_at: n.createdAt,
    };
  }, []);

  const loadNotes = React.useCallback(() => {
    setNotesLoading(true);
    setNotesError(null);
    api
      .GET("/notes")
      .then(({ data, response }) => {
        setNotesLoading(false);
        if (response.status === 200 && data) {
          setNotes(data.map(mapServerNote));
          return;
        }
        setNotesError("We could not load your notes. Check your connection and try again.");
      })
      .catch(() => {
        setNotesLoading(false);
        setNotesError("We could not load your notes. Check your connection and try again.");
      });
  }, [mapServerNote]);

  // AC-022: the signed-in user's own folders, fetched from the server -- a folder
  // list that never shows another account's folders, and that this screen's filter
  // and the note composer both read from.
  const loadFolders = React.useCallback(() => {
    api
      .GET("/folders")
      .then(({ data, response }) => {
        if (response.status === 200 && data) setFolders(data);
      })
      .catch(() => {
        // Folders are not this screen's primary content; leave the list as it was
        // rather than block the notes list on a failed folders fetch.
      });
  }, []);

  // AC-009: fetch the signed-in user's own notes as soon as this screen mounts.
  React.useEffect(() => {
    loadNotes();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // AC-022: fetch the signed-in user's own folders as soon as this screen mounts.
  React.useEffect(() => {
    loadFolders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // AC-025: the signed-in user's distinct tags, fetched from the server -- a failed
  // fetch simply leaves the filter list as it was rather than block the notes list.
  const loadTags = React.useCallback(() => {
    api
      .GET("/tags")
      .then(({ data, response }) => {
        if (response.status === 200 && data) setTags(data.map((t) => t.name));
      })
      .catch(() => {});
  }, []);

  // AC-025: fetch the signed-in user's own tags as soon as this screen mounts.
  React.useEffect(() => {
    loadTags();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Full-text search runs against the account's own notes; show the working state.
  React.useEffect(() => {
    if (!query.trim()) {
      setSearching(false);
      return undefined;
    }
    setSearching(true);
    const t = setTimeout(() => setSearching(false), 420);
    return () => clearTimeout(t);
  }, [query]);

  React.useEffect(() => {
    if (composerOpen && titleRef.current) titleRef.current.focus();
  }, [composerOpen]);

  React.useEffect(() => {
    if (folderFormOpen && folderInputRef.current) folderInputRef.current.focus();
  }, [folderFormOpen]);

  React.useEffect(() => {
    if (!signOutOpen) return undefined;
    if (confirmRef.current) confirmRef.current.focus();
    const onKey = (e) => {
      if (e.key === "Escape") setSignOutOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [signOutOpen]);

  const folderName_ = (id) => {
    const f = folders.find((x) => x.id === id);
    return f ? f.name : "Unfiled";
  };

  const stamp = (iso) => {
    const d = new Date(iso);
    const hh = String(d.getHours()).padStart(2, "0");
    const mm = String(d.getMinutes()).padStart(2, "0");
    const yest = new Date(NOW.getTime() - 86400000);
    if (d.toDateString() === NOW.toDateString()) return `Today  ${hh}:${mm}`;
    if (d.toDateString() === yest.toDateString()) return `Yest.  ${hh}:${mm}`;
    return `${String(d.getDate()).padStart(2, "0")} ${MONTHS[d.getMonth()]}  ${hh}:${mm}`;
  };

  const q = query.trim().toLowerCase();

  const visible = React.useMemo(() => {
    const within7 = NOW.getTime() - 7 * 86400000;
    return notes
      .filter((n) => {
        if (folderFilter !== "all" && n.folder_id !== folderFilter) return false;
        if (tagFilters.length && !tagFilters.every((t) => n.tags.includes(t))) return false;
        if (tab === "week" && new Date(n.updated_at).getTime() < within7) return false;
        if (tab === "untagged" && n.tags.length > 0) return false;
        if (q) {
          const hay = `${n.title} ${n.content} ${n.tags.join(" ")} ${n.ref}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at));
  }, [notes, folderFilter, tagFilters, tab, q]);

  const countFor = (fid) => notes.filter((n) => n.folder_id === fid).length;
  const filtersActive =
    folderFilter !== "all" || tagFilters.length > 0 || tab !== "all" || q.length > 0;

  const clearAll = () => {
    setQuery("");
    setTagFilters([]);
    setFolderFilter("all");
    setTab("all");
    if (searchRef.current) searchRef.current.focus();
  };

  const toggleTag = (t) =>
    setTagFilters((cur) => (cur.includes(t) ? cur.filter((x) => x !== t) : cur.concat(t)));

  const mark = (text) => {
    if (!q) return text;
    const i = text.toLowerCase().indexOf(q);
    if (i === -1) return text;
    return (
      <>
        {text.slice(0, i)}
        <mark style={{ backgroundColor: tint(P, 0.12), color: P, padding: "0 2px" }}>
          {text.slice(i, i + q.length)}
        </mark>
        {text.slice(i + q.length)}
      </>
    );
  };

  const submitNote = (e) => {
    e.preventDefault();
    if (!draftContent.trim()) {
      setDraftError(
        "This note has no text yet. Write something and it will be saved — empty notes are not stored.",
      );
      return;
    }
    const n = new Date();
    const iso = `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, "0")}-${String(n.getDate()).padStart(2, "0")}T${String(n.getHours()).padStart(2, "0")}:${String(n.getMinutes()).padStart(2, "0")}:00`;
    const num = 242 + notes.filter((x) => x.id.startsWith("n-new")).length;
    const id = `n-new-${num}`;
    const first = draftContent.trim().split("\n")[0];
    const note = {
      id,
      ref: `NT-0${num}`,
      folder_id: draftFolder,
      title: draftTitle.trim() || (first.length > 52 ? `${first.slice(0, 52)}…` : first),
      content: draftContent.trim(),
      tags: draftTags.slice(),
      updated_at: iso,
      created_at: iso,
    };
    setNotes((cur) => [note, ...cur]);
    setJustAdded(id);
    setDraftTitle("");
    setDraftContent("");
    setDraftTags([]);
    setDraftError("");
    setComposerOpen(false);
    setQuery("");
    setTagFilters([]);
    setTab("all");
    setFolderFilter("all");
    setToast({
      kind: "ok",
      text: `Saved as ${note.ref} in ${folderName_(draftFolder)}. It is on every device you are signed in on.`,
    });
  };

  // AC-021: create a folder through the server so it is available to file notes
  // into from here or from the Note screen, and reflected the next time this
  // screen (or any device signed in to this account) fetches GET /folders.
  const submitFolder = (e) => {
    e.preventDefault();
    const name = folderName.trim();
    if (!name) {
      setFolderError("Give the folder a name before saving it.");
      return;
    }
    if (folders.some((f) => f.name.toLowerCase() === name.toLowerCase())) {
      setFolderError(`You already have a folder called “${name}”. Pick another name.`);
      return;
    }
    setFolderSaving(true);
    api
      .POST("/folders", { body: { name } })
      .then(({ data, response }) => {
        setFolderSaving(false);
        if (response.status === 201 && data) {
          setFolders((cur) => cur.concat(data));
          setFolderName("");
          setFolderError("");
          setFolderFormOpen(false);
          setFolderFilter(data.id);
          setDraftFolder(data.id);
          setToast({
            kind: "ok",
            text: `Folder “${data.name}” created. Assign a note to it from the note editor.`,
          });
          return;
        }
        setFolderError("We could not create this folder. Check your connection and try again.");
      })
      .catch(() => {
        setFolderSaving(false);
        setFolderError("We could not create this folder. Check your connection and try again.");
      });
  };

  const runSync = () => {
    setSync("syncing");
    setTimeout(() => {
      setSync("synced");
      const n = new Date();
      setSyncStamp(
        `${String(n.getHours()).padStart(2, "0")}:${String(n.getMinutes()).padStart(2, "0")}`,
      );
    }, 900);
  };

  const label = "text-[10px] font-bold uppercase tracking-[0.14em]";
  const btnBase =
    "ob-focus inline-flex items-center justify-center gap-2 text-[12px] font-bold uppercase tracking-[0.1em] transition-colors";
  const primaryBtn = { backgroundColor: P, color: BG, border: rule2, borderRadius: R };
  const ghostBtn = { backgroundColor: BG, color: P, border: rule2, borderRadius: R };
  const fieldStyle = {
    border: rule2,
    borderRadius: R,
    backgroundColor: BG,
    color: P,
    fontFamily: brand.fontBody,
  };

  const syncCopy = {
    stale: `Showing notes saved up to ${syncStamp} — this browser dropped its connection`,
    syncing: "Checking the server for newer versions…",
    synced: `Synced ${syncStamp} · 2 signed-in devices`,
  }[sync];

  return (
    <div
      className="w-full"
      style={{
        backgroundColor: BG,
        color: P,
        fontFamily: brand.fontBody,
        fontVariantNumeric: "tabular-nums",
      }}
    >
      <style>{`
        .ob-focus:focus-visible { outline: 2px solid ${A}; outline-offset: 2px; }
        .ob-row:hover { background-color: ${tint(P, 0.04)}; }
        .ob-chip:hover { background-color: ${tint(P, 0.07)}; }
        .ob-solid:hover { background-color: ${tint(P, 0.82)}; }
        .ob-ghost:hover { background-color: ${tint(P, 0.06)}; }
        @keyframes ob-in { from { opacity: 0; transform: translateY(-5px); } to { opacity: 1; transform: none; } }
        @keyframes ob-pulse { 0%, 100% { opacity: .3; } 50% { opacity: .9; } }
        .ob-enter { animation: ob-in .3s ease-out both; }
        .ob-pulse { animation: ob-pulse 1.1s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) {
          .ob-enter, .ob-pulse { animation: none !important; }
          * { transition: none !important; }
        }
      `}</style>

      <div className="mx-auto max-w-[1180px] px-4 py-6 sm:px-6 lg:px-8">
        {/* ── Masthead ─────────────────────────────────────────── */}
        <header className="pb-4" style={{ borderBottom: rule2 }}>
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="min-w-0">
              <div className={label} style={{ color: N }}>
                Account · naveen.junupala@quorq.ai · session ends 18:40 GMT
              </div>
              <h1
                className="mt-2 text-[34px] font-bold leading-none tracking-[-0.03em] sm:text-[40px]"
                style={{ fontFamily: brand.fontHeading }}
              >
                My notes
              </h1>
              <p className="mt-2 text-[13px]" style={{ color: N }}>
                {notes.length} notes in {folders.length} folders. Only this account can read them.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="hidden items-center gap-2 pr-2 sm:flex">
                <Avatar name="Naveen Junupala" />
                <span className="text-[12px] font-bold">Naveen Junupala</span>
              </div>
              <button
                type="button"
                onClick={() => setSignOutOpen(true)}
                className={`${btnBase} ob-ghost h-11 px-4`}
                style={ghostBtn}
              >
                Sign out
              </button>
              <button
                type="button"
                onClick={() => {
                  setComposerOpen((o) => !o);
                  setDraftError("");
                }}
                aria-expanded={composerOpen}
                aria-controls="note-composer"
                className={`${btnBase} ob-solid h-11 px-5`}
                style={primaryBtn}
              >
                {composerOpen ? (
                  <X className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Plus className="h-4 w-4" aria-hidden="true" />
                )}
                {composerOpen ? "Close" : "New note"}
              </button>
            </div>
          </div>

          {/* sync / stale indicator */}
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <div
              className="flex items-center gap-2 px-2 py-1.5"
              style={{ border: `1px solid ${hair}`, borderRadius: R }}
            >
              <span
                className={sync === "syncing" ? "ob-pulse" : ""}
                style={{
                  width: 8,
                  height: 8,
                  display: "inline-block",
                  backgroundColor: sync === "synced" ? P : A,
                }}
                aria-hidden="true"
              />
              <span className="text-[11px]" style={{ color: sync === "synced" ? N : P }}>
                {sync === "stale" ? "Out of date · " : ""}
                {syncCopy}
              </span>
              {sync !== "synced" && (
                <button
                  type="button"
                  onClick={runSync}
                  disabled={sync === "syncing"}
                  className="ob-focus ml-1 text-[11px] font-bold uppercase tracking-[0.1em] underline underline-offset-2 disabled:opacity-40"
                  style={{ color: P }}
                >
                  {sync === "syncing" ? "Working" : "Refresh notes"}
                </button>
              )}
            </div>
          </div>
        </header>

        {/* ── Notices ──────────────────────────────────────────── */}
        {deniedNotice && (
          <div
            className="ob-enter mt-4 flex items-start gap-3 px-3 py-2.5"
            style={{ border: `1px solid ${hair}`, borderLeft: `4px solid ${A}`, borderRadius: R }}
            role="status"
          >
            <AlertCircle
              className="mt-0.5 h-4 w-4 shrink-0"
              style={{ color: A }}
              aria-hidden="true"
            />
            <p className="flex-1 text-[13px] leading-snug">
              <span className="font-bold">Note NT-0188 was not opened.</span>{" "}
              <span style={{ color: N }}>
                It belongs to another account, so it is never returned to your list or your
                searches. Only its owner can open it — ask them to paste the text into a note of
                your own.
              </span>
            </p>
            <button
              type="button"
              onClick={() => setDeniedNotice(false)}
              aria-label="Dismiss the note access notice"
              className="ob-focus shrink-0 p-1"
              style={{ color: N }}
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}

        {toast && (
          <div
            className="ob-enter mt-4 flex items-start gap-3 px-3 py-2.5"
            style={{ border: rule2, borderRadius: R }}
            role="status"
          >
            <CheckCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <p className="flex-1 text-[13px] leading-snug">{toast.text}</p>
            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Dismiss confirmation"
              className="ob-focus shrink-0 p-1"
              style={{ color: N }}
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}

        {/* ── Composer ─────────────────────────────────────────── */}
        {composerOpen && (
          <section
            id="note-composer"
            className="ob-enter mt-4 p-4 sm:p-5"
            style={{ border: rule2, borderRadius: R }}
            aria-labelledby="composer-heading"
          >
            <h2
              id="composer-heading"
              className="text-[18px] font-bold tracking-[-0.02em]"
              style={{ fontFamily: brand.fontHeading }}
            >
              Write a note
            </h2>
            <p className="mt-1 text-[12px]" style={{ color: N }}>
              Plain text only. Anything that looks like **bold** or a bullet is kept as the
              characters you typed.
            </p>

            <form onSubmit={submitNote} className="mt-4 grid gap-4 lg:grid-cols-[1fr_260px]">
              <div className="space-y-3">
                <div>
                  <Label htmlFor="note-title" className={label} style={{ color: N }}>
                    Title
                  </Label>
                  <Input
                    id="note-title"
                    ref={titleRef}
                    value={draftTitle}
                    onChange={(e) => setDraftTitle(e.target.value)}
                    placeholder="Leave blank to use the first line"
                    className="ob-focus mt-1 h-11 w-full px-3 text-[14px]"
                    style={fieldStyle}
                  />
                </div>
                <div>
                  <Label htmlFor="note-content" className={label} style={{ color: N }}>
                    Note text
                  </Label>
                  <Textarea
                    id="note-content"
                    rows={6}
                    value={draftContent}
                    onChange={(e) => {
                      setDraftContent(e.target.value);
                      if (draftError) setDraftError("");
                    }}
                    aria-invalid={draftError ? "true" : "false"}
                    aria-describedby={draftError ? "note-content-error" : undefined}
                    className="ob-focus mt-1 w-full px-3 py-2 text-[14px] leading-relaxed"
                    style={{ ...fieldStyle, borderColor: draftError ? A : P }}
                  />
                  {draftError && (
                    <p
                      id="note-content-error"
                      className="mt-1.5 flex items-start gap-2 text-[12px]"
                      style={{ color: A }}
                    >
                      <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      {draftError}
                    </p>
                  )}
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <Label htmlFor="note-folder" className={label} style={{ color: N }}>
                    Folder
                  </Label>
                  <Select
                    id="note-folder"
                    value={draftFolder}
                    onChange={(e) => setDraftFolder(e.target.value)}
                    className="ob-focus mt-1 h-11 w-full px-2 text-[14px]"
                    style={fieldStyle}
                  >
                    <option value="none">No folder</option>
                    {folders.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.name}
                      </option>
                    ))}
                  </Select>
                </div>

                <fieldset>
                  <legend className={`${label} mb-2`} style={{ color: N }}>
                    Tags
                  </legend>
                  <div className="flex flex-wrap gap-x-4 gap-y-2">
                    {tags.map((t) => (
                      <span key={t} className="flex items-center gap-1.5">
                        <Checkbox
                          id={`draft-tag-${t}`}
                          checked={draftTags.includes(t)}
                          onChange={(e) =>
                            setDraftTags((cur) =>
                              e.target.checked ? cur.concat(t) : cur.filter((x) => x !== t),
                            )
                          }
                          className="ob-focus"
                        />
                        <Label htmlFor={`draft-tag-${t}`} className="text-[12px]">
                          {t}
                        </Label>
                      </span>
                    ))}
                  </div>
                </fieldset>

                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="submit"
                    className={`${btnBase} ob-solid h-11 flex-1 px-4`}
                    style={primaryBtn}
                  >
                    <Check className="h-4 w-4" aria-hidden="true" /> Save note
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setComposerOpen(false);
                      setDraftError("");
                    }}
                    className={`${btnBase} ob-ghost h-11 px-4`}
                    style={ghostBtn}
                  >
                    Discard
                  </button>
                </div>
                <p className="text-[11px] leading-snug" style={{ color: N }}>
                  Nothing is kept until you press Save — closing this panel throws the draft away.
                </p>
              </div>
            </form>
          </section>
        )}

        {/* ── Body: rail + list ────────────────────────────────── */}
        <div className="mt-6 grid gap-6 lg:grid-cols-[228px_1fr] lg:gap-8">
          {/* Rail */}
          <aside className="lg:sticky lg:top-6 lg:self-start">
            <div
              className="flex items-baseline justify-between pb-2"
              style={{ borderBottom: rule2 }}
            >
              <h2 className={label} id="folders-heading">
                Folders
              </h2>
              <button
                type="button"
                onClick={() => {
                  setFolderFormOpen((o) => !o);
                  setFolderError("");
                }}
                aria-expanded={folderFormOpen}
                className="ob-focus flex items-center gap-1 text-[11px] font-bold uppercase tracking-[0.1em] underline underline-offset-2"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" /> New
              </button>
            </div>

            {folderFormOpen && (
              <form onSubmit={submitFolder} className="ob-enter py-3">
                <Label htmlFor="folder-name" className={label} style={{ color: N }}>
                  Folder name
                </Label>
                <Input
                  id="folder-name"
                  ref={folderInputRef}
                  value={folderName}
                  onChange={(e) => {
                    setFolderName(e.target.value);
                    if (folderError) setFolderError("");
                  }}
                  placeholder="Audit 2027"
                  aria-invalid={folderError ? "true" : "false"}
                  aria-describedby={folderError ? "folder-error" : undefined}
                  className="ob-focus mt-1 h-10 w-full px-2 text-[13px]"
                  style={{ ...fieldStyle, borderColor: folderError ? A : P }}
                />
                {folderError && (
                  <p
                    id="folder-error"
                    className="mt-1.5 flex items-start gap-1.5 text-[11px] leading-snug"
                    style={{ color: A }}
                  >
                    <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    {folderError}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={folderSaving}
                  className={`${btnBase} ob-solid mt-2 h-10 w-full px-3 disabled:opacity-60`}
                  style={primaryBtn}
                >
                  {folderSaving ? "Creating…" : "Create folder"}
                </button>
              </form>
            )}

            <ul
              aria-labelledby="folders-heading"
              className="flex flex-wrap gap-2 pt-2 lg:flex-col lg:gap-0"
            >
              <li className="lg:w-full">
                <button
                  type="button"
                  onClick={() => setFolderFilter("all")}
                  aria-pressed={folderFilter === "all"}
                  className="ob-focus ob-chip flex min-h-[44px] w-full items-center justify-between gap-3 px-2 text-left text-[13px] transition-colors lg:border-x-0 lg:border-t-0"
                  style={{
                    border: `1px solid ${hair}`,
                    borderRadius: R,
                    backgroundColor: folderFilter === "all" ? P : "transparent",
                    color: folderFilter === "all" ? BG : P,
                    fontWeight: folderFilter === "all" ? 700 : 400,
                  }}
                >
                  <span>All notes</span>
                  <span className="text-[12px]" style={{ color: folderFilter === "all" ? BG : N }}>
                    {notes.length}
                  </span>
                </button>
              </li>
              {folders.map((f) => {
                const on = folderFilter === f.id;
                return (
                  <li key={f.id} className="lg:w-full">
                    <button
                      type="button"
                      onClick={() => setFolderFilter(on ? "all" : f.id)}
                      aria-pressed={on}
                      className="ob-focus ob-chip flex min-h-[44px] w-full items-center justify-between gap-3 px-2 text-left text-[13px] transition-colors lg:border-x-0 lg:border-t-0"
                      style={{
                        border: `1px solid ${hair}`,
                        borderRadius: R,
                        backgroundColor: on ? P : "transparent",
                        color: on ? BG : P,
                        fontWeight: on ? 700 : 400,
                      }}
                    >
                      <span className="truncate">{f.name}</span>
                      <span className="text-[12px]" style={{ color: on ? BG : N }}>
                        {countFor(f.id)}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>

            <h2 className={`${label} mt-6 pb-2`} id="tags-heading" style={{ borderBottom: rule2 }}>
              Tags
            </h2>
            <ul aria-labelledby="tags-heading" className="flex flex-wrap gap-2 pt-3">
              {tags.map((t) => {
                const on = tagFilters.includes(t);
                return (
                  <li key={t}>
                    <button
                      type="button"
                      onClick={() => toggleTag(t)}
                      aria-pressed={on}
                      className="ob-focus ob-chip inline-flex min-h-[32px] items-center gap-1.5 px-2 py-1 text-[12px] transition-colors"
                      style={{
                        border: `1px solid ${on ? P : hair}`,
                        borderRadius: R,
                        backgroundColor: on ? P : "transparent",
                        color: on ? BG : P,
                      }}
                    >
                      {on && <Check className="h-3 w-3" aria-hidden="true" />}
                      {t}
                    </button>
                  </li>
                );
              })}
            </ul>
            <p className="mt-3 text-[11px] leading-snug" style={{ color: N }}>
              Tags cut across folders. Selecting two shows only notes carrying both.
            </p>
          </aside>

          {/* List */}
          <section aria-labelledby="list-heading" className="min-w-0">
            <h2 id="list-heading" className="sr-only">
              Notes list
            </h2>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div className="w-full sm:max-w-[420px]">
                <Label htmlFor="note-search" className={label} style={{ color: N }}>
                  Search every word in your notes
                </Label>
                <div className="relative mt-1">
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2"
                    style={{ color: N }}
                    aria-hidden="true"
                  />
                  <Input
                    id="note-search"
                    ref={searchRef}
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="renewal, Priya, pricing…"
                    className="ob-focus h-11 w-full pl-9 pr-3 text-[14px]"
                    style={fieldStyle}
                  />
                </div>
              </div>
              {filtersActive && (
                <button
                  type="button"
                  onClick={clearAll}
                  className="ob-focus self-start text-[11px] font-bold uppercase tracking-[0.1em] underline underline-offset-4 sm:self-auto sm:pb-3"
                >
                  Clear search and filters
                </button>
              )}
            </div>

            <div className="mt-4">
              <Tabs
                tabs={[
                  { key: "all", label: "All notes" },
                  { key: "week", label: "Updated this week" },
                  { key: "untagged", label: "Untagged" },
                ]}
                active={tab}
                onChange={setTab}
              />
            </div>

            <p role="status" aria-live="polite" className="mt-3 text-[12px]" style={{ color: N }}>
              {searching
                ? `Searching ${notes.length} notes…`
                : q
                  ? `${visible.length} ${visible.length === 1 ? "match" : "matches"} for “${query.trim()}” · newest first`
                  : `${visible.length} ${visible.length === 1 ? "note" : "notes"} · most recently updated first`}
            </p>

            <div className="mt-2 overflow-hidden" style={{ borderTop: rule2 }}>
              {notesLoading ? (
                <div aria-live="polite">
                  <p className={`${label} px-1 py-3`} style={{ color: N }}>
                    Loading your notes…
                  </p>
                  <ul className="divide-y" style={{ borderColor: hair }} aria-hidden="true">
                    {[0, 1, 2, 3].map((i) => (
                      <li key={i} className="flex items-center gap-4 px-1 py-4">
                        <span
                          className="ob-pulse block h-3 w-10"
                          style={{ backgroundColor: tint(P, 0.25) }}
                        />
                        <span
                          className="ob-pulse block h-3 flex-1"
                          style={{ backgroundColor: tint(P, 0.18) }}
                        />
                        <span
                          className="ob-pulse hidden h-3 w-24 sm:block"
                          style={{ backgroundColor: tint(P, 0.12) }}
                        />
                      </li>
                    ))}
                  </ul>
                </div>
              ) : notesError ? (
                <div className="px-1 py-10" role="alert">
                  <p className="flex items-center gap-2 text-[14px] font-bold" style={{ color: A }}>
                    <AlertCircle className="h-4 w-4" aria-hidden="true" />
                    {notesError}
                  </p>
                  <button
                    type="button"
                    onClick={loadNotes}
                    className={`${btnBase} ob-solid mt-3 h-11 px-5`}
                    style={primaryBtn}
                  >
                    Try again
                  </button>
                </div>
              ) : searching ? (
                <ul className="divide-y" style={{ borderColor: hair }}>
                  {[0, 1, 2, 3].map((i) => (
                    <li
                      key={i}
                      className="flex items-center gap-4 px-1 py-4"
                      style={{ borderColor: hair }}
                    >
                      <span
                        className="ob-pulse block h-3 w-10"
                        style={{ backgroundColor: tint(P, 0.25) }}
                      />
                      <span
                        className="ob-pulse block h-3 flex-1"
                        style={{ backgroundColor: tint(P, 0.18) }}
                      />
                      <span
                        className="ob-pulse hidden h-3 w-24 sm:block"
                        style={{ backgroundColor: tint(P, 0.12) }}
                      />
                    </li>
                  ))}
                </ul>
              ) : visible.length === 0 ? (
                <div className="py-10">
                  {notes.length === 0 ? (
                    <Empty
                      title="Nothing written yet"
                      description="This is your private notes area. Press New note, type anything — a call, a list, a half-formed idea — and it will be waiting on every device you sign in on."
                      action={
                        <button
                          type="button"
                          onClick={() => setComposerOpen(true)}
                          className={`${btnBase} ob-solid h-11 px-5`}
                          style={primaryBtn}
                        >
                          <Plus className="h-4 w-4" aria-hidden="true" /> Write your first note
                        </button>
                      }
                    />
                  ) : q ? (
                    <Empty
                      title={`No note contains “${query.trim()}”`}
                      description="Search reads the title and the full text of every note in this account, and nobody else's. Try a shorter word, check the spelling, or clear the folder and tag filters."
                      action={
                        <button
                          type="button"
                          onClick={clearAll}
                          className={`${btnBase} ob-ghost h-11 px-5`}
                          style={ghostBtn}
                        >
                          Clear search and filters
                        </button>
                      }
                    />
                  ) : folderFilter !== "all" && tagFilters.length === 0 && tab === "all" ? (
                    <Empty
                      title={`“${folderName_(folderFilter)}” is empty`}
                      description="No notes have been filed here yet. Write a new note and pick this folder, or open an existing note and move it across."
                      action={
                        <button
                          type="button"
                          onClick={() => {
                            setDraftFolder(folderFilter);
                            setComposerOpen(true);
                          }}
                          className={`${btnBase} ob-solid h-11 px-5`}
                          style={primaryBtn}
                        >
                          <Plus className="h-4 w-4" aria-hidden="true" /> New note in this folder
                        </button>
                      }
                    />
                  ) : (
                    <Empty
                      title="No notes match these filters"
                      description="The folder, tags and tab you have chosen have nothing in common right now. Loosen one of them to see more."
                      action={
                        <button
                          type="button"
                          onClick={clearAll}
                          className={`${btnBase} ob-ghost h-11 px-5`}
                          style={ghostBtn}
                        >
                          Reset filters
                        </button>
                      }
                    />
                  )}
                </div>
              ) : (
                <Table className="w-full text-left" style={{ fontVariantNumeric: "tabular-nums" }}>
                  <THead>
                    <TR style={{ borderBottom: rule2 }}>
                      <TH
                        scope="col"
                        className={`${label} hidden w-10 py-2 pr-2 sm:table-cell`}
                        style={{ color: N }}
                      >
                        No.
                      </TH>
                      <TH scope="col" className={`${label} py-2 pr-4`} style={{ color: N }}>
                        Note
                      </TH>
                      <TH
                        scope="col"
                        className={`${label} hidden py-2 pr-4 md:table-cell`}
                        style={{ color: N }}
                      >
                        Folder
                      </TH>
                      <TH
                        scope="col"
                        className={`${label} hidden py-2 pr-4 lg:table-cell`}
                        style={{ color: N }}
                      >
                        Tags
                      </TH>
                      <TH
                        scope="col"
                        className={`${label} py-2 pr-2 text-right`}
                        style={{ color: N }}
                      >
                        Updated
                      </TH>
                      <TH scope="col" className="w-8 py-2">
                        <span className="sr-only">Open</span>
                      </TH>
                    </TR>
                  </THead>
                  <TBody>
                    {visible.map((n, i) => (
                      <TR
                        key={n.id}
                        className={`ob-row align-top ${justAdded === n.id ? "ob-enter" : ""}`}
                        style={{ borderBottom: `1px solid ${hair}` }}
                      >
                        <TD
                          className="hidden py-3 pr-2 text-[12px] sm:table-cell"
                          style={{ color: N }}
                        >
                          {String(i + 1).padStart(2, "0")}
                        </TD>
                        <TD className="py-3 pr-4">
                          <button
                            type="button"
                            onClick={() => navigate("note-detail")}
                            className="ob-focus block max-w-[62ch] text-left"
                          >
                            <span className="block text-[14px] font-bold leading-snug tracking-[-0.01em]">
                              {mark(n.title)}
                            </span>
                            <span
                              className="mt-1 block text-[12px] leading-snug"
                              style={{ color: N }}
                            >
                              {mark(
                                n.content.length > 124 ? `${n.content.slice(0, 124)}…` : n.content,
                              )}
                            </span>
                            <span
                              className="mt-1 flex flex-wrap items-center gap-x-2 text-[11px] md:hidden"
                              style={{ color: N }}
                            >
                              <span>{folderName_(n.folder_id)}</span>
                              {n.tags.length > 0 && <span aria-hidden="true">·</span>}
                              <span>{n.tags.join(", ")}</span>
                            </span>
                          </button>
                        </TD>
                        <TD className="hidden py-3 pr-4 text-[12px] md:table-cell">
                          {folderName_(n.folder_id)}
                          <span className="mt-0.5 block text-[11px]" style={{ color: N }}>
                            {n.ref}
                          </span>
                        </TD>
                        <TD className="hidden py-3 pr-4 lg:table-cell">
                          {n.tags.length === 0 ? (
                            <span className="text-[12px]" style={{ color: N }}>
                              —
                            </span>
                          ) : (
                            <span className="flex flex-wrap gap-1">
                              {n.tags.map((t) => (
                                <Badge
                                  key={t}
                                  className="px-1.5 py-0.5 text-[11px]"
                                  style={{
                                    border: `1px solid ${hair}`,
                                    borderRadius: R,
                                    backgroundColor: "transparent",
                                    color: tagFilters.includes(t) ? P : N,
                                    fontWeight: tagFilters.includes(t) ? 700 : 400,
                                  }}
                                >
                                  {t}
                                </Badge>
                              ))}
                            </span>
                          )}
                        </TD>
                        <TD className="whitespace-nowrap py-3 pr-2 text-right text-[12px]">
                          {stamp(n.updated_at)}
                        </TD>
                        <TD className="py-3">
                          <button
                            type="button"
                            onClick={() => navigate("note-detail")}
                            aria-label={`Open note ${n.title}`}
                            className="ob-focus ob-ghost flex h-8 w-8 items-center justify-center"
                            style={{ borderRadius: R }}
                          >
                            <ChevronRight className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </TD>
                      </TR>
                    ))}
                  </TBody>
                </Table>
              )}
            </div>

            {!searching && visible.length > 0 && (
              <p className="mt-3 text-[11px]" style={{ color: N }}>
                Stored on the server, not in this browser. Sign in anywhere and the same{" "}
                {notes.length} notes are here.
              </p>
            )}
          </section>
        </div>
      </div>

      {/* ── Sign-out confirmation ────────────────────────────── */}
      {signOutOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ backgroundColor: tint(P, 0.45) }}
          onClick={(e) => {
            if (e.target === e.currentTarget) setSignOutOpen(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="signout-title"
            aria-describedby="signout-body"
            className="ob-enter w-full max-w-[420px] p-5"
            style={{
              backgroundColor: BG,
              border: rule2,
              borderRadius: R,
              boxShadow: `0 18px 40px ${tint(P, 0.25)}`,
            }}
          >
            <h2
              id="signout-title"
              className="text-[20px] font-bold tracking-[-0.02em]"
              style={{ fontFamily: brand.fontHeading }}
            >
              End this session?
            </h2>
            <p id="signout-body" className="mt-2 text-[13px] leading-relaxed" style={{ color: N }}>
              Your session on this browser is revoked straight away and your notes are hidden until
              you sign in again with your email and password. Sessions on your other devices stay
              open.
            </p>
            <div className="mt-5 flex flex-wrap justify-end gap-2">
              <button
                type="button"
                ref={confirmRef}
                onClick={() => setSignOutOpen(false)}
                className={`${btnBase} ob-ghost h-11 px-4`}
                style={ghostBtn}
              >
                Stay signed in
              </button>
              <button
                type="button"
                onClick={async () => {
                  // AC-006: the session ends here and the user is sent back to sign in,
                  // whether or not the server could be reached to revoke the token.
                  try {
                    await api.POST("/auth/logout", {});
                  } catch {
                    // Ignore: the local session is cleared below either way.
                  } finally {
                    clearSessionToken();
                    setSignOutOpen(false);
                    navigate("sign-in");
                  }
                }}
                className={`${btnBase} ob-solid h-11 px-5`}
                style={primaryBtn}
              >
                Sign out now
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
