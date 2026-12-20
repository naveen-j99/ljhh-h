// @ts-nocheck -- generated from the approved design under its JS runtime contract; not hand-written TypeScript.

import React from "react";

import * as UI from "@/lib/ui";
import { Icons } from "@/lib/icons";
import { brand } from "@/lib/brand";
import { useNavigate } from "@/lib/navigate";
import { api } from "@/api/client";

const { Input, Textarea, Label, Select, Table, THead, TBody, TR, TH, TD, Empty } = UI;

const {
  Plus,
  Check,
  X,
  ChevronRight,
  User,
  FileText,
  Clock,
  Trash,
  Edit,
  ArrowLeft,
  AlertCircle,
  CheckCircle,
} = Icons;

const RATE_CARD = `Agreed with Marcus Pelham on 27 Nov. Rates hold until 30 Jun 2027.

Day rates, ex VAT
Principal    1,150
Senior         870
Analyst        540

**Not bold.** Marcus asked for the headings in bold. This app keeps plain text only, so the asterisks stay exactly as typed.

Terms
- 28-day payment. No retainer discount below 12 days a month.
- Travel billed at cost. Receipts go to accounts, not into this note.
- Rate review every 1 Apr, 30 days' notice either side.

Previous schedule: "Q3 retainer terms - Pelham & Reed" sits in Marcus's own account, not mine.

Open items
1. Send the signed schedule to accounts@pelhamreed.example by Fri 4 Dec.
2. Ask Dana whether the Mercer brief falls under the same rates.
3. Check that the analyst rate covers the two placement weeks in Feb.`;

const INITIAL_NOTES = [
  {
    id: "n_4821",
    user_id: "u_1",
    folder_id: "f_client",
    title: "Rate card — Pelham & Reed, FY27",
    content: RATE_CARD,
    created_at: "2026-11-06T09:41:00",
    updated_at: "2026-11-29T14:12:00",
    tags: [
      { id: "t_billing", name: "billing" },
      { id: "t_pelham-reed", name: "pelham-reed" },
      { id: "t_q4", name: "q4" },
    ],
  },
  {
    id: "n_4777",
    user_id: "u_1",
    folder_id: "f_client",
    title: "Kickoff call — Linnea Harkness, Vantage Freight",
    content:
      "Linnea Harkness, Head of Ops at Vantage Freight. Call 24 Nov, 45 minutes.\n\nWhat they want: depot handover cut from 40 minutes to 25 before the February peak.\nConstraint: no new hires until Q2, so it has to come out of scheduling.\n\nNext: two-page scope by 2 Dec. Linnea signs it off, Rahul holds the budget.",
    created_at: "2026-11-24T11:05:00",
    updated_at: "2026-11-27T16:48:00",
    tags: [
      { id: "t_calls", name: "calls" },
      { id: "t_vantage", name: "vantage" },
    ],
  },
  {
    id: "n_4810",
    user_id: "u_1",
    folder_id: "f_client",
    title: "Handover — Dana picks up the Mercer brief",
    content:
      "Dana Okonjo takes the Mercer brief from 1 Dec.\n\nHanded over: the audit spreadsheet, the November call notes, the contact at Mercer (Priya Venn).\nStill mine: the rate schedule and anything invoiced before 30 Nov.\n\nDana asked for the old deck. It is on the shared drive, not in here.",
    created_at: "2026-11-28T08:20:00",
    updated_at: "2026-11-28T08:20:00",
    tags: [
      { id: "t_handover", name: "handover" },
      { id: "t_follow-up", name: "follow-up" },
    ],
  },
  {
    id: "n_4830",
    user_id: "u_1",
    folder_id: "f_client",
    title: "Untitled note",
    content: "",
    created_at: "2026-11-30T08:02:00",
    updated_at: "2026-11-30T08:02:00",
    tags: [],
  },
  {
    id: "n_4699",
    user_id: "u_1",
    folder_id: "f_admin",
    title: "Invoice chase — week of 23 Nov",
    content:
      "Chase list, week of 23 Nov.\n\nPelham & Reed    INV-2291    4,620    sent 12 Nov, due 10 Dec\nVantage Freight  INV-2287    1,980    overdue 9 days, Rahul chasing internally\nMercer           INV-2283    3,150    paid 25 Nov",
    created_at: "2026-11-23T07:55:00",
    updated_at: "2026-11-30T07:10:00",
    tags: [{ id: "t_billing", name: "billing" }],
  },
  {
    id: "n_4512",
    user_id: "u_1",
    folder_id: "f_read",
    title: "Reading list for Q1 planning",
    content:
      "For Q1 planning:\n- The scheduling chapter Linnea mentioned (Hopp, 2011).\n- Rahul’s internal memo on depot throughput, October.\n- Anything readable on 28-day terms and cash flow.",
    created_at: "2026-10-30T19:22:00",
    updated_at: "2026-11-18T21:04:00",
    tags: [],
  },
];

const FOREIGN_NOTE = {
  id: "n_9c03",
  title: "Q3 retainer terms — Pelham & Reed",
  owner: "marcus.pelham@pelhamreed.example",
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function fmtDate(iso) {
  const d = new Date(iso);
  return d.getDate() + " " + MONTHS[d.getMonth()] + " " + d.getFullYear();
}

function fmtTime(iso) {
  const d = new Date(iso);
  const p = (n) => (n < 10 ? "0" + n : "" + n);
  return p(d.getHours()) + ":" + p(d.getMinutes());
}

function fmtStamp(iso) {
  return fmtDate(iso) + ", " + fmtTime(iso);
}

function countWords(text) {
  const t = (text || "").trim();
  if (!t) return 0;
  return t.split(/\s+/).filter(Boolean).length;
}

export default function Screen() {
  const navigate = useNavigate();
  const INK = brand.primaryColor;
  const ACCENT = brand.accentColor;
  const MUTED = brand.neutralColor;
  const BG = brand.backgroundColor;
  const HAIR = INK + "26";
  const TINT = INK + "0a";
  const R = brand.radius;

  const [notes, setNotes] = React.useState(INITIAL_NOTES);
  // AC-021 / AC-022 / AC-023: the signed-in user's own folders, fetched from the
  // server so this screen offers the same folders Notes.tsx does -- this note can
  // be assigned to, moved between, or removed from any of them.
  const [folders, setFolders] = React.useState([]);
  const [activeId, setActiveId] = React.useState("n_4821");
  const [mode, setMode] = React.useState("read");
  const [draft, setDraft] = React.useState({ title: "", content: "" });
  const [busy, setBusy] = React.useState(null); // 'saving' | 'deleting'
  // AC-020: which note id is currently being fetched for the reading view, and the
  // error (keyed by note id) when that fetch did not come back with its content.
  const [loadingNoteId, setLoadingNoteId] = React.useState(null);
  const [readError, setReadError] = React.useState(null); // { id, message }
  const [saveError, setSaveError] = React.useState(false);
  const [fieldErrors, setFieldErrors] = React.useState({});
  const [flash, setFlash] = React.useState(null); // { kind, text }
  const [confirmDelete, setConfirmDelete] = React.useState(false);
  const [deleteError, setDeleteError] = React.useState(false);
  const [discardNext, setDiscardNext] = React.useState(null);
  const [denied, setDenied] = React.useState(null);
  const [deleted, setDeleted] = React.useState(null);
  const [tagInput, setTagInput] = React.useState("");
  const [tagError, setTagError] = React.useState(null);
  const [tagBusy, setTagBusy] = React.useState(false);
  // AC-025: the signed-in user's distinct tags, fetched from the server so the
  // quick-add suggestions and the datalist offer tags already used elsewhere.
  const [allTags, setAllTags] = React.useState([]);

  const timers = React.useRef([]);
  const seq = React.useRef(4831);
  const dialogRef = React.useRef(null);
  const deleteBtnRef = React.useRef(null);
  const titleRef = React.useRef(null);

  React.useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const later = (fn, ms) => {
    const t = setTimeout(fn, ms);
    timers.current.push(t);
  };

  // AC-020: fetch one note's full plain-text content by id and drop it into the local
  // copy of that note. Title, folder and tags are not part of this response -- they
  // stay whatever the list already held -- only `content` (and when it was created)
  // come from the server.
  function loadNote(id) {
    setLoadingNoteId(id);
    setReadError(null);
    api
      .GET("/notes/{id}", { params: { path: { id } } })
      .then(({ data, response }) => {
        setLoadingNoteId((cur) => (cur === id ? null : cur));
        if (response.status === 200 && data) {
          setNotes((prev) =>
            prev.map((n) =>
              n.id === id
                ? {
                    ...n,
                    content: data.content,
                    created_at: data.createdAt,
                    folder_id: data.folderId ?? null,
                  }
                : n,
            ),
          );
          return;
        }
        setReadError({
          id,
          message: "We could not load this note. Check your connection and try again.",
        });
      })
      .catch(() => {
        setLoadingNoteId((cur) => (cur === id ? null : cur));
        setReadError({
          id,
          message: "We could not load this note. Check your connection and try again.",
        });
      });
  }

  // AC-020: the note open when this screen first renders is itself a selection --
  // fetch its full content from the server rather than show only the placeholder
  // the list already had for it.
  React.useEffect(() => {
    loadNote(activeId);
    // Only the note open when this screen mounts; later selections load through
    // openNote below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // AC-022: the folders this note can be filed into, fetched once this screen
  // mounts. Folders are context for the note, not its own content, so a failed
  // fetch simply leaves the list empty rather than blocking reading or editing it.
  React.useEffect(() => {
    api
      .GET("/folders")
      .then(({ data, response }) => {
        if (response.status === 200 && data) setFolders(data);
      })
      .catch(() => {});
  }, []);

  // AC-025: the signed-in user's distinct tags, fetched once this screen mounts, so
  // the quick-add suggestions and the datalist offer tags already used elsewhere,
  // not made-up ones. A failed fetch simply leaves the list empty.
  React.useEffect(() => {
    api
      .GET("/tags")
      .then(({ data, response }) => {
        if (response.status === 200 && data) setAllTags(data);
      })
      .catch(() => {});
  }, []);

  const dialogOpen = confirmDelete || !!discardNext;
  React.useEffect(() => {
    if (!dialogOpen) return;
    const el = dialogRef.current;
    if (!el) return;
    const target = el.querySelector("[data-autofocus]") || el.querySelector("button");
    if (target) target.focus();
  }, [dialogOpen]);

  const note = notes.find((n) => n.id === activeId);
  const folderName = note
    ? (folders.find((f) => f.id === note.folder_id) || {}).name || "No folder"
    : "";
  const dirty =
    mode === "edit" && note && (draft.title !== note.title || draft.content !== note.content);

  // ---------- actions ----------

  function startEdit() {
    if (!note) return;
    setDraft({ title: note.title, content: note.content });
    setFieldErrors({});
    setSaveError(false);
    setFlash(null);
    setMode("edit");
    later(() => titleRef.current && titleRef.current.focus(), 40);
  }

  function handleSave() {
    const title = draft.title.trim();
    const content = draft.content;
    const errs = {};
    if (!title) errs.title = "Give the note a title so you can pick it out of the list.";
    // AC-012: an empty note is never sent to the server -- the field is flagged and
    // nothing is stored until there is text to save.
    if (!content.trim()) errs.content = "A note needs some text before it can be saved.";
    setFieldErrors(errs);
    if (Object.keys(errs).length) {
      setSaveError(false);
      return;
    }
    setSaveError(false);

    if (note.saved === false) {
      // AC-011 / AC-013: a note started from "New note" has never been saved -- this is
      // the save the API backs this sprint. Whatever was typed, markup and all, goes to
      // the server as plain text and comes back unchanged; nothing here renders it.
      setBusy("saving");
      api
        .POST("/notes", { body: { content } })
        .then(({ data, response }) => {
          setBusy(null);
          if (response.status === 201 && data) {
            const saved = data;
            setNotes((prev) =>
              prev.map((n) =>
                n.id === activeId
                  ? {
                      ...n,
                      id: saved.id,
                      title,
                      content: saved.content,
                      created_at: saved.createdAt,
                      updated_at: saved.createdAt,
                      folder_id: saved.folderId ?? null,
                      saved: true,
                    }
                  : n,
              ),
            );
            setActiveId(saved.id);
            setMode("read");
            setFlash({
              kind: "ok",
              text:
                "Saved at " +
                fmtTime(saved.createdAt) +
                ". This is the version you will read next time.",
            });
            return;
          }
          setSaveError(true);
        })
        .catch(() => {
          setBusy(null);
          setSaveError(true);
        });
      return;
    }

    // AC-014: an edit to a note already on the server is saved through PUT
    // /notes/{id}; the content that comes back is what is stored and shown the next
    // time the note is opened.
    setBusy("saving");
    api
      .PUT("/notes/{id}", { params: { path: { id: activeId } }, body: { content } })
      .then(({ data, response }) => {
        setBusy(null);
        if (response.status === 200 && data) {
          const stamp = new Date().toISOString();
          setNotes((prev) =>
            prev.map((n) =>
              n.id === activeId ? { ...n, title, content: data.content, updated_at: stamp } : n,
            ),
          );
          setMode("read");
          setFlash({
            kind: "ok",
            text: "Saved at " + fmtTime(stamp) + ". This is the version you will read next time.",
          });
          return;
        }
        setSaveError(true);
      })
      .catch(() => {
        setBusy(null);
        setSaveError(true);
      });
  }

  function cancelEdit() {
    if (dirty) {
      setDiscardNext({ run: () => finishCancel(), label: "stop editing" });
      return;
    }
    finishCancel();
  }

  function finishCancel() {
    setMode("read");
    setFieldErrors({});
    setSaveError(false);
    setFlash({ kind: "info", text: "Edit closed. The note still shows its last saved text." });
  }

  function guard(run) {
    if (dirty) {
      setDiscardNext({ run, label: "leave this note" });
      return;
    }
    run();
  }

  function openNote(id) {
    guard(() => {
      setFlash(null);
      setSaveError(false);
      setFieldErrors({});
      setActiveId(id);
      setMode("read");
      loadNote(id);
    });
  }

  function openForeign() {
    guard(() => {
      later(() => setDenied(FOREIGN_NOTE), 420);
    });
  }

  function createNote() {
    const id = "n_" + seq.current++;
    const stamp = new Date().toISOString();
    const fresh = {
      id,
      user_id: "u_1",
      folder_id: note ? note.folder_id : null,
      title: "Untitled note",
      content: "",
      created_at: stamp,
      updated_at: stamp,
      tags: [],
      saved: false,
    };
    setNotes((prev) => [fresh, ...prev]);
    setActiveId(id);
    setDraft({ title: "Untitled note", content: "" });
    setFieldErrors({});
    setSaveError(false);
    setMode("edit");
    setFlash({
      kind: "info",
      text:
        "New note started in " +
        ((folders.find((f) => f.id === fresh.folder_id) || {}).name || "No folder") +
        ". It is not stored until you add text and save.",
    });
    later(() => titleRef.current && titleRef.current.focus(), 60);
  }

  function doDelete() {
    // AC-016 / AC-017: the confirmation dialog only calls the API when the delete is
    // confirmed here -- cancelling (handled by the dialog's own close/cancel button)
    // never reaches this function, so the note is left untouched.
    const removed = note;
    setDeleteError(false);
    setBusy("deleting");
    api
      .DELETE("/notes/{id}", { params: { path: { id: activeId } } })
      .then(({ response }) => {
        setBusy(null);
        if (response.status === 204) {
          setNotes((prev) => prev.filter((n) => n.id !== activeId));
          setConfirmDelete(false);
          setMode("read");
          setDeleted({ title: removed.title, id: removed.id });
          return;
        }
        setDeleteError(true);
      })
      .catch(() => {
        setBusy(null);
        setDeleteError(true);
      });
  }

  // AC-021 / AC-023: assign this note to a folder, move it to a different one, or
  // clear its folder entirely (sent as `folderId: null`) through PUT /notes/{id} --
  // the note's folder membership shown here only changes once the server confirms it.
  function changeFolder(value) {
    const nextFolder = value === "none" ? null : value;
    setBusy("movingFolder");
    api
      .PUT("/notes/{id}", {
        params: { path: { id: activeId } },
        body: { folderId: nextFolder },
      })
      .then(({ data, response }) => {
        setBusy(null);
        if (response.status === 200 && data) {
          setNotes((prev) =>
            prev.map((n) =>
              n.id === activeId
                ? { ...n, folder_id: data.folderId ?? null, updated_at: new Date().toISOString() }
                : n,
            ),
          );
          setFlash({
            kind: "ok",
            text: nextFolder
              ? "Moved to " + (folders.find((f) => f.id === nextFolder) || {}).name + "."
              : "Taken out of its folder. It still shows in All notes.",
          });
          return;
        }
        setFlash({
          kind: "error",
          text: "We could not move this note. Check your connection and try again.",
        });
      })
      .catch(() => {
        setBusy(null);
        setFlash({
          kind: "error",
          text: "We could not move this note. Check your connection and try again.",
        });
      });
  }

  // AC-024: add a tag to the open note, creating it if the signed-in user has never
  // used it before; the tags shown on the note, and offered as filters elsewhere,
  // come only from what the server confirms was saved.
  function saveTag(name) {
    setTagError(null);
    setTagBusy(true);
    api
      .POST("/notes/{id}/tags", { params: { path: { id: activeId } }, body: { name } })
      .then(({ data, response }) => {
        setTagBusy(false);
        if (response.status === 201 && data) {
          setTagInput("");
          setNotes((prev) => prev.map((n) => (n.id === activeId ? { ...n, tags: data.tags } : n)));
          setAllTags((prev) => {
            const merged = prev.slice();
            data.tags.forEach((t) => {
              if (!merged.some((x) => x.id === t.id)) merged.push(t);
            });
            return merged;
          });
          setFlash({ kind: "ok", text: "Tag “" + name + "” added to this note." });
          return;
        }
        setTagError("We could not add this tag. Check your connection and try again.");
      })
      .catch(() => {
        setTagBusy(false);
        setTagError("We could not add this tag. Check your connection and try again.");
      });
  }

  function addTag(e) {
    e.preventDefault();
    const raw = tagInput.trim().toLowerCase().replace(/\s+/g, "-");
    if (!raw) {
      setTagError("Type a tag name first, for example billing.");
      return;
    }
    if (note.tags.some((t) => t.name === raw)) {
      setTagError("This note already carries “" + raw + "”.");
      return;
    }
    saveTag(raw);
  }

  function quickTag(name) {
    saveTag(name);
  }

  // AC-026: remove a tag from the open note; once the server confirms it, the note
  // no longer carries it here, and it drops out of filtering by it on My notes.
  function removeTag(tag) {
    setTagBusy(true);
    api
      .DELETE("/notes/{id}/tags/{tag_id}", { params: { path: { id: activeId, tag_id: tag.id } } })
      .then(({ data, response }) => {
        setTagBusy(false);
        if (response.status === 200 && data) {
          setNotes((prev) => prev.map((n) => (n.id === activeId ? { ...n, tags: data.tags } : n)));
          setFlash({
            kind: "info",
            text: "Tag “" + tag.name + "” removed. This note will not show when you filter by it.",
          });
          return;
        }
        setFlash({
          kind: "error",
          text: "We could not remove this tag. Check your connection and try again.",
        });
      })
      .catch(() => {
        setTagBusy(false);
        setFlash({
          kind: "error",
          text: "We could not remove this tag. Check your connection and try again.",
        });
      });
  }

  // ---------- shared styles ----------

  const label = {
    fontSize: "11px",
    letterSpacing: "0.12em",
    textTransform: "uppercase",
    fontWeight: 700,
    color: MUTED,
  };
  const box = { border: "2px solid " + INK, borderRadius: R, backgroundColor: BG };
  const btnPrimary = {
    backgroundColor: INK,
    color: BG,
    border: "2px solid " + INK,
    borderRadius: R,
  };
  const btnGhost = {
    backgroundColor: "transparent",
    color: INK,
    border: "2px solid " + INK,
    borderRadius: R,
  };
  const btnQuiet = {
    backgroundColor: "transparent",
    color: INK,
    border: "2px solid transparent",
    borderRadius: R,
  };
  const btnCls =
    "ob-focus min-h-[40px] px-3 text-[12px] font-bold uppercase tracking-[0.1em] inline-flex items-center gap-2 transition-colors duration-150";
  const fieldStyle = {
    border: "2px solid " + INK,
    borderRadius: R,
    backgroundColor: BG,
    color: INK,
  };

  const styleTag = (
    <style>{`
      .ob-focus:focus-visible { outline: 2px solid var(--ob-accent); outline-offset: 2px; }
      .ob-rise { animation: ob-rise 180ms ease-out both; }
      .ob-skel { animation: ob-pulse 1.1s ease-in-out infinite; }
      @keyframes ob-rise { from { opacity: 0; transform: translateY(5px); } to { opacity: 1; transform: none; } }
      @keyframes ob-pulse { 0%, 100% { opacity: .22; } 50% { opacity: .5; } }
      .ob-row:hover { background: var(--ob-tint); }
      @media (prefers-reduced-motion: reduce) {
        .ob-rise, .ob-skel { animation: none !important; }
      }
    `}</style>
  );

  const root = {
    backgroundColor: BG,
    color: INK,
    fontFamily: brand.fontBody,
    "--ob-accent": ACCENT,
    "--ob-tint": TINT,
  };

  function Stamp({ children }) {
    return (
      <span
        className="inline-flex items-center px-2 py-[3px] text-[11px] font-bold tracking-[0.14em] uppercase"
        style={{ border: "2px solid " + INK, borderRadius: R }}
      >
        {children}
      </span>
    );
  }

  function Crumbs({ tail }) {
    return (
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 min-w-0">
        <button
          type="button"
          onClick={() => guard(() => navigate("notes"))}
          className={btnCls + " px-2"}
          style={btnQuiet}
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          All notes
        </button>
        <ChevronRight
          className="h-3.5 w-3.5 shrink-0"
          style={{ color: MUTED }}
          aria-hidden="true"
        />
        <span
          className="truncate text-[12px] font-bold uppercase tracking-[0.1em]"
          style={{ color: MUTED }}
        >
          {tail}
        </span>
      </nav>
    );
  }

  // ---------- dialog ----------

  function dialogKeys(e, close) {
    if (e.key === "Escape") {
      e.preventDefault();
      close();
    }
    if (e.key === "Tab" && dialogRef.current) {
      const els = dialogRef.current.querySelectorAll("button, input, select, textarea, [href]");
      if (!els.length) return;
      const first = els[0];
      const last = els[els.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  }

  function renderDialog(opts) {
    return (
      <div
        className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4"
        style={{ backgroundColor: INK + "73" }}
        onMouseDown={(e) => {
          if (e.target === e.currentTarget) opts.close();
        }}
      >
        <div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby="ob-dialog-title"
          aria-describedby="ob-dialog-body"
          onKeyDown={(e) => dialogKeys(e, opts.close)}
          className="ob-rise w-full max-w-[460px] p-5 sm:p-6"
          style={{ ...box, boxShadow: "0 24px 56px " + INK + "38" }}
        >
          <p style={label} className="mb-2">
            {opts.eyebrow}
          </p>
          <h2
            id="ob-dialog-title"
            className="text-[21px] font-bold tracking-[-0.02em] leading-tight"
          >
            {opts.title}
          </h2>
          <p
            id="ob-dialog-body"
            className="mt-3 text-[14px] leading-[1.55]"
            style={{ color: MUTED }}
          >
            {opts.body}
          </p>
          {opts.error ? (
            <p
              role="alert"
              className="mt-4 flex items-start gap-1.5 text-[13px] leading-[1.5]"
              style={{ color: ACCENT }}
            >
              <AlertCircle className="h-3.5 w-3.5 mt-[2px] shrink-0" aria-hidden="true" />
              {opts.error}
            </p>
          ) : null}
          <div className="mt-6 flex flex-col-reverse sm:flex-row sm:justify-end gap-2">
            <button
              type="button"
              data-autofocus
              className={btnCls + " justify-center"}
              style={btnGhost}
              onClick={opts.close}
            >
              {opts.cancelLabel}
            </button>
            <button
              type="button"
              className={btnCls + " justify-center"}
              style={
                opts.danger
                  ? {
                      backgroundColor: ACCENT,
                      color: BG,
                      border: "2px solid " + ACCENT,
                      borderRadius: R,
                    }
                  : btnPrimary
              }
              onClick={opts.confirm}
              disabled={busy === "deleting"}
            >
              {busy === "deleting" ? (
                <React.Fragment>
                  <Clock className="h-4 w-4 ob-skel" aria-hidden="true" />
                  Deleting
                </React.Fragment>
              ) : (
                opts.confirmLabel
              )}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ---------- state: access refused ----------

  if (denied) {
    return (
      <div className="min-h-full px-4 sm:px-6 lg:px-8 py-6" style={root}>
        {styleTag}
        <div className="mx-auto max-w-[1180px]">
          <Crumbs tail="Note not available" />
          <div className="mt-4" style={{ borderTop: "2px solid " + INK }} />
          <div className="mt-10 max-w-[620px]">
            <span
              className="inline-flex items-center gap-2 px-2 py-[3px] text-[11px] font-bold tracking-[0.14em] uppercase"
              style={{ border: "2px solid " + ACCENT, borderRadius: R, color: ACCENT }}
            >
              <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
              Access refused
            </span>
            <h1 className="mt-4 text-[32px] sm:text-[38px] font-bold tracking-[-0.03em] leading-[1.05]">
              This note is not in your account
            </h1>
            <p className="mt-4 text-[15px] leading-[1.6]" style={{ color: MUTED }}>
              “{denied.title}” belongs to {denied.owner}. Notes are private to the account that
              created them, so we cannot show it here — not its text, not its tags, not its folder.
            </p>
            <p className="mt-3 text-[15px] leading-[1.6]" style={{ color: MUTED }}>
              If Marcus wants you to keep a copy, ask him to paste the text and save it as a note of
              your own.
            </p>
            <div className="mt-7 flex flex-wrap gap-2">
              <button
                type="button"
                className={btnCls}
                style={btnPrimary}
                onClick={() => setDenied(null)}
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Back to the note I was reading
              </button>
              <button
                type="button"
                className={btnCls}
                style={btnGhost}
                onClick={() => navigate("notes")}
              >
                Open my notes
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ---------- state: deleted ----------

  if (deleted) {
    const next = notes[0];
    return (
      <div className="min-h-full px-4 sm:px-6 lg:px-8 py-6" style={root}>
        {styleTag}
        <div className="mx-auto max-w-[1180px]">
          <Crumbs tail="Deleted" />
          <div className="mt-4" style={{ borderTop: "2px solid " + INK }} />
          <div className="mt-10 max-w-[620px]">
            <Stamp>{deleted.id} · removed</Stamp>
            <h1 className="mt-4 text-[32px] sm:text-[38px] font-bold tracking-[-0.03em] leading-[1.05]">
              Note deleted
            </h1>
            <p className="mt-4 text-[15px] leading-[1.6]" style={{ color: MUTED }}>
              “{deleted.title}” is gone from your account. It will not appear in your list, in this
              reading view, or in search results on any device you sign in to.
            </p>
            <div className="mt-7 flex flex-wrap gap-2">
              <button
                type="button"
                className={btnCls}
                style={btnPrimary}
                onClick={() => navigate("notes")}
              >
                Back to my notes
              </button>
              {next ? (
                <button
                  type="button"
                  className={btnCls}
                  style={btnGhost}
                  onClick={() => {
                    setDeleted(null);
                    setActiveId(next.id);
                    setMode("read");
                    loadNote(next.id);
                  }}
                >
                  Open “{next.title.length > 28 ? next.title.slice(0, 28) + "…" : next.title}”
                </button>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ---------- state: no note left ----------

  if (!note) {
    return (
      <div className="min-h-full px-4 sm:px-6 lg:px-8 py-6" style={root}>
        {styleTag}
        <div className="mx-auto max-w-[1180px]">
          <h1 className="text-[32px] font-bold tracking-[-0.03em]">Note</h1>
          <div className="mt-4" style={{ borderTop: "2px solid " + INK }} />
          <div className="mt-8" style={box}>
            <Empty
              title="Nothing open"
              description="You have no note selected. Pick one from My notes, or start a new one."
              action={
                <button type="button" className={btnCls} style={btnPrimary} onClick={createNote}>
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  New note
                </button>
              }
            />
          </div>
        </div>
      </div>
    );
  }

  const siblings = notes.filter((n) => n.folder_id === note.folder_id && n.id !== note.id);
  const suggestions = allTags.filter((t) => !note.tags.some((nt) => nt.id === t.id)).slice(0, 4);
  const words = countWords(note.content);
  const chars = note.content.length;

  // ---------- main ----------

  return (
    <div className="min-h-full px-4 sm:px-6 lg:px-8 py-6" style={root}>
      {styleTag}
      <div className="mx-auto max-w-[1180px]">
        {/* toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Crumbs tail={folderName + " / " + note.title} />
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              className={btnCls}
              style={{
                ...btnGhost,
                opacity: mode === "edit" ? 0.45 : 1,
                cursor: mode === "edit" ? "not-allowed" : "pointer",
              }}
              onClick={createNote}
              disabled={mode === "edit"}
              aria-describedby={mode === "edit" ? "new-note-hint" : undefined}
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              New note
            </button>
            <button
              ref={deleteBtnRef}
              type="button"
              className={btnCls}
              style={btnGhost}
              onClick={() => {
                setDeleteError(false);
                setConfirmDelete(true);
              }}
            >
              <Trash className="h-4 w-4" aria-hidden="true" />
              Delete
            </button>
            {mode === "read" ? (
              <button type="button" className={btnCls} style={btnPrimary} onClick={startEdit}>
                <Edit className="h-4 w-4" aria-hidden="true" />
                Edit note
              </button>
            ) : (
              <React.Fragment>
                <button type="button" className={btnCls} style={btnGhost} onClick={cancelEdit}>
                  Cancel
                </button>
                <button
                  type="button"
                  className={btnCls}
                  style={{ ...btnPrimary, opacity: busy === "saving" ? 0.7 : 1 }}
                  onClick={handleSave}
                  disabled={busy === "saving"}
                >
                  {busy === "saving" ? (
                    <React.Fragment>
                      <Clock className="h-4 w-4 ob-skel" aria-hidden="true" />
                      Saving
                    </React.Fragment>
                  ) : (
                    <React.Fragment>
                      <Check className="h-4 w-4" aria-hidden="true" />
                      Save changes
                    </React.Fragment>
                  )}
                </button>
              </React.Fragment>
            )}
          </div>
        </div>
        {mode === "edit" ? (
          <p id="new-note-hint" className="mt-2 text-[12px]" style={{ color: MUTED }}>
            Save or cancel your changes before starting another note.
          </p>
        ) : null}

        <div className="mt-4" style={{ borderTop: "2px solid " + INK }} />

        {/* title block */}
        <header className="pt-6">
          <div className="flex flex-wrap items-center gap-2">
            <Stamp>note {note.id}</Stamp>
            <Stamp>{folderName}</Stamp>
            {saveError ? (
              <span
                className="inline-flex items-center gap-1.5 px-2 py-[3px] text-[11px] font-bold tracking-[0.14em] uppercase"
                style={{ border: "2px solid " + ACCENT, color: ACCENT, borderRadius: R }}
              >
                <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                Not saved on the server
              </span>
            ) : null}
          </div>

          {mode === "read" ? (
            <h1 className="mt-3 text-[30px] sm:text-[38px] font-bold tracking-[-0.03em] leading-[1.06] max-w-[22ch]">
              {note.title}
            </h1>
          ) : (
            <h1
              className="mt-3 text-[13px] font-bold uppercase tracking-[0.12em]"
              style={{ color: MUTED }}
            >
              Editing note {note.id}
            </h1>
          )}

          <p
            className="mt-3 text-[12.5px]"
            style={{ color: MUTED, fontVariantNumeric: "tabular-nums" }}
          >
            Updated {fmtStamp(note.updated_at)} · Created {fmtDate(note.created_at)} · {words} words
          </p>
          <div className="mt-4" style={{ borderTop: "1px solid " + HAIR }} />
        </header>

        {/* banners */}
        <div aria-live="polite">
          {flash ? (
            <div
              className="ob-rise mt-5 flex items-start gap-3 px-4 py-3"
              style={{
                border:
                  "2px solid " +
                  (flash.kind === "error" ? ACCENT : flash.kind === "ok" ? INK : HAIR),
                borderRadius: R,
                backgroundColor: TINT,
              }}
              role={flash.kind === "error" ? "alert" : undefined}
            >
              {flash.kind === "error" ? (
                <AlertCircle
                  className="h-4 w-4 mt-[2px] shrink-0"
                  style={{ color: ACCENT }}
                  aria-hidden="true"
                />
              ) : flash.kind === "ok" ? (
                <CheckCircle className="h-4 w-4 mt-[2px] shrink-0" aria-hidden="true" />
              ) : (
                <FileText className="h-4 w-4 mt-[2px] shrink-0" aria-hidden="true" />
              )}
              <p className="text-[13.5px] leading-[1.5] flex-1">{flash.text}</p>
              <button
                type="button"
                aria-label="Dismiss this message"
                className="ob-focus shrink-0 h-6 w-6 inline-flex items-center justify-center"
                style={{ borderRadius: R }}
                onClick={() => setFlash(null)}
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          ) : null}

          {saveError ? (
            <div
              className="ob-rise mt-5 px-4 py-4"
              style={{ border: "2px solid " + ACCENT, borderRadius: R }}
              role="alert"
            >
              <p
                className="flex items-center gap-2 text-[14px] font-bold"
                style={{ color: ACCENT }}
              >
                <AlertCircle className="h-4 w-4" aria-hidden="true" />
                The connection dropped before we could save
              </p>
              <p className="mt-2 text-[13.5px] leading-[1.55]" style={{ color: MUTED }}>
                Nothing was lost. Every word you typed is still in the editor below. Try again — if
                it keeps failing, copy the text somewhere safe before you close this tab.
              </p>
              <button
                type="button"
                className={btnCls + " mt-3"}
                style={btnPrimary}
                onClick={handleSave}
              >
                Retry save
              </button>
            </div>
          ) : null}
        </div>

        {/* body grid */}
        <div className="mt-6 grid gap-6 lg:gap-0 lg:grid-cols-[minmax(0,1fr)_304px]">
          {/* reading / editing column */}
          <div className="min-w-0 lg:pr-8">
            {mode === "read" && loadingNoteId === activeId ? (
              <div aria-live="polite">
                <p
                  className="text-[12px] font-bold uppercase tracking-[0.12em]"
                  style={{ color: MUTED }}
                >
                  Loading note…
                </p>
                <div className="mt-4 space-y-3" aria-hidden="true">
                  {[92, 78, 86, 54, 70, 40].map((w, i) => (
                    <div
                      key={i}
                      className="ob-skel h-3"
                      style={{ width: w + "%", backgroundColor: INK }}
                    />
                  ))}
                </div>
              </div>
            ) : mode === "read" && readError && readError.id === activeId ? (
              <div
                className="ob-rise px-4 py-4"
                style={{ border: "2px solid " + ACCENT, borderRadius: R }}
                role="alert"
              >
                <p
                  className="flex items-center gap-2 text-[14px] font-bold"
                  style={{ color: ACCENT }}
                >
                  <AlertCircle className="h-4 w-4" aria-hidden="true" />
                  {readError.message}
                </p>
                <button
                  type="button"
                  className={btnCls + " mt-3"}
                  style={btnPrimary}
                  onClick={() => loadNote(activeId)}
                >
                  Try again
                </button>
              </div>
            ) : mode === "read" ? (
              <article>
                <h2 className="sr-only">Note content</h2>
                {note.content.trim() ? (
                  <pre
                    className="whitespace-pre-wrap break-words text-[15px] leading-[1.65]"
                    style={{ fontFamily: brand.fontBody, maxWidth: "72ch" }}
                  >
                    {note.content}
                  </pre>
                ) : (
                  <div style={box}>
                    <Empty
                      title="Nothing written here yet"
                      description={
                        "“" +
                        note.title +
                        "” was created " +
                        fmtStamp(note.created_at) +
                        " and has no text. Add a line or two so there is something to read."
                      }
                      action={
                        <button
                          type="button"
                          className={btnCls}
                          style={btnPrimary}
                          onClick={startEdit}
                        >
                          <Edit className="h-4 w-4" aria-hidden="true" />
                          Start writing
                        </button>
                      }
                    />
                  </div>
                )}
              </article>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSave();
                }}
                onKeyDown={(e) => {
                  if ((e.metaKey || e.ctrlKey) && (e.key === "s" || e.key === "S")) {
                    e.preventDefault();
                    handleSave();
                  }
                }}
              >
                <h2 className="sr-only">Edit this note</h2>

                <div>
                  <Label htmlFor="note-title" style={label}>
                    Title
                  </Label>
                  <Input
                    id="note-title"
                    ref={titleRef}
                    className="ob-focus mt-2 w-full text-[16px] font-bold"
                    style={{ ...fieldStyle, borderColor: fieldErrors.title ? ACCENT : INK }}
                    value={draft.title}
                    onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                    aria-invalid={fieldErrors.title ? "true" : "false"}
                    aria-describedby={fieldErrors.title ? "title-err" : undefined}
                  />
                  {fieldErrors.title ? (
                    <p
                      id="title-err"
                      role="alert"
                      className="mt-2 flex items-center gap-1.5 text-[13px]"
                      style={{ color: ACCENT }}
                    >
                      <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      {fieldErrors.title}
                    </p>
                  ) : null}
                </div>

                <div className="mt-5">
                  <div className="flex items-end justify-between gap-3">
                    <Label htmlFor="note-content" style={label}>
                      Text
                    </Label>
                    <span
                      className="text-[12px]"
                      style={{ color: MUTED, fontVariantNumeric: "tabular-nums" }}
                    >
                      {countWords(draft.content)} words · {draft.content.length} characters
                    </span>
                  </div>
                  <Textarea
                    id="note-content"
                    rows={18}
                    className="ob-focus mt-2 w-full text-[15px] leading-[1.6]"
                    style={{
                      ...fieldStyle,
                      borderColor: fieldErrors.content ? ACCENT : INK,
                      fontFamily: brand.fontBody,
                    }}
                    value={draft.content}
                    onChange={(e) => setDraft({ ...draft, content: e.target.value })}
                    aria-invalid={fieldErrors.content ? "true" : "false"}
                    aria-describedby={fieldErrors.content ? "content-err plain-hint" : "plain-hint"}
                  />
                  {fieldErrors.content ? (
                    <p
                      id="content-err"
                      role="alert"
                      className="mt-2 flex items-center gap-1.5 text-[13px]"
                      style={{ color: ACCENT }}
                    >
                      <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      {fieldErrors.content}
                    </p>
                  ) : null}
                  <p
                    id="plain-hint"
                    className="mt-2 text-[12.5px] leading-[1.5]"
                    style={{ color: MUTED }}
                  >
                    Plain text only. Asterisks, hashes and dashes are stored and shown exactly as
                    you type them — nothing is turned into bold or bullets. Ctrl/Cmd + S saves.
                  </p>
                </div>

                <div
                  className="mt-5 flex flex-wrap items-center justify-between gap-3 pt-4"
                  style={{ borderTop: "2px solid " + INK }}
                >
                  <p
                    className="text-[12px] font-bold uppercase tracking-[0.1em]"
                    style={{ color: dirty ? ACCENT : MUTED }}
                  >
                    {busy === "saving"
                      ? "Saving to your account…"
                      : dirty
                        ? "Unsaved changes"
                        : "No changes since the last save"}
                  </p>
                  <div className="flex gap-2">
                    <button type="button" className={btnCls} style={btnGhost} onClick={cancelEdit}>
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className={btnCls}
                      style={{ ...btnPrimary, opacity: busy === "saving" ? 0.7 : 1 }}
                      disabled={busy === "saving"}
                    >
                      {busy === "saving" ? "Saving" : "Save changes"}
                    </button>
                  </div>
                </div>
              </form>
            )}
          </div>

          {/* rail */}
          <aside className="min-w-0 lg:pl-8" style={{ borderLeft: "0" }}>
            <div className="lg:hidden mb-6" style={{ borderTop: "2px solid " + INK }} />
            <div
              className="hidden lg:block h-full"
              style={{ borderLeft: "2px solid " + INK, marginLeft: "-32px", paddingLeft: "32px" }}
            >
              {renderRail()}
            </div>
            <div className="lg:hidden">{renderRail()}</div>
          </aside>
        </div>
      </div>

      {confirmDelete
        ? renderDialog({
            eyebrow: "Confirm deletion",
            title: "Delete this note?",
            body:
              "“" +
              note.title +
              "” will be removed from your account for good. It will drop out of your list, this reading view and your search results. There is no undo.",
            cancelLabel: "Keep the note",
            confirmLabel: "Delete note",
            danger: true,
            error: deleteError
              ? "We could not delete this note. Check your connection and try again."
              : null,
            confirm: doDelete,
            close: () => {
              setConfirmDelete(false);
              setDeleteError(false);
              if (deleteBtnRef.current) deleteBtnRef.current.focus();
            },
          })
        : null}

      {discardNext
        ? renderDialog({
            eyebrow: "Unsaved changes",
            title: "Discard your edits?",
            body:
              "You changed this note but have not saved. If you " +
              discardNext.label +
              " now, the note keeps the text it had at " +
              fmtStamp(note.updated_at) +
              " and your edits are thrown away.",
            cancelLabel: "Back to editing",
            confirmLabel: "Discard edits",
            danger: false,
            confirm: () => {
              const run = discardNext.run;
              setDiscardNext(null);
              setMode("read");
              setFieldErrors({});
              setSaveError(false);
              run();
            },
            close: () => setDiscardNext(null),
          })
        : null}
    </div>
  );

  // ---------- rail ----------

  function renderRail() {
    return (
      <div className="space-y-8">
        {/* folder */}
        <section>
          <h2 style={label} className="mb-3">
            Folder
          </h2>
          <Label htmlFor="note-folder" className="sr-only">
            Folder for this note
          </Label>
          <Select
            id="note-folder"
            className="ob-focus w-full text-[14px]"
            style={fieldStyle}
            value={note.folder_id || "none"}
            onChange={(e) => changeFolder(e.target.value)}
            disabled={busy === "movingFolder"}
          >
            {folders.map((f) => (
              <option key={f.id} value={f.id}>
                {f.name}
              </option>
            ))}
            <option value="none">No folder</option>
          </Select>
          <p className="mt-2 text-[12px] leading-[1.5]" style={{ color: MUTED }}>
            Moving the note takes effect straight away on every device you sign in to.
          </p>
        </section>

        {/* tags */}
        <section>
          <h2 style={label} className="mb-3">
            Tags ({note.tags.length})
          </h2>
          {note.tags.length ? (
            <ul className="flex flex-wrap gap-2">
              {note.tags.map((t) => (
                <li key={t.id} className="ob-rise">
                  <span
                    className="inline-flex items-center gap-1.5 pl-2 pr-1 py-[3px] text-[12px] font-bold"
                    style={{ border: "2px solid " + INK, borderRadius: R }}
                  >
                    {t.name}
                    <button
                      type="button"
                      aria-label={"Remove tag " + t.name}
                      onClick={() => removeTag(t)}
                      disabled={tagBusy}
                      className="ob-focus h-5 w-5 inline-flex items-center justify-center"
                      style={{ borderRadius: R }}
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-[12.5px] leading-[1.5]" style={{ color: MUTED }}>
              No tags yet. A tag groups this note with others across folders.
            </p>
          )}

          <form onSubmit={addTag} className="mt-4">
            <Label htmlFor="tag-input" style={label}>
              Add a tag
            </Label>
            <div className="mt-2 flex gap-2">
              <Input
                id="tag-input"
                list="ob-tag-library"
                className="ob-focus w-full text-[14px]"
                style={{ ...fieldStyle, borderColor: tagError ? ACCENT : INK }}
                value={tagInput}
                onChange={(e) => {
                  setTagInput(e.target.value);
                  setTagError(null);
                }}
                aria-invalid={tagError ? "true" : "false"}
                aria-describedby={tagError ? "tag-err" : undefined}
                disabled={tagBusy}
              />
              <datalist id="ob-tag-library">
                {allTags.map((t) => (
                  <option key={t.id} value={t.name} />
                ))}
              </datalist>
              <button
                type="submit"
                className={btnCls + " shrink-0"}
                style={btnPrimary}
                disabled={tagBusy}
              >
                {tagBusy ? "Adding…" : "Add"}
              </button>
            </div>
            {tagError ? (
              <p
                id="tag-err"
                role="alert"
                className="mt-2 flex items-center gap-1.5 text-[12.5px]"
                style={{ color: ACCENT }}
              >
                <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                {tagError}
              </p>
            ) : null}
          </form>

          {suggestions.length ? (
            <div className="mt-3">
              <p
                className="text-[11px] font-bold uppercase tracking-[0.12em]"
                style={{ color: MUTED }}
              >
                From your other notes
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {suggestions.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => quickTag(t.name)}
                    disabled={tagBusy}
                    className="ob-focus inline-flex items-center gap-1 px-2 py-[4px] text-[12px] transition-colors duration-150"
                    style={{ border: "1px solid " + HAIR, borderRadius: R, color: INK }}
                  >
                    <Plus className="h-3 w-3" aria-hidden="true" />
                    {t.name}
                  </button>
                ))}
              </div>
            </div>
          ) : null}
        </section>

        {/* properties */}
        <section>
          <h2 style={label} className="mb-3">
            Record
          </h2>
          <Table className="w-full text-[13px]" style={{ fontVariantNumeric: "tabular-nums" }}>
            <THead>
              <TR style={{ borderBottom: "2px solid " + INK }}>
                <TH scope="col" className="text-left py-1.5" style={label}>
                  Field
                </TH>
                <TH scope="col" className="text-right py-1.5" style={label}>
                  Value
                </TH>
              </TR>
            </THead>
            <TBody>
              {[
                ["Created", fmtStamp(note.created_at)],
                ["Updated", fmtStamp(note.updated_at)],
                ["Words", String(words)],
                ["Characters", String(chars)],
                ["Note ID", note.id],
              ].map((row) => (
                <TR key={row[0]} style={{ borderBottom: "1px solid " + HAIR }}>
                  <TH scope="row" className="text-left font-normal py-1.5" style={{ color: MUTED }}>
                    {row[0]}
                  </TH>
                  <TD className="text-right py-1.5 font-bold">{row[1]}</TD>
                </TR>
              ))}
            </TBody>
          </Table>
        </section>

        {/* referenced */}
        <section>
          <h2 style={label} className="mb-3">
            Mentioned in this note
          </h2>
          <button
            type="button"
            onClick={openForeign}
            className="ob-row ob-focus w-full text-left px-3 py-2.5 transition-colors duration-150"
            style={{ border: "1px solid " + HAIR, borderRadius: R }}
          >
            <span className="block text-[13.5px] font-bold leading-snug">{FOREIGN_NOTE.title}</span>
            <span className="mt-1 flex items-center gap-1.5 text-[11.5px]" style={{ color: MUTED }}>
              <User className="h-3 w-3" aria-hidden="true" />
              Another account
            </span>
          </button>
        </section>

        {/* siblings */}
        <section>
          <h2 style={label} className="mb-3">
            More in {folderName}
          </h2>
          {siblings.length ? (
            <ul style={{ borderTop: "1px solid " + HAIR }}>
              {siblings.map((n) => (
                <li key={n.id} style={{ borderBottom: "1px solid " + HAIR }}>
                  <button
                    type="button"
                    onClick={() => openNote(n.id)}
                    className="ob-row ob-focus w-full text-left px-2 py-2.5 transition-colors duration-150"
                  >
                    <span className="block text-[13.5px] font-bold leading-snug">{n.title}</span>
                    <span
                      className="mt-1 block text-[11.5px]"
                      style={{ color: MUTED, fontVariantNumeric: "tabular-nums" }}
                    >
                      {n.content.trim() ? countWords(n.content) + " words" : "Empty"} · updated{" "}
                      {fmtDate(n.updated_at)}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-[12.5px] leading-[1.5]" style={{ color: MUTED }}>
              This is the only note in {folderName}. New notes you create land here.
            </p>
          )}
          <button
            type="button"
            className={btnCls + " mt-4 w-full justify-center"}
            style={btnGhost}
            onClick={() => guard(() => navigate("notes"))}
          >
            <FileText className="h-4 w-4" aria-hidden="true" />
            All my notes
          </button>
        </section>
      </div>
    );
  }
}
