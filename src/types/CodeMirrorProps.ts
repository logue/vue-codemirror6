import type { LanguageSupport } from '@codemirror/language';
import type { LintSource } from '@codemirror/lint';
import type { Extension, Text } from '@codemirror/state';
import type { KeyBinding } from '@codemirror/view';
import type { StyleSpec } from 'style-mod';
import type { ExtractPropTypes, PropType } from 'vue';

/** `CodeMirror` component props definition. */
export const codeMirrorProps = {
  /** Model value */
  modelValue: {
    type: String as PropType<string | Text>,
    default: ''
  },
  /**
   * Theme
   *
   * @see {@link https://codemirror.net/docs/ref/#view.EditorView^theme}
   */
  theme: {
    type: Object as PropType<Record<string, StyleSpec>>,
    default: () => {
      return {};
    }
  },
  /** Dark Mode */
  dark: {
    type: Boolean,
    default: false
  },
  /**
   * Use Basic Setup
   *
   * This will enable the basic setup for the editor.
   *
   * @see {@link https://codemirror.net/docs/ref/#codemirror.basicSetup}
   */
  basic: {
    type: Boolean,
    default: false
  },
  /**
   * Use Minimal Setup (The basic setting has priority.)
   *
   * @see {@link https://codemirror.net/docs/ref/#codemirror.minimalSetup}
   */
  minimal: {
    type: Boolean,
    default: false
  },
  /**
   * Placeholder
   *
   * @see {@link https://codemirror.net/docs/ref/#view.placeholder}
   */
  placeholder: {
    type: String as PropType<string | HTMLElement>,
    default: undefined
  },
  /**
   * Line wrapping
   *
   * An extension that enables line wrapping in the editor (by setting CSS white-space to pre-wrap in the content).
   *
   * @see {@link https://codemirror.net/docs/ref/#view.EditorView%5ElineWrapping}
   */
  wrap: {
    type: Boolean,
    default: false
  },
  /**
   * Allow tab key indent.
   *
   * This will enable the tab key to indent the current line or selection.
   *
   * @see {@link https://codemirror.net/examples/tab/}
   */
  tab: {
    type: Boolean,
    default: false
  },
  /**
   * Tab character
   *
   * This is the unit of indentation used when the editor is configured to indent with tabs.
   * It is also used to determine the size of the tab character when the editor is configured to use tabs for indentation..
   *
   * @see {@link https://codemirror.net/docs/ref/#state.EditorState^indentUnit}
   */
  indentUnit: {
    type: String,
    default: undefined
  },
  /**
   * Allow Multiple Selection.
   *
   * This allows the editor to have multiple selections at the same time.
   * This is useful for editing multiple parts of the document at once.
   * If this is set to true, the editor will allow multiple selections.
   * If this is set to false, the editor will only allow a single selection.
   *
   * @see {@link https://codemirror.net/docs/ref/#state.EditorState^allowMultipleSelections}
   */
  allowMultipleSelections: {
    type: Boolean,
    default: false
  },
  /**
   * Tab size
   *
   * This is the number of spaces that a tab character represents in the editor.
   * It is used to determine the size of the tab character when the editor is configured to use tabs for indentation.
   * If this is set to a number, the editor will use that number of spaces for each tab character.
   *
   * @see {@link https://codemirror.net/docs/ref/#state.EditorState^tabSize}
   */
  tabSize: {
    type: Number,
    default: undefined
  },
  /**
   * Set line break (separetor) char.
   *
   * This is the character that is used to separate lines in the editor.
   * It is used to determine the line break character when the editor is configured to use a specific line break character.
   *
   * @see {@link https://codemirror.net/docs/ref/#state.EditorState^lineSeparator}
   */
  lineSeparator: {
    type: String,
    default: undefined
  },
  /**
   * Readonly
   *
   * This is a CodeMirror Facet that allows you to set the editor to read-only mode.
   * When this is set to true, the editor will not allow any changes to be made to the document.
   * This is useful for displaying code that should not be edited, such as documentation or examples.
   * If this is set to false, the editor will allow changes to be made to the document.
   *
   * @see {@link https://codemirror.net/docs/ref/#state.EditorState^readOnly}
   */
  readonly: {
    type: Boolean,
    default: false
  },
  /**
   * Disable input.
   *
   * This is the reversed value of the CodeMirror editable.
   * Similar to `readonly`, but setting this value to true disables dragging.
   *
   * @see {@link https://codemirror.net/docs/ref/#view.EditorView^editable}
   */
  disabled: {
    type: Boolean,
    default: false
  },
  /**
   * Additional Extension
   *
   * You can use this to add any additional extensions that you want to use in the editor.
   *
   * @see {@link https://codemirror.net/docs/ref/#state.Extension}
   */
  extensions: {
    type: Array as PropType<Extension[]>,
    default: () => {
      return [];
    }
  },
  /**
   * Language Phreses
   *
   * This is a CodeMirror Facet that allows you to define custom phrases for the editor.
   * It can be used to override default phrases or add new ones.
   * This is useful for translating the editor to different languages or for customizing the editor's UI.
   *
   * @see {@link https://codemirror.net/examples/translate/}
   */
  phrases: {
    type: Object as PropType<Record<string, string>>,
    default: undefined
  },
  /**
   * CodeMirror Language
   *
   * This is a CodeMirror Facet that allows you to define the language of the editor.
   * It can be used to enable syntax highlighting and other language-specific features.
   * It is useful for displaying code in a specific language, such as JavaScript, Python, or HTML.
   *
   * @see {@link https://codemirror.net/docs/ref/#language}
   */
  language: {
    type: Object as PropType<LanguageSupport>,
    default: undefined
  },
  /**
   * CodeMirror Language (ignored when `language` is specified)
   *
   * @deprecated Conflicts with the HTML `lang` attribute. Use `language` instead.
   */
  lang: {
    type: Object as PropType<LanguageSupport>,
    default: undefined
  },
  /**
   * CodeMirror Linter
   *
   * This is a CodeMirror Facet that allows you to define a linter for the editor.
   * It can be used to check the code for errors and warnings, and to provide feedback to the user.
   * It is useful for displaying code in a specific language, such as JavaScript, Python, or HTML.
   * This is useful for providing feedback to the user about the code they are writing.
   *
   * @see {@link https://codemirror.net/docs/ref/#lint.linter}
   */
  linter: {
    type: Function as PropType<LintSource>,
    default: undefined
  },
  /**
   * Linter Config
   *
   * This is a CodeMirror Facet that allows you to define the configuration for the linter.
   * It can be used to specify options for the linter, such as the severity of errors and warnings, and to customize the behavior of the linter.
   * This is useful for providing feedback to the user about the code they are writing.
   *
   * @see {@link https://codemirror.net/docs/ref/#lint.linter^config}
   */
  linterConfig: {
    type: Object,
    default: () => {
      return {};
    }
  },
  /**
   * Forces any linters configured to run when the editor is idle to run right away.
   *
   * This is useful for running linters on the initial load of the editor, or when the user has made changes to the code and wants to see the results immediately.
   *
   * @see {@link https://codemirror.net/docs/ref/#lint.forceLinting}
   */
  forceLinting: {
    type: Boolean,
    default: false
  },
  /**
   * Show Linter Gutter
   *
   * An area to 🔴 the lines with errors will be displayed.
   * This feature is not enabled if `linter` is not specified.
   *
   * @see {@link https://codemirror.net/docs/ref/#lint.lintGutter}
   */
  gutter: {
    type: Boolean,
    default: false
  },
  /**
   * Gutter Config
   *
   * This is a CodeMirror Facet that allows you to define the configuration for the gutter.
   * It can be used to specify options for the gutter, such as the size of the gutter, the position of the gutter, and to customize the behavior of the gutter.
   * This is useful for providing feedback to the user about the code they are writing.
   *
   * @see {@link https://codemirror.net/docs/ref/#lint.lintGutter^config}
   */
  gutterConfig: {
    type: Object,
    default: undefined
  },
  /**
   * Using tag
   */
  tag: {
    type: String,
    default: 'div'
  },
  /**
   * Scroll to the selection on external updates.
   *
   * When `modelValue` is updated from outside the component, the editor scrolls
   * so that the selection is visible. Set this to false to disable it.
   *
   * @see {@link https://codemirror.net/docs/ref/#state.TransactionSpec.scrollIntoView}
   */
  scrollOnUpdate: {
    type: Boolean,
    default: true
  },
  /**
   * Scroll to the selection on external updates (setting this to false also disables `scrollOnUpdate`)
   *
   * @deprecated Conflicts with the native `Element.scrollIntoView()` method. Use `scrollOnUpdate` instead.
   */
  scrollIntoView: {
    type: Boolean,
    default: true
  },
  /**
   * Preserve the current scroll position on external updates.
   *
   * This keeps the editor's own scroll container from jumping when
   * `modelValue` is updated from outside the component.
   *
   * @see {@link https://codemirror.net/docs/ref/#view.EditorView.scrollSnapshot}
   */
  preserveScrollPosition: {
    type: Boolean,
    default: false
  },
  /**
   * Key map
   * This is a CodeMirror Facet that allows you to define custom key bindings.
   * It can be used to override default key bindings or add new ones.
   *
   * @see {@link https://codemirror.net/docs/ref/#view.keymap}
   */
  keymap: {
    type: Array as PropType<KeyBinding[]>,
    default: () => []
  }
} as const;

/** Resolved prop types for {@link codeMirrorProps}. */
export type CodeMirrorProps = ExtractPropTypes<typeof codeMirrorProps>;
