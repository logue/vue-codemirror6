import { EditorSelection, type SelectionRange, type Text } from '@codemirror/state';

import type { EditorView } from '@codemirror/view';
import type { ShallowRef } from 'vue';

/**
 * CodeMirror 5 style functions, kept for backward compatibility.
 *
 * Every function is safe to call while the editor is not mounted.
 *
 * @param view - Editor view to operate on.
 */
export function useCodeMirror5Compat(view: Readonly<ShallowRef<EditorView | undefined>>) {
  /**
   * Get the text between the given points in the editor.
   *
   * @param from - start line number
   * @param to - end line number
   */
  const getRange = (from?: number, to?: number): string | undefined =>
    view.value?.state.sliceDoc(from, to);
  /**
   * Get the content of line.
   *
   * @param number - line number
   */
  const getLine = (number: number): string | undefined =>
    view.value?.state.doc.line(number + 1).text;
  /** Get the number of lines in the editor. */
  const lineCount = (): number => view.value?.state.doc.lines ?? 0;
  /** Retrieve one end of the primary selection. */
  const getCursor = (): number => view.value?.state.selection.main.head ?? 0;
  /** Retrieves a list of all current selections. */
  const listSelections = (): readonly SelectionRange[] => {
    return view.value?.state.selection.ranges ?? [];
  };
  /** Get the currently selected code. */
  const getSelection = (): string => {
    if (!view.value) {
      return '';
    }
    return view.value.state.sliceDoc(
      view.value.state.selection.main.from,
      view.value.state.selection.main.to
    );
  };
  /**
   * The length of the given array should be the same as the number of active selections.
   * Replaces the content of the selections with the strings in the array.
   */
  const getSelections = (): string[] => {
    const s = view.value?.state;
    if (!s) {
      return [];
    }

    return s.selection.ranges.map((r: { from: number; to: number }) => s.sliceDoc(r.from, r.to));
  };
  /** Return true if any text is selected. */
  const somethingSelected = (): boolean =>
    view.value?.state.selection.ranges.some((r: { empty: boolean }) => !r.empty) ?? false;

  /**
   * Replace the part of the document between from and to with the given string.
   *
   * @param replacement - replacement text
   * @param from - start string at position
   * @param to -  insert the string at position
   */
  const replaceRange = (replacement: string | Text, from: number, to: number): void => {
    if (view.value) {
      view.value.dispatch({
        changes: {
          from,
          to,
          insert: replacement
        }
      });
    }
  };
  /**
   * Replace the selection(s) with the given string.
   * By default, the new selection ends up after the inserted text.
   *
   * @param replacement - replacement text
   */
  const replaceSelection = (replacement: string | Text): void => {
    if (view.value) {
      view.value.dispatch(view.value.state.replaceSelection(replacement));
    }
  };
  /**
   * Set the cursor position.
   *
   * @param position - position.
   */
  const setCursor = (position: number): void => {
    if (view.value) {
      view.value.dispatch({
        selection: {
          anchor: position
        }
      });
    }
  };
  /**
   * Set a single selection range.
   *
   * @param anchor - anchor position
   * @param head -
   */
  const setSelection = (anchor: number, head?: number): void => {
    if (view.value) {
      view.value.dispatch({
        selection: {
          anchor,
          head
        }
      });
    }
  };
  /**
   * Sets a new set of selections. There must be at least one selection in the given array.
   *
   * @param ranges - Selection range
   * @param primary -
   */
  const setSelections = (ranges: readonly SelectionRange[], primary?: number): void => {
    if (view.value) {
      view.value.dispatch({
        selection: EditorSelection.create(ranges, primary)
      });
    }
  };
  /**
   * Applies the given function to all existing selections, and calls extendSelections on the result.
   *
   * @param f - function
   */
  const extendSelectionsBy = (f: (range: SelectionRange) => number): void => {
    if (view.value) {
      view.value.dispatch({
        selection: EditorSelection.create(
          view.value.state.selection.ranges.map((r: SelectionRange) => r.extend(f(r)))
        )
      });
    }
  };

  return {
    getRange,
    getLine,
    lineCount,
    getCursor,
    listSelections,
    getSelection,
    getSelections,
    somethingSelected,
    replaceRange,
    replaceSelection,
    setCursor,
    setSelection,
    setSelections,
    extendSelectionsBy
  };
}
