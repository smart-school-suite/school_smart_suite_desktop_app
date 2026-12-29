import {
  autoUpdate,
  flip,
  offset,
  shift,
  useFloating,
} from "@floating-ui/react";
import { Icon } from "@iconify/react";
import { AnimatePresence, motion } from "framer-motion";
import {
  forwardRef,
  Fragment,
  useCallback,
  useEffect,
  useId,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { useSelector } from "react-redux";
import { Check, ChevronDown, Minus, Search, X } from "lucide-react";
import HorizontalDashedLine from "../DashedLine/HorizonetalDashedLine";
import { SingleSpinner } from "../Spinners/Spinners";
import Button from "../Buttons/Button";
const CustomDropdown = forwardRef(
  (
    {
      data = [],
      displayKey,
      valueKey,
      onSelect,
      direction = "down",
      isLoading = false,
      placeholder = "Select an option",
      onError,
      error,
      errorMessage = "Field Required",
      optional = false,
      dropdownWidth = "30vw",
      value = null,
      defaultValue = null,
      // false: no green "selected" border or "Looks Good" line (for compact
      // optional pickers); errors still show.
      showFeedback = true,
      // Extra classes for the outer wrapper, e.g. "h-auto" to drop its
      // window-height-based fixed height.
      className = "",
    },
    ref,
  ) => {
    const [selectedItem, setSelectedItem] = useState(defaultValue ?? null);
    const [isToggled, setIsToggled] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const [filteredData, setFilteredData] = useState(data);
    const [highlightedIndex, setHighlightedIndex] = useState(-1);
    const darkMode = useSelector((state) => state.theme.darkMode);
    const inputRef = useRef(null);

    const { x, y, strategy, refs, update } = useFloating({
      placement: direction === "up" ? "top-start" : "bottom-start",
      middleware: [offset(6), flip(), shift()],
      whileElementsMounted: autoUpdate,
    });

    /** ========== Validation & Control from Parent ========== **/
    useImperativeHandle(ref, () => ({
      triggerValidation: () => {
        if (!optional && !selectedItem && onError) {
          onError(errorMessage);
          return false;
        }
        onError?.("");
        return true;
      },
      reset: () => {
        setSelectedItem(null);
        setSearchTerm("");
        onError?.("");
      },
      setValue: (item) => {
        setSelectedItem(item);
        onError?.("");
      },
    }));

    /** ========== Filter Logic ========== **/
    useEffect(() => {
      const timer = setTimeout(() => {
        if (searchTerm && Array.isArray(data)) {
          const filtered = data.filter((item) =>
            item[displayKey[0]]
              ?.toLowerCase()
              .includes(searchTerm.toLowerCase()),
          );
          setFilteredData(filtered);
        } else {
          setFilteredData(data);
        }
      }, 300);
      return () => clearTimeout(timer);
    }, [searchTerm, data, displayKey]);

    useEffect(() => {
      setFilteredData(data);
    }, [data]);

    /** ========== Controlled Value Sync ========== **/
    useEffect(() => {
      if (value === null) {
        setSelectedItem(null);
        return;
      }

      if (value !== undefined && data?.length > 0) {
        const matched = data.find((item) => {
          if (typeof value === "object") {
            return valueKey.every((key) => item[key] === value[key]);
          }
          return item[valueKey[0]] === value;
        });
        if (matched) setSelectedItem(matched);
      }
    }, [value, data, valueKey]);

    /** ========== Highlight Selected Item When Dropdown Opens ========== **/
    useEffect(() => {
      if (isToggled && selectedItem && filteredData?.length > 0) {
        const index = filteredData.findIndex((item) =>
          valueKey.every((key) => item[key] === selectedItem[key]),
        );
        setHighlightedIndex(index);
      } else {
        setHighlightedIndex(-1); // Reset when dropdown closes or no selection
      }
    }, [isToggled, selectedItem, filteredData, valueKey]);

    /** ========== Click Outside Close ========== **/
    useEffect(() => {
      if (!isToggled) return;

      const handleClickOutside = (event) => {
        if (
          refs.floating.current &&
          refs.reference.current &&
          !refs.floating.current.contains(event.target) &&
          !refs.reference.current.contains(event.target)
        ) {
          setIsToggled(false);
          if (!optional && !selectedItem && onError) onError(errorMessage);
        }
      };

      document.addEventListener("pointerdown", handleClickOutside, true);
      return () =>
        document.removeEventListener("pointerdown", handleClickOutside, true);
    }, [isToggled, selectedItem, onError, errorMessage, optional, refs]);

    /** ========== Handlers ========== **/
    const toggleDropdown = useCallback(() => {
      setIsToggled((prev) => !prev);
      update();
    }, [update]);

    const handleSelect = useCallback(
      (item) => {
        setSelectedItem(item);
        setSearchTerm("");
        onError?.("");
        setIsToggled(false);
        if (onSelect) {
          const selectedValues = valueKey.reduce((acc, key) => {
            acc[key] = item[key];
            return acc;
          }, {});
          onSelect(selectedValues, item);
        }
      },
      [onSelect, valueKey, onError],
    );

    /** ========== Render ========== **/
    return (
      <div className={`input-container w-100 ${className}`.trim()}>
        <div className="dropdown-box z-1" ref={refs.setReference}>
          <div
            className="selected-box"
            onClick={toggleDropdown}
            aria-haspopup="true"
            aria-expanded={isToggled}
          >
            <div
              className={`${
                darkMode
                  ? "dark-mode-field"
                  : "bg-white border"
              } 
              d-flex flex-row px-2 justify-content-between rounded-2 pointer-cursor align-items-center
              ${
                error
                  ? "border-danger text-danger"
                  : selectedItem && showFeedback
                    ? "border-success text-success"
                    : ""
              }`}
              style={{ height: 36 }}
            >
              <span
                className="text-overflow-elipse overflow-hidden my-0 text-start font-size-sm text-capitalize"
                data-empty={!selectedItem}
              >
                {selectedItem ? selectedItem[displayKey[0]] : placeholder}
              </span>
              <span>
                <Icon
                  icon="heroicons:chevron-down-20-solid"
                  className={
                    isToggled ? "rotate-180 transition-3s" : "transition-3s"
                  }
                />
              </span>
            </div>
            {error && <span className="font-size-sm text-danger">{error}</span>}
            {!error && selectedItem && showFeedback && (
              <span className="font-size-sm text-success">Looks Good</span>
            )}
          </div>
        </div>

        <AnimatePresence>
          {isToggled && (
            <motion.div
              ref={refs.setFloating}
              style={{
                position: strategy,
                top: y ?? 0,
                left: x ?? 0,
                width: dropdownWidth,
                zIndex: 9999,
                borderRadius: "0.8rem",
              }}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              onAnimationComplete={(definition) => {
                // Only after opening: the close animation must not pull focus
                // away from the field the user clicked into.
                if (definition?.opacity === 1) inputRef.current?.focus();
              }}
              className={`${
                darkMode ? "dark-bg dark-mode-border" : "bg-white border"
              } d-flex flex-column p-2  shadow`}
            >
              <input
                ref={inputRef}
                type="text"
                className={`rounded-2 mt-2 mb-3 p-2 form-control font-size-sm ${
                  darkMode ? "dark-mode-input" : ""
                }`}
                placeholder="Search for anything"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />

              <div className={`scrollable-dropdown scrollbar-xs d-flex flex-column ${darkMode ? "scrollbar-dark" : ""}`}>
                {isLoading ? (
                  <div className="py-3 d-flex justify-content-center align-items-center">
                    <SingleSpinner />
                  </div>
                ) : filteredData && filteredData.length > 0 ? (
                  filteredData.map((item, index) => {
                    const isSelected = selectedItem
                      ? valueKey.every((key) => item[key] === selectedItem[key])
                      : false;
                    return (
                      <Fragment key={index}>
                        <div
                          className={`my-2 ms-1 me-2 dropdown-listitems p-2 font-size-md pointer-cursor rounded-2 ${
                            isSelected
                              ? "primary-background-50 color-primary"
                              : highlightedIndex === index
                                ? "color-primary"
                                : ""
                          }`}
                          onClick={() => handleSelect(item)}
                          onMouseEnter={() => setHighlightedIndex(index)}
                        >
                          <div className="d-flex flex-column">
                            <span className="my-0 font-size-sm">
                              {item[displayKey[0]]}
                            </span>
                            {displayKey[1] && (
                              <span className="my-0 font-size-sm gainsboro-color fw-light">
                                {item[displayKey[1]]}
                              </span>
                            )}
                          </div>
                        </div>
                       <div className="px-2">
                         <HorizontalDashedLine
                          thickness={0.2}
                          color="#ccc"
                          dashed={false}
                        />
                       </div>
                      </Fragment>
                    );
                  })
                ) : (
                  <div className="py-3">
                    {searchTerm ? (
                      /* Fallback 1: Active Search yields 0 results */
                      <div className="d-flex flex-column align-items-center gap-2 text-center my-2 px-2">
                        <img
                          src="/sss-maskot/404.png"
                          alt="No matching results found"
                          style={{
                            height: "90px",
                            width: "90px",
                            objectFit: "contain",
                          }}
                        />
                        <span className="fw-semibold font-size-sm">
                          No matching results found
                        </span>
                        <p className="text-muted font-size-sm mb-1">
                          No items match &quot;{searchTerm}&quot;. Check for
                          typos or try another search term.
                        </p>
                        <Button variant="link" onClick={() => setSearchTerm("")}>
                          Clear Search
                        </Button>
                      </div>
                    ) : (
                      /* Fallback 2: No option data available in dropdown */
                      <div className="d-flex flex-column align-items-center gap-2 text-center my-2 px-2">
                        <img
                          src="/sss-maskot/404.png"
                          alt="No options available"
                          style={{
                            height: "90px",
                            width: "90px",
                            objectFit: "contain",
                          }}
                        />
                        <span className="fw-semibold font-size-sm">
                          No Options Available
                        </span>
                        <p className="text-muted font-size-sm mb-0">
                          There are currently no options to display.
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  },
);

export default CustomDropdown;

/** A small checkbox drawn with theme tokens, so it reads the same in light and dark mode. */
function CheckMark({ checked, partial = false }) {
  const on = checked || partial;
  return (
    <span
      aria-hidden="true"
      className="d-inline-flex align-items-center justify-content-center flex-shrink-0 rounded-1"
      style={{
        width: 16,
        height: 16,
        border: `1px solid ${on ? "var(--primary-color-500)" : "var(--line, var(--iron-300))"}`,
        backgroundColor: on ? "var(--primary-color-500)" : "transparent",
        color: "#fff",
        transition: "background-color 0.12s ease, border-color 0.12s ease",
      }}
    >
      {checked ? <Check size={12} strokeWidth={3} /> : partial ? <Minus size={12} strokeWidth={3} /> : null}
    </span>
  );
}

/**
 * Choose several options. The closed box shows the first choices as chips (each removable) and a "+N" count;
 * the menu has a search, "Select all" / "Clear" for the visible options, and keyboard support (arrows,
 * Enter or Space to toggle, Escape to close).
 */
export const MultiSelectDropdown = forwardRef(
  (
    {
      data = [],
      displayKey,
      valueKey,
      onSelect,
      direction = "down",
      isLoading = false,
      placeholder = "Select one or more options",
      onError,
      error,
      errorMessage = "Field Required",
      optional = false,
      dropdownWidth = "30vw",
      value = null,
      defaultValue = null,
      // false: no green "selected" border or "Looks Good" line; errors still show.
      showFeedback = true,
      className = "",
    },
    ref,
  ) => {
    const options = data ?? [];
    const [selectedItems, setSelectedItems] = useState(defaultValue ?? []);
    const [isToggled, setIsToggled] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const [query, setQuery] = useState("");
    const [highlightedIndex, setHighlightedIndex] = useState(-1);
    const darkMode = useSelector((state) => state.theme.darkMode);
    const inputRef = useRef(null);
    const listRef = useRef(null);
    const listId = useId();

    const { x, y, strategy, refs, update } = useFloating({
      placement: direction === "up" ? "top-start" : "bottom-start",
      middleware: [offset(6), flip(), shift({ padding: 8 })],
      whileElementsMounted: autoUpdate,
    });

    const idOf = useCallback((item) => item?.[valueKey[0]], [valueKey]);
    const labelOf = (item) => item?.[displayKey[0]];

    /** ========== Validation & Control from Parent ========== **/
    useImperativeHandle(ref, () => ({
      triggerValidation: () => {
        if (!optional && selectedItems.length === 0 && onError) {
          onError(errorMessage);
          return false;
        }
        onError?.("");
        return true;
      },
      reset: () => {
        setSelectedItems([]);
        setSearchTerm("");
        onError?.("");
      },
      setValue: (items) => {
        setSelectedItems(items);
        onError?.("");
      },
    }));

    /** ========== Controlled Value Sync ========== **/
    useEffect(() => {
      if (value === null || value === undefined) {
        setSelectedItems([]);
        return;
      }
      if (Array.isArray(value) && options.length > 0) {
        const matchedItems = value
          .map((val) =>
            options.find((item) =>
              typeof val === "object" ? valueKey.every((key) => item[key] === val[key]) : item[valueKey[0]] === val,
            ),
          )
          .filter((item) => item !== undefined);
        setSelectedItems(matchedItems);
      }
    }, [value, data, valueKey]);

    /** ========== Search (debounced) ========== **/
    useEffect(() => {
      const timer = setTimeout(() => setQuery(searchTerm.trim().toLowerCase()), 150);
      return () => clearTimeout(timer);
    }, [searchTerm]);

    const filteredData = query
      ? options.filter((item) =>
          displayKey.some((key) => String(item[key] ?? "").toLowerCase().includes(query)),
        )
      : options;

    /** ========== Click Outside Close ========== **/
    useEffect(() => {
      if (!isToggled) return;
      const handleClickOutside = (event) => {
        if (
          refs.floating.current &&
          refs.reference.current &&
          !refs.floating.current.contains(event.target) &&
          !refs.reference.current.contains(event.target)
        ) {
          close();
        }
      };
      document.addEventListener("pointerdown", handleClickOutside, true);
      return () => document.removeEventListener("pointerdown", handleClickOutside, true);
    });

    // Reset the highlight when the menu opens or the search changes.
    useEffect(() => {
      setHighlightedIndex(-1);
    }, [isToggled, query]);

    // Keep the highlighted option in view while moving with the keyboard.
    useEffect(() => {
      if (highlightedIndex < 0) return;
      listRef.current?.querySelector(`[data-index="${highlightedIndex}"]`)?.scrollIntoView({ block: "nearest" });
    }, [highlightedIndex]);

    /** ========== Handlers ========== **/
    const emit = useCallback(
      (items) => {
        setSelectedItems(items);
        onError?.("");
        onSelect?.(
          items.map((selected) =>
            valueKey.reduce((acc, key) => {
              acc[key] = selected[key];
              return acc;
            }, {}),
          ),
        );
      },
      [onError, onSelect, valueKey],
    );

    function close() {
      setIsToggled(false);
      setSearchTerm("");
      if (!optional && selectedItems.length === 0 && onError) onError(errorMessage);
    }

    const toggleDropdown = () => {
      if (isToggled) close();
      else {
        setIsToggled(true);
        update();
      }
    };

    const isSelected = (item) => selectedItems.some((selected) => idOf(selected) === idOf(item));

    const toggleItem = (item) =>
      emit(isSelected(item) ? selectedItems.filter((selected) => idOf(selected) !== idOf(item)) : [...selectedItems, item]);

    // "Select all" and "Clear" act on the options the search shows.
    const visibleSelected = filteredData.filter(isSelected).length;
    const allVisibleSelected = filteredData.length > 0 && visibleSelected === filteredData.length;
    const selectVisible = () =>
      emit([...selectedItems, ...filteredData.filter((item) => !isSelected(item))]);
    const clearVisible = () => {
      const visible = new Set(filteredData.map(idOf));
      emit(selectedItems.filter((item) => !visible.has(idOf(item))));
    };

    const onKeyDown = (event) => {
      if (event.key === "ArrowDown") {
        event.preventDefault();
        setHighlightedIndex((index) => Math.min(filteredData.length - 1, index + 1));
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        setHighlightedIndex((index) => Math.max(0, index - 1));
      } else if ((event.key === "Enter" || (event.key === " " && highlightedIndex >= 0)) && filteredData[highlightedIndex]) {
        event.preventDefault();
        toggleItem(filteredData[highlightedIndex]);
      } else if (event.key === "Escape") {
        event.preventDefault();
        close();
        refs.reference.current?.querySelector("[aria-haspopup]")?.focus();
      }
    };

    /** ========== Closed box ========== **/
    const MAX_CHIPS = 3;
    const chipClass = darkMode ? "dark-bg color-primary" : "primary-background-50 color-primary";
    const renderSelectedItems = () => {
      if (selectedItems.length === 0) {
        return <span className="text-truncate font-size-sm text-iron-400">{placeholder}</span>;
      }
      if (options.length > 1 && selectedItems.length === options.length) {
        return (
          <span className={`${chipClass} font-size-xs fw-medium rounded-2 px-2 py-1 text-nowrap`}>
            All selected · {options.length}
          </span>
        );
      }
      const extra = selectedItems.length - MAX_CHIPS;
      return (
        <div className="d-flex flex-wrap align-items-center gap-1 overflow-hidden">
          {selectedItems.slice(0, MAX_CHIPS).map((item) => (
            <span
              key={idOf(item)}
              className={`${chipClass} d-inline-flex align-items-center gap-1 font-size-xs fw-medium rounded-2 ps-2 pe-1 py-1`}
              style={{ maxWidth: "12rem" }}
            >
              <span className="text-truncate">{labelOf(item)}</span>
              <button
                type="button"
                className="d-inline-flex border-0 transparent-bg p-0 color-primary opacity-75"
                aria-label={`Remove ${labelOf(item)}`}
                title="Remove"
                onClick={(event) => {
                  event.stopPropagation();
                  toggleItem(item);
                }}
              >
                <X size={12} strokeWidth={2} />
              </button>
            </span>
          ))}
          {extra > 0 && <span className="font-size-xs fw-medium text-iron-500 px-1">+{extra}</span>}
        </div>
      );
    };

    const feedback = !error && selectedItems.length > 0 && showFeedback;

    return (
      <div className={`input-container ${className}`.trim()}>
        <div className="dropdown-box z-1" ref={refs.setReference}>
          <div className="selected-box">
            <div
              role="combobox"
              tabIndex={0}
              aria-haspopup="listbox"
              aria-expanded={isToggled}
              aria-controls={listId}
              onClick={toggleDropdown}
              onKeyDown={(event) => {
                if (!isToggled && (event.key === "Enter" || event.key === " " || event.key === "ArrowDown")) {
                  event.preventDefault();
                  toggleDropdown();
                }
              }}
              className={`${darkMode ? "dark-mode-field" : "bg-white border"}
              d-flex flex-row gap-2 justify-content-between rounded-2 pointer-cursor align-items-center
              ${error ? "border-danger" : feedback ? "border-success" : ""}`}
              style={{ minHeight: 36, padding: "0.25rem 0.5rem" }}
            >
              {renderSelectedItems()}
              <span className="d-flex align-items-center gap-1 flex-shrink-0 text-iron-400">
                {selectedItems.length > 0 && (
                  <button
                    type="button"
                    className="d-inline-flex border-0 transparent-bg p-0 text-iron-400"
                    aria-label="Clear selection"
                    title="Clear selection"
                    onClick={(event) => {
                      event.stopPropagation();
                      emit([]);
                    }}
                  >
                    <X size={14} strokeWidth={1.75} />
                  </button>
                )}
                <ChevronDown size={16} strokeWidth={1.75} className={isToggled ? "rotate-180 transition-3s" : "transition-3s"} />
              </span>
            </div>
            {error && <span className="font-size-sm text-danger">{error}</span>}
            {feedback && <span className="font-size-sm text-success">Looks Good</span>}
          </div>
        </div>

        <AnimatePresence>
          {isToggled && (
            <motion.div
              ref={refs.setFloating}
              style={{
                position: strategy,
                top: y ?? 0,
                left: x ?? 0,
                width: dropdownWidth,
                zIndex: 9999,
              }}
              initial={{ opacity: 0, y: direction === "up" ? 4 : -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: direction === "up" ? 4 : -4 }}
              transition={{ duration: 0.15, ease: "easeOut" }}
              onAnimationComplete={(definition) => {
                // Only after opening: the close animation must not pull focus away.
                if (definition?.opacity === 1) inputRef.current?.focus();
              }}
              className={`${darkMode ? "dark-bg dark-mode-border" : "bg-white border"} d-flex flex-column gap-2 p-2 rounded-3 shadow`}
            >
              <div className="position-relative">
                <Search
                  size={14}
                  strokeWidth={1.75}
                  className="position-absolute text-iron-400"
                  style={{ left: "0.6rem", top: "50%", transform: "translateY(-50%)" }}
                />
                <input
                  ref={inputRef}
                  type="text"
                  role="searchbox"
                  aria-controls={listId}
                  className={`form-control rounded-2 font-size-sm ${darkMode ? "dark-mode-input" : ""}`}
                  style={{ height: 32, paddingLeft: "2rem" }}
                  placeholder="Search"
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  onKeyDown={onKeyDown}
                />
              </div>

              {!isLoading && filteredData.length > 0 && (
                <div className="d-flex flex-row align-items-center justify-content-between gap-2 px-1 font-size-xs">
                  <button
                    type="button"
                    className="d-flex align-items-center gap-2 border-0 transparent-bg p-0 text-reset"
                    onClick={allVisibleSelected ? clearVisible : selectVisible}
                  >
                    <CheckMark checked={allVisibleSelected} partial={visibleSelected > 0 && !allVisibleSelected} />
                    <span className="fw-medium">{query ? `Select all ${filteredData.length} results` : "Select all"}</span>
                  </button>
                  <span className="text-iron-500 text-nowrap">
                    {selectedItems.length} of {options.length} selected
                  </span>
                </div>
              )}

              <div
                ref={listRef}
                id={listId}
                role="listbox"
                aria-multiselectable="true"
                className={`scrollbar-sm d-flex flex-column gap-1 overflow-auto border-top pt-2 ${darkMode ? "scrollbar-dark" : ""}`}
                style={{ maxHeight: "15rem", overflowX: "hidden" }}
              >
                {isLoading ? (
                  <div className="py-3 d-flex justify-content-center">
                    <SingleSpinner />
                  </div>
                ) : filteredData.length > 0 ? (
                  filteredData.map((item, index) => {
                    const selected = isSelected(item);
                    const highlighted = highlightedIndex === index;
                    return (
                      <div
                        key={idOf(item) ?? index}
                        data-index={index}
                        role="option"
                        aria-selected={selected}
                        className={`d-flex flex-row align-items-center gap-2 rounded-2 px-2 py-1 pointer-cursor flex-shrink-0 ${
                          highlighted ? "bg-iron-100" : ""
                        }`}
                        style={{ minHeight: 32 }}
                        onClick={() => toggleItem(item)}
                        onMouseEnter={() => setHighlightedIndex(index)}
                        onMouseLeave={() => setHighlightedIndex(-1)}
                      >
                        <CheckMark checked={selected} />
                        <div className="d-flex flex-column overflow-hidden flex-grow-1">
                          <span className={`font-size-sm text-truncate text-capitalize ${selected ? "fw-medium" : ""}`}>
                            {labelOf(item)}
                          </span>
                          {displayKey[1] && item[displayKey[1]] !== undefined && item[displayKey[1]] !== null && (
                            <span className="font-size-xs text-iron-500 text-truncate">{item[displayKey[1]]}</span>
                          )}
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="d-flex flex-column align-items-center gap-1 text-center py-3 px-2">
                    <img src="/sss-maskot/404.png" alt="" style={{ height: 64, width: 64, objectFit: "contain" }} />
                    <span className="fw-semibold font-size-sm">{searchTerm ? "No matches" : "No options available"}</span>
                    <span className="text-iron-500 font-size-xs">
                      {searchTerm ? `Nothing matches "${searchTerm}".` : "There is nothing to choose from yet."}
                    </span>
                    {searchTerm && (
                      <Button variant="link" onClick={() => setSearchTerm("")}>
                        Clear search
                      </Button>
                    )}
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  },
);
