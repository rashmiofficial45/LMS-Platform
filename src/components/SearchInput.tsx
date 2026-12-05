"use client";

import { ArrowUpRight, Menu, Search, X } from "lucide-react";
import Form from "next/form";
import Link from "next/link";
import { Suspense, use, useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { courseSearchMaxLength, findCourses, type CourseSearchEntry } from "@/lib/course-search";
import styles from "./header.module.css";

type Catalog = Promise<CourseSearchEntry[] | null>;

function CourseSuggestions({ catalog, term, results, onChoose }: {
  catalog: Catalog;
  term: string;
  results: RefObject<HTMLUListElement | null>;
  onChoose: () => void;
}) {
  const courses = use(catalog);
  const matches = courses ? findCourses(courses, term) : [];
  const total = matches.length;

  return (
    <>
      <p role="status" className={styles.searchStatus}>
        {!courses ? "Course suggestions are unavailable." : total
          ? `${total} ${total === 1 ? "course" : "courses"} found`
          : "No matching courses."}
      </p>
      {total > 0 && (
        <ul className={styles.searchResults} ref={results} aria-label="Matching courses">
          {matches.slice(0, 7).map((course) => (
            <li key={course._id}>
              <Link href={`/courses/${encodeURIComponent(course.slug)}`} prefetch={false} onClick={onChoose}>
                <span>
                  <strong>{course.title}</strong>
                  {course.category && <small>{course.category}</small>}
                </span>
                <ArrowUpRight size={16} aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

export default function CourseSearch({ catalog }: { catalog: Catalog }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const results = useRef<HTMLUListElement>(null);
  const [value, setValue] = useState("");
  const term = value.trim();

  function openSearch() {
    const panel = dialog.current;
    if (!panel) return;
    if (!panel.open) {
      setValue("");
      panel.showModal();
    }
    input.current?.focus({ preventScroll: true });
  }

  useEffect(() => {
    function handleShortcut(event: KeyboardEvent) {
      if (
        event.defaultPrevented || event.isComposing || event.repeat
        || event.altKey || event.shiftKey || event.metaKey === event.ctrlKey
        || !["k", "f"].includes(event.key.toLowerCase())
      ) return;

      const target = event.target;
      if (target instanceof HTMLElement && target !== input.current && (
        target.isContentEditable || target.closest("input, textarea, select")
      )) return;

      const activeDialog = document.querySelector("dialog[open], [role='dialog'][aria-modal='true']");
      if (activeDialog && activeDialog !== dialog.current) return;

      event.preventDefault();
      openSearch();
    }

    document.addEventListener("keydown", handleShortcut);
    return () => document.removeEventListener("keydown", handleShortcut);
  }, []);

  return (
    <>
      <button
        type="button"
        className={styles.searchTrigger}
        aria-label="Search courses"
        title="Search courses"
        aria-haspopup="dialog"
        aria-keyshortcuts="Meta+K Meta+F Control+K Control+F"
        onClick={openSearch}
      >
        <Search size={19} aria-hidden="true" />
      </button>
      <dialog
        ref={dialog}
        className={styles.searchDialog}
        aria-labelledby="course-search-title"
        onClose={(event) => {
          if (event.currentTarget.open) return;
          setValue("");
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            event.preventDefault();
            event.currentTarget.close();
            return;
          }

          if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
          if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;

          const options = [...(results.current?.querySelectorAll("a") ?? [])];
          const focused = options.findIndex((option) => option === event.target);
          if (focused < 0 && event.target !== input.current) return;

          const step = event.key === "ArrowDown" ? 1 : -1;
          const next = options[focused + step] ?? (focused === 0 && step === -1 ? input.current : undefined);
          if (!next) return;
          event.preventDefault();
          next.focus();
        }}
      >
        <div className={styles.searchPanel}>
          <div className={styles.searchHeader}>
            <h2 id="course-search-title">Search courses</h2>
            <button type="button" className={styles.searchClose} aria-label="Close course search" onClick={() => dialog.current?.close()}>
              <X size={19} aria-hidden="true" />
            </button>
          </div>
          <Form
            action="/search"
            prefetch={false}
            className={styles.search}
            role="search"
            aria-label="Course catalog"
            onSubmit={(event) => {
              if (!term) event.preventDefault();
              else dialog.current?.close();
            }}
          >
            <Search size={18} aria-hidden="true" />
            <input
              ref={input}
              type="search"
              name="term"
              maxLength={courseSearchMaxLength}
              autoComplete="off"
              placeholder="Title, topic, or keyword"
              aria-label="Search courses"
              value={value}
              onChange={(event) => setValue(event.currentTarget.value)}
              required
            />
            <button type="submit" disabled={!term}>Search</button>
          </Form>
          {term && (
            <div className={styles.searchBody}>
              <Suspense fallback={<p role="status" className={styles.searchStatus}>Loading course catalog…</p>}>
                <CourseSuggestions catalog={catalog} term={term} results={results} onChoose={() => dialog.current?.close()} />
              </Suspense>
            </div>
          )}
        </div>
      </dialog>
    </>
  );
}

export function MobileHeaderMenu({ children, panelId }: { children: ReactNode; panelId: string }) {
  const root = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;

    const handlePointer = (event: PointerEvent) => {
      if (event.target instanceof Node && !root.current?.contains(event.target)) {
        setOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      toggle.current?.focus();
    };

    document.addEventListener("pointerdown", handlePointer);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("pointerdown", handlePointer);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  return (
    <div
      className={styles.mobileMenu}
      ref={root}
      onBlur={(event) => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) {
          setOpen(false);
        }
      }}
    >
      <button
        type="button"
        ref={toggle}
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
        aria-controls={panelId}
        className={styles.menuToggle}
        onClick={() => setOpen(!open)}
      >
        {open ? <X size={21} aria-hidden="true" /> : <Menu size={21} aria-hidden="true" />}
      </button>
      <div
        id={panelId}
        className={styles.mobilePanel}
        hidden={!open}
        onClick={(event) => {
          if (event.target instanceof Element && event.target.closest("a[href]")) {
            setOpen(false);
          }
        }}
      >
        {children}
      </div>
    </div>
  );
}
