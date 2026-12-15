import { SideMenuList } from "../../layout/sideMenuList";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import {
  ArrowRight,
  CornerDownLeft,
  FileText,
  Search,
  X,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

type RouteSuggestion = {
  name: string;
  path: string;
  group: string;
};

function buildSuggestions(query: string): RouteSuggestion[] {
  const normalizedQuery = query.trim().toLowerCase();
  if (!normalizedQuery) return [];

  const results: RouteSuggestion[] = [];

  for (const route of SideMenuList) {
    if (!route.menu) {
      if (route.path && route.name.toLowerCase().includes(normalizedQuery)) {
        results.push({
          name: route.label ?? route.name,
          path: route.path,
          group: "Pages",
        });
      }
      continue;
    }

    for (const item of route.menu) {
      const label = item.label ?? item.name;
      if (
        item.path &&
        (item.name.toLowerCase().includes(normalizedQuery) ||
          label.toLowerCase().includes(normalizedQuery))
      ) {
        results.push({
          name: label,
          path: item.path,
          group: route.label ?? route.name,
        });
      }
    }
  }

  return results;
}

function groupSuggestions(suggestions: RouteSuggestion[]) {
  return suggestions.reduce<Record<string, RouteSuggestion[]>>((groups, item) => {
    if (!groups[item.group]) groups[item.group] = [];
    groups[item.group].push(item);
    return groups;
  }, {});
}

export default function SearchBox() {
  const navigate = useNavigate();
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const [userInput, setUserInput] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const suggestions = useMemo(
    () => buildSuggestions(userInput),
    [userInput],
  );
  const groupedSuggestions = useMemo(
    () => groupSuggestions(suggestions),
    [suggestions],
  );
  const orderedSuggestions = useMemo(
    () => Object.values(groupedSuggestions).flat(),
    [groupedSuggestions],
  );
  const hasQuery = userInput.trim().length > 0;
  const showDropdown = isOpen && hasQuery;

  const closeDropdown = useCallback(() => {
    setIsOpen(false);
    setActiveIndex(0);
  }, []);

  const clearSearch = useCallback(() => {
    setUserInput("");
    setActiveIndex(0);
    inputRef.current?.focus();
  }, []);

  const navigateTo = useCallback(
    (path: string) => {
      navigate(path);
      setUserInput("");
      closeDropdown();
      inputRef.current?.blur();
    },
    [closeDropdown, navigate],
  );

  useEffect(() => {
    setActiveIndex(0);
  }, [userInput]);

  useEffect(() => {
    if (!showDropdown) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        closeDropdown();
      }
    };

    const handleEscape = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") {
        closeDropdown();
        inputRef.current?.blur();
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [closeDropdown, showDropdown]);

  useEffect(() => {
    const handleShortcut = (event: globalThis.KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        inputRef.current?.focus();
        setIsOpen(true);
      }
    };

    document.addEventListener("keydown", handleShortcut);
    return () => document.removeEventListener("keydown", handleShortcut);
  }, []);

  useEffect(() => {
    if (!showDropdown || !listRef.current) return;

    const activeItem = listRef.current.querySelector<HTMLElement>(
      `[data-index="${activeIndex}"]`,
    );
    activeItem?.scrollIntoView({ block: "nearest" });
  }, [activeIndex, showDropdown]);

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (!showDropdown) {
      if (event.key === "ArrowDown" && hasQuery) {
        setIsOpen(true);
      }
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((prev) =>
        orderedSuggestions.length === 0
          ? 0
          : Math.min(prev + 1, orderedSuggestions.length - 1),
      );
      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((prev) => Math.max(prev - 1, 0));
      return;
    }

    if (event.key === "Enter") {
      event.preventDefault();
      const selected = orderedSuggestions[activeIndex];
      if (selected) navigateTo(selected.path);
    }
  };

  let runningIndex = -1;

  return (
    <div ref={containerRef} className="relative z-50 min-w-0 flex-1">
      <div className="flex min-w-0 items-center gap-2.5">
        <Search
          className="h-[18px] w-[18px] shrink-0 text-[#94A3B8]"
          strokeWidth={2}
          aria-hidden
        />
        <input
          ref={inputRef}
          type="text"
          inputMode="search"
          autoComplete="off"
          spellCheck={false}
          role="combobox"
          aria-expanded={showDropdown}
          aria-controls="admin-search-results"
          aria-autocomplete="list"
          aria-activedescendant={
            showDropdown && orderedSuggestions[activeIndex]
              ? `search-option-${activeIndex}`
              : undefined
          }
          placeholder="Search pages, reports, settings..."
          value={userInput}
          onChange={(event) => {
            setUserInput(event.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          className="min-w-0 flex-1 border-0 bg-transparent text-[0.9375rem] font-medium text-[#1E293B] shadow-none outline-none ring-0 placeholder:font-normal placeholder:text-[#94A3B8] focus:border-0 focus:outline-none focus:ring-0 focus-visible:outline-none focus-visible:ring-0"
        />

        {hasQuery ? (
          <button
            type="button"
            onClick={clearSearch}
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[#94A3B8] transition hover:bg-[#F1F5F9] hover:text-[#475569]"
            aria-label="Clear search"
          >
            <X className="h-4 w-4" />
          </button>
        ) : (
          <kbd className="hidden shrink-0 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-0.5 text-[11px] font-medium text-[#64748B] lg:inline-block">
            Ctrl K
          </kbd>
        )}
      </div>

      {showDropdown && (
        <div className="absolute left-0 right-0 top-[calc(100%+0.625rem)] overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-[0_16px_40px_rgba(15,23,42,0.12)]">
          <div className="flex items-center justify-between border-b border-[#F1F5F9] px-4 py-2.5">
            <p className="text-xs font-semibold uppercase tracking-wide text-[#64748B]">
              Quick navigation
            </p>
            <span className="text-[11px] text-[#94A3B8]">
              {suggestions.length}{" "}
              {suggestions.length === 1 ? "result" : "results"}
            </span>
          </div>

          {suggestions.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-6 py-10 text-center">
              <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-[#F8FAFC]">
                <Search className="h-5 w-5 text-[#94A3B8]" />
              </div>
              <p className="text-sm font-medium text-[#334155]">
                No pages found
              </p>
              <p className="mt-1 max-w-[240px] text-xs leading-relaxed text-[#94A3B8]">
                Try a different keyword like &quot;product&quot;, &quot;user&quot;, or
                &quot;report&quot;.
              </p>
            </div>
          ) : (
            <ul
              id="admin-search-results"
              ref={listRef}
              role="listbox"
              className="max-h-[min(420px,50vh)] overflow-y-auto py-2"
            >
              {Object.entries(groupedSuggestions).map(([group, items]) => (
                <li key={group}>
                  <p className="px-4 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8]">
                    {group}
                  </p>
                  <ul className="px-2">
                    {items.map((item) => {
                      runningIndex += 1;
                      const itemIndex = runningIndex;
                      const isActive = itemIndex === activeIndex;

                      return (
                        <li key={`${item.path}-${itemIndex}`}>
                          <button
                            id={`search-option-${itemIndex}`}
                            type="button"
                            role="option"
                            aria-selected={isActive}
                            data-index={itemIndex}
                            onMouseEnter={() => setActiveIndex(itemIndex)}
                            onClick={() => navigateTo(item.path)}
                            className={`group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${
                              isActive
                                ? "bg-primaryColor/8 text-primaryColor"
                                : "text-[#334155] hover:bg-[#F8FAFC]"
                            }`}
                          >
                            <span
                              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition-colors ${
                                isActive
                                  ? "border-primaryColor/15 bg-white text-primaryColor"
                                  : "border-[#E2E8F0] bg-[#F8FAFC] text-[#64748B] group-hover:border-[#CBD5E1]"
                              }`}
                            >
                              <FileText className="h-4 w-4" strokeWidth={1.75} />
                            </span>

                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-sm font-medium">
                                {item.name}
                              </span>
                              <span
                                className={`mt-0.5 block truncate text-xs ${
                                  isActive ? "text-primaryColor/70" : "text-[#94A3B8]"
                                }`}
                              >
                                {item.path}
                              </span>
                            </span>

                            <ArrowRight
                              className={`h-4 w-4 shrink-0 transition-all ${
                                isActive
                                  ? "translate-x-0 opacity-100"
                                  : "translate-x-[-4px] opacity-0 group-hover:translate-x-0 group-hover:opacity-50"
                              }`}
                            />
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </li>
              ))}
            </ul>
          )}

          <div className="flex items-center gap-4 border-t border-[#F1F5F9] bg-[#FAFBFC] px-4 py-2.5 text-[11px] text-[#94A3B8]">
            <span className="inline-flex items-center gap-1">
              <kbd className="rounded border border-[#E2E8F0] bg-white px-1.5 py-0.5">
                ↑
              </kbd>
              <kbd className="rounded border border-[#E2E8F0] bg-white px-1.5 py-0.5">
                ↓
              </kbd>
              navigate
            </span>
            <span className="inline-flex items-center gap-1">
              <CornerDownLeft className="h-3 w-3" />
              select
            </span>
            <span className="inline-flex items-center gap-1">
              <kbd className="rounded border border-[#E2E8F0] bg-white px-1.5 py-0.5">
                esc
              </kbd>
              close
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
