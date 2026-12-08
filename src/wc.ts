import '@/helpers/vue-flags';
import { defineCustomElement, h, nextTick, type ShallowRef, useHost, type VueElement } from 'vue';

import type { Text } from '@codemirror/state';
import type { EditorView } from '@codemirror/view';

import { useCodeMirror } from '@/composables/useCodeMirror';
import { codeMirrorEmits } from '@/types/CodeMirrorEmits';
import { type CodeMirrorProps, codeMirrorProps } from '@/types/CodeMirrorProps';

export { Meta } from '@/types/Meta';

/**
 * Current editor view of each element.
 *
 * Vue keeps the exposed getters of the first mount when an element is re-attached, so `element.view`
 * may point to a destroyed view. This always refers to the latest one.
 */
const views: WeakMap<HTMLElement, Readonly<ShallowRef<EditorView | undefined>>> = new WeakMap();

// Wrap the same component definition for use as a Web Component.
// @see {@link https://vuejs.org/guide/extras/web-components.html#defineCustomElement}
const BaseElement = defineCustomElement({
  /** Component Name */
  name: 'CodeMirror',
  /** Props Definition */
  props: codeMirrorProps,
  /** Emits */
  emits: codeMirrorEmits,
  /**
   * Setup
   *
   * @param props  - Props
   * @param context - Context
   */
  setup(props, context) {
    const exposed = useCodeMirror(props, context.emit);
    const host = useHost();
    if (host) {
      views.set(host, exposed.view);
    }

    /** Export properties and functions */
    context.expose(exposed);
    return exposed;
  },
  render() {
    // <template>
    //   <div ref="editor" class="vue-codemirror">
    //     <aside v-show="!context.slots.default" aria-hidden><slot /></aside>
    //   </div>
    // </template>
    return h(
      this.$props.tag,
      {
        ref: 'editor',
        class: 'vue-codemirror'
      },
      this.$slots.default
        ? // Hide original content
          h(
            'aside',
            {
              style: 'display: none;',
              'aria-hidden': 'true'
            },
            this.$slots.default()
          )
        : undefined
    );
  }
});

/** Props as DOM properties. Vue types them as read-only, but they are writable on a custom element. */
type WritableProps = { -readonly [K in keyof CodeMirrorProps]: CodeMirrorProps[K] };

/** {@link BaseElement} with writable props. Only the type differs. */
const WritableBaseElement = BaseElement as unknown as new (
  initialProps?: Partial<CodeMirrorProps>
) => VueElement & WritableProps;

/** CodeMirror custom element. */
class CodeMirrorElement extends WritableBaseElement {
  /**
   * Current document text, like `value` of `<textarea>`.
   *
   * Unlike `modelValue`, this also reflects edits made by the user.
   */
  get value(): string {
    const view = views.get(this)?.value;
    // `modelValue` is undefined until it is set on the element.
    const modelValue = this.modelValue as string | Text | undefined;
    return view ? view.state.sliceDoc() : (modelValue?.toString() ?? '');
  }

  set value(value: string | null | undefined) {
    const text = value ?? '';
    // Used as the initial document when the editor is not mounted yet.
    this.modelValue = text;

    // `modelValue` does not follow user edits, so assigning the same value again is ignored by Vue.
    const view = views.get(this)?.value;
    if (view && !view.state.toText(text).eq(view.state.doc)) {
      view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: text } });
    }
  }

  override connectedCallback(): void {
    // A `value` assigned before the element was defined shadows the accessor; re-apply it.
    if (Object.hasOwn(this, 'value')) {
      const { value } = this;
      Reflect.deleteProperty(this, 'value');
      this.value = value;
    }
    super.connectedCallback();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    // Runs after Vue has unmounted the editor, which it also defers with `nextTick`.
    void nextTick(() => {
      const view = views.get(this)?.value;
      if (this.isConnected || !view) {
        return;
      }
      // Keep the text so that it stays readable and is restored when re-attached.
      views.delete(this);
      this.value = view.state.sliceDoc();
    });
  }
}

/**
 * Register the element as a custom element under the given tag name.
 *
 * Does nothing if the tag name is already defined. A constructor can only be defined once per
 * custom element registry, so register a single tag name per page and do not combine this with
 * `vue-codemirror6/wc-auto` (which registers `<code-mirror>`).
 *
 * @param tagName - Custom element tag name (must contain a hyphen)
 */
export function register(tagName: string): void {
  if (customElements.get(tagName)) {
    return;
  }
  customElements.define(tagName, CodeMirrorElement);
}

export { CodeMirrorElement as default };
