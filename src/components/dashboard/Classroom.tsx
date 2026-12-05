"use client";

import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import {
    useId,
    useRef,
    useState,
    useSyncExternalStore,
    type ReactNode,
} from "react";
import { Sidebar, type SidebarProps } from "./Sidebar";
import styles from "./classroom.module.css";

const desktopQuery = "(min-width: 64rem)";

function subscribeToDesktop(change: () => void) {
    const media = window.matchMedia(desktopQuery);
    media.addEventListener("change", change);
    return () => media.removeEventListener("change", change);
}

const getDesktopSnapshot = () => window.matchMedia(desktopQuery).matches;
const getServerSnapshot = () => undefined;

export function Classroom({ children, ...outline }: SidebarProps & { children: ReactNode }) {
    const sidebarId = useId();
    const toggle = useRef<HTMLButtonElement>(null);
    const desktop = useSyncExternalStore<boolean | undefined>(
        subscribeToDesktop,
        getDesktopSnapshot,
        getServerSnapshot
    );
    const [expanded, setExpanded] = useState<boolean>();
    const isOpen = expanded ?? desktop;
    const drawerOpen = desktop === false && isOpen === true;
    const toggleLabel = isOpen ? "Hide course sidebar" : "Show course sidebar";

    function closeSidebar() {
        setExpanded(false);
        toggle.current?.focus({ preventScroll: true });
    }

    return (
        <div
            data-classroom=""
            data-expanded={isOpen}
            data-drawer-open={drawerOpen}
            className={styles.classroom}
            onKeyDown={(event) => {
                if (event.key === "Escape" && isOpen && !event.defaultPrevented) {
                    event.preventDefault();
                    closeSidebar();
                }
            }}
        >
            <button
                ref={toggle}
                type="button"
                className={styles.sidebarToggle}
                aria-expanded={isOpen}
                aria-controls={sidebarId}
                aria-label={toggleLabel}
                title={toggleLabel}
                onClick={() => setExpanded(!isOpen)}
            >
                <PanelLeftOpen aria-hidden="true" className={styles.openIcon} />
                <PanelLeftClose aria-hidden="true" className={styles.closeIcon} />
            </button>

            <div
                className={styles.scrim}
                aria-hidden="true"
                onClick={closeSidebar}
            />

            <aside
                id={sidebarId}
                className={styles.sidebar}
                aria-label={outline.course.title || "Course sidebar"}
                inert={isOpen === false}
            >
                <Sidebar {...outline} onLessonNavigate={drawerOpen ? closeSidebar : undefined} />
            </aside>

            <main id="classroom-reader" className={styles.reader} inert={drawerOpen}>
                {children}
            </main>
        </div>
    );
}
