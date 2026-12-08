import type { EditorState, Text } from '@codemirror/state';
import type { EditorView, ViewUpdate } from '@codemirror/view';

/** `CodeMirror` component emits definition. */
export const codeMirrorEmits = {
  /** Model Update */
  'update:modelValue': (_value: string | Text = '') => true,
  /** CodeMirror ViewUpdate */
  update: (_value: ViewUpdate) => true,
  /** CodeMirror onReady */
  ready: (_value: { view: EditorView; state: EditorState; container: HTMLElement }) => true,
  /** CodeMirror onFocus */
  focus: (_value: boolean) => true,
  /** State Changed */
  change: (_value: EditorState) => true,
  /** CodeMirror onDestroy */
  destroy: () => true
};

/** Typed `emit` function matching {@link codeMirrorEmits}. */
export type CodeMirrorEmit = {
  (event: 'update:modelValue', value: string | Text): void;
  (event: 'update', value: ViewUpdate): void;
  (
    event: 'ready',
    value: {
      view: EditorView;
      state: EditorState;
      container: HTMLElement;
    }
  ): void;
  (event: 'focus', value: boolean): void;
  (event: 'change', value: EditorState): void;
  (event: 'destroy'): void;
};
