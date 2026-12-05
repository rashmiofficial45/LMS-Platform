"use client";

import { ArrowUp, ArrowUpRight, BookOpen, Braces, Eye, FileText, Layers3, Plus, Search } from "lucide-react";
import Link from "next/link";
import { useId, useState } from "react";

import { Tabs } from "@/components/aceternity/tabs";
import { orderPreviewDocuments, type PreviewDocument, type PreviewDocuments, type PreviewModule } from "./preview-documents";
import { PreviewVision } from "./PreviewVision";
import styles from "./preview-admin.module.css";

type Props = {
  courseId: string;
  modules: PreviewModule[];
  published: PreviewDocuments;
  drafts: PreviewDocuments;
  unpublished: PreviewDocuments;
  onUpdate: (document: PreviewDocument) => void;
  onPublish: (document: PreviewDocument) => void;
  onDiscard: (id: string) => void;
  onUnpublish: (id: string) => void;
};

function DocumentEditor({
  document,
  published,
  draft,
  modules,
  layout,
  onUpdate,
  onPublish,
  onDiscard,
  onUnpublish,
}: {
  document: PreviewDocument;
  published: boolean;
  draft: boolean;
  modules: PreviewModule[];
  layout: "fields" | "page";
  onUpdate: Props["onUpdate"];
  onPublish: Props["onPublish"];
  onDiscard: Props["onDiscard"];
  onUnpublish: Props["onUnpublish"];
}) {
  const id = useId();
  const [message, setMessage] = useState("");
  const isCourse = document._type === "course";

  function update(nextDocument: PreviewDocument) {
    setMessage("");
    onUpdate(nextDocument);
  }

  return (
    <form
      className={styles.editor}
      data-layout={layout}
      onSubmit={(event) => {
        event.preventDefault();
        const title = document.title.trim();
        if (!title) {
          setMessage("Enter a title before publishing.");
          return;
        }
        if (isCourse && (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(document.slug.current) || document.price === "" || document.price < 0)) {
          setMessage("Enter a valid slug and nonnegative price in Structure before publishing.");
          return;
        }
        onPublish({ ...document, title, description: document.description.trim() });
        setMessage("Published to the demo. Switch to Student to see the update.");
      }}
    >
      <div className={styles.editorHeader}>
        <span>{isCourse ? "Course" : "Lesson"}</span>
        <div className={styles.statusGroup}>
          {published && <span className={styles.published}>Published</span>}
          {draft && <span className={styles.draft}>Draft</span>}
          {!published && !draft && <span>Unpublished</span>}
        </div>
      </div>
      {layout === "fields" && <h2 className={styles.documentTitle}>{document.title.trim() || "Untitled lesson"}</h2>}
      <div className={styles.fields}>
        <label className={styles.field} htmlFor={id + "-title"}>
          {isCourse ? "Course title" : "Lesson title"}
          <input id={id + "-title"} data-field="title" value={document.title} maxLength={100} required onChange={(event) => update({ ...document, title: event.currentTarget.value })} />
        </label>
        {isCourse && layout === "fields" && (
          <div className={styles.fieldPair}>
            <label className={styles.field}>
              Price (USD)
              <input type="number" min={0} step={0.01} value={document.price} required onChange={(event) => update({
                ...document, price: event.currentTarget.value === "" ? "" : event.currentTarget.valueAsNumber,
              })} />
            </label>
            <div className={styles.field}>
              <label htmlFor={id + "-slug"}>Slug</label>
              <div className={styles.slugField}>
                <input id={id + "-slug"} value={document.slug.current} maxLength={100} required onChange={(event) => update({
                  ...document, slug: { current: event.currentTarget.value },
                })} />
                <button type="button" className={styles.secondary} onClick={() => update({
                  ...document,
                  slug: { current: document.title.normalize("NFKD").toLowerCase().replace(/\p{Mark}/gu, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") },
                })}>Generate</button>
              </div>
            </div>
          </div>
        )}
        {!isCourse && layout === "fields" && modules.length > 1 && (
          <label className={styles.field}>
            Module
            <select value={document.moduleId} onChange={(event) => update({ ...document, moduleId: event.currentTarget.value })}>
              {modules.map((module) => <option key={module.id} value={module.id}>{module.title}</option>)}
            </select>
          </label>
        )}
        <label className={styles.field} htmlFor={id + "-description"}>
          {isCourse ? "Course description" : "Lesson introduction"}
          <textarea id={id + "-description"} rows={4} maxLength={1800} value={document.description} onChange={(event) => update({
            ...document, description: event.currentTarget.value,
          })} />
        </label>
      </div>
      <div className={styles.editorFooter}>
        <p role="status">{message || (draft ? "Draft saved for this visit." : "Changes are saved as a draft as you type.")}</p>
        <div className={styles.actions}>
          {published && <button type="button" className={styles.secondary} onClick={() => {
            onUnpublish(document._id);
            setMessage("Unpublished from the Student demo.");
          }}>Unpublish</button>}
          {draft && <button type="button" className={styles.secondary} onClick={() => { onDiscard(document._id); setMessage(""); }}>Discard draft</button>}
          <button type="submit" className={styles.primary} disabled={published && !draft}><ArrowUp size={16} aria-hidden="true" /> Publish to demo</button>
        </div>
      </div>
    </form>
  );
}

export function PreviewAdminWorkspace({ courseId, modules, published, drafts, unpublished, onUpdate, onPublish, onDiscard, onUnpublish }: Props) {
  const [selectedId, setSelectedId] = useState(courseId);
  const [search, setSearch] = useState("");
  const [activeTool, setActiveTool] = useState("structure");
  const documents = { ...unpublished, ...published, ...drafts };
  const document = documents[selectedId] ?? documents[courseId];
  const ordered = orderPreviewDocuments(documents, courseId, modules);
  const filtered = ordered.filter((item) => item.title.toLowerCase().includes(search.trim().toLowerCase()));

  function createLesson() {
    const lessonModule = modules[0];
    if (!lessonModule) return;
    const id = `demo-${crypto.randomUUID()}`;
    onUpdate({ _id: id, _type: "lesson", title: "Untitled lesson", description: "", moduleId: lessonModule.id });
    setSelectedId(id);
    setSearch("");
  }

  function renderEditor(layout: "fields" | "page") {
    return (
      <DocumentEditor
        key={document._id}
        document={document}
        published={Boolean(published[document._id])}
        draft={Boolean(drafts[document._id])}
        modules={modules}
        layout={layout}
        onUpdate={onUpdate}
        onPublish={onPublish}
        onDiscard={onDiscard}
        onUnpublish={onUnpublish}
      />
    );
  }

  return (
    <div className={styles.admin}>
      <div className={styles.toolbar}>
        <span><Layers3 size={17} aria-hidden="true" /> Admin workspace</span>
        <Link href="/studio" prefetch={false}>Open Studio <ArrowUpRight size={15} aria-hidden="true" /></Link>
      </div>
      <Tabs
        label="Admin tools"
        value={activeTool}
        onValueChange={setActiveTool}
        containerClassName={styles.tabs}
        activeTabClassName={styles.activeTab}
        tabClassName={styles.tab}
        contentClassName={styles.tabPanel}
        tabs={[
          {
            title: <><Layers3 size={16} aria-hidden="true" /> Structure</>,
            value: "structure",
            content: (
              <div className={styles.structure}>
                <aside className={styles.library} aria-label="Sample content library">
                  <div className={styles.paneHeading}><strong>Content library</strong></div>
                  <label className={styles.search}>
                    <Search size={16} aria-hidden="true" />
                    <input type="search" aria-label="Search demo content" placeholder="Search content" value={search} onChange={(event) => setSearch(event.currentTarget.value)} />
                  </label>
                  {filtered.length > 0 ? (
                    <ul className={styles.documentList}>
                      {filtered.map((item) => {
                        const Icon = item._type === "course" ? BookOpen : FileText;
                        return (
                          <li key={item._id}>
                            <button type="button" aria-current={item._id === document._id ? "true" : undefined} onClick={() => setSelectedId(item._id)}>
                              <Icon size={16} aria-hidden="true" />
                              <span>{item.title || "Untitled lesson"}</span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  ) : <p className={styles.noResults}>No matching content.</p>}
                </aside>
                <aside className={styles.options} aria-label="Content actions">
                  <div className={styles.paneHeading}><strong>Course options</strong></div>
                  <button className={styles.option} type="button" onClick={() => { setSelectedId(courseId); setSearch(""); }}>
                    <BookOpen size={16} aria-hidden="true" /> Course details
                  </button>
                  {modules.length > 0 && (
                    <button className={styles.option} type="button" onClick={createLesson}>
                      <Plus size={16} aria-hidden="true" /> New lesson
                    </button>
                  )}
                </aside>
                {renderEditor("fields")}
              </div>
            ),
          },
          {
            title: <><Eye size={16} aria-hidden="true" /> Presentation</>,
            value: "presentation",
            content: (
              <section className={styles.presentation} aria-label="Editable page preview">
                <div className={styles.toolIntro}>
                  <h2>Presentation</h2>
                  <p>Edit the title and text directly on this page preview. Publish when the draft is ready.</p>
                </div>
                <label className={styles.documentSelect}>
                  Preview document
                  <select value={document._id} onChange={(event) => setSelectedId(event.currentTarget.value)}>
                    {ordered.map((item) => <option key={item._id} value={item._id}>{item.title || "Untitled lesson"}</option>)}
                  </select>
                </label>
                {renderEditor("page")}
              </section>
            ),
          },
          {
            title: <><Braces size={16} aria-hidden="true" /> Vision</>,
            value: "vision",
            content: <PreviewVision documents={published} />,
          },
        ]}
      />
    </div>
  );
}
