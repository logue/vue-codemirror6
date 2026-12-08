import { beforeAll, describe, expect, it } from 'rstack/test';

import { EditorView } from '@codemirror/view';

import type { CodeMirrorExposed } from '@/index';

import CodeMirror, { register } from '@/wc';

/**
 * Tests for the Web Component build produced by `defineCustomElement`.
 *
 * Unlike the Vue-component tests in `CodeMirror.spec.ts`, these tests
 * exercise `<code-mirror>` as a plain custom element: properties/attributes
 * are set directly on the DOM node, and the composable's return value
 * (`useCodeMirror`) is read back through Vue's automatic exposed-property
 * forwarding onto the element instance.
 *
 * @see {@link https://vuejs.org/guide/extras/web-components.html}
 */

/** Tag name used only by this spec, to avoid clashing with other suites/registries. */
const TAG = 'code-mirror-test-element';

/**
 * `<code-mirror>` element instance. Vue types the reflected props as read-only,
 * but on a custom element they are writable DOM properties.
 */
type CodeMirrorElement = {
  -readonly [K in keyof InstanceType<typeof CodeMirror>]: InstanceType<typeof CodeMirror>[K];
};

/** Create an (unconnected) instance of the custom element under test. */
const createElement = (): CodeMirrorElement => document.createElement(TAG) as CodeMirrorElement;

describe('CodeMirror Web Component', () => {
  beforeAll(() => {
    register(TAG);
  });

  it('should register the element under the given tag name', () => {
    expect(customElements.get(TAG)).toBe(CodeMirror);
    expect(createElement()).toBeInstanceOf(CodeMirror);
  });

  it('should not register <code-mirror> automatically', () => {
    expect(customElements.get('code-mirror')).toBeUndefined();
  });

  it('should ignore repeated registration of the same tag name', () => {
    expect(() => {
      register(TAG);
    }).not.toThrow();
  });

  describe('Rendering', () => {
    it('should attach an open shadow root containing the editor root', async () => {
      const element = createElement();
      document.body.append(element);
      await Promise.resolve();

      expect(element.shadowRoot).toBeTruthy();
      expect(element.shadowRoot?.querySelector('.vue-codemirror')).toBeTruthy();
    });

    it('should render the custom tag when the tag property is set before connecting', async () => {
      const element = createElement();
      element.tag = 'section';
      document.body.append(element);
      await Promise.resolve();

      expect(element.shadowRoot?.querySelector('section.vue-codemirror')).toBeTruthy();
    });

    it('should mount a CodeMirror EditorView inside the shadow root', async () => {
      const element = createElement();
      document.body.append(element);
      await Promise.resolve();

      expect(element.shadowRoot?.querySelector('.cm-editor')).toBeTruthy();
    });
  });

  describe('Property binding', () => {
    it('should use the modelValue property set before connecting as the initial document', async () => {
      const element = createElement();
      element.modelValue = 'const x = 1;';
      document.body.append(element);
      await Promise.resolve();

      const exposed = element as unknown as CodeMirrorExposed;
      expect(exposed.view?.state.doc.toString()).toBe('const x = 1;');
    });

    it('should reflect primitive props set as HTML attributes', async () => {
      const element = createElement();
      element.setAttribute('readonly', '');
      element.setAttribute('dark', '');
      document.body.append(element);
      await Promise.resolve();

      const exposed = element as unknown as CodeMirrorExposed;
      expect(exposed.view?.state.readOnly).toBe(true);
    });

    it('should accept non-primitive props (extensions) only as a JS property', async () => {
      const element = createElement();
      element.extensions = [
        EditorView.contentAttributes.of({
          'data-testid': 'from-extension'
        })
      ];
      document.body.append(element);
      await Promise.resolve();

      const exposed = element as unknown as CodeMirrorExposed;
      expect(exposed.view?.contentDOM.getAttribute('data-testid')).toBe('from-extension');
    });
  });

  describe('value property', () => {
    it('should be readable and writable before connecting', async () => {
      const element = createElement();
      expect(element.value).toBe('');
      element.value = 'initial';
      expect(element.value).toBe('initial');

      document.body.append(element);
      await Promise.resolve();
      expect((element as unknown as CodeMirrorExposed).view?.state.doc.toString()).toBe('initial');
    });

    it('should return edited text and allow resetting to the same value', async () => {
      const element = createElement();
      element.value = 'initial';
      document.body.append(element);
      await Promise.resolve();

      (element as unknown as CodeMirrorExposed).replaceRange('edited', 0, 7);
      expect(element.value).toBe('edited');

      element.value = 'initial';
      expect(element.value).toBe('initial');
      element.value = '';
      expect(element.value).toBe('');
    });

    it('should emit a single update per assignment, including CRLF text', async () => {
      const element = createElement();
      document.body.append(element);
      await Promise.resolve();

      let count = 0;
      element.addEventListener('update:model-value', () => {
        count++;
      });
      element.value = 'a\r\nb';
      await Promise.resolve();
      expect(element.value).toBe('a\nb');
      expect(count).toBe(1);
    });

    it('should round-trip text with a custom line separator', async () => {
      const element = createElement();
      element.lineSeparator = '\r\n';
      element.value = 'a\r\nb';
      document.body.append(element);
      await Promise.resolve();
      expect(element.value).toBe('a\r\nb');
    });

    it('should keep working after the element is detached and re-attached', async () => {
      const element = createElement();
      element.value = 'first';
      document.body.append(element);
      await Promise.resolve();
      (element as unknown as CodeMirrorExposed).replaceRange('edited', 0, 5);
      element.remove();
      await new Promise(resolve => setTimeout(resolve, 0));
      expect(element.value).toBe('edited');

      element.value = 'detached';
      expect(element.value).toBe('detached');
      document.body.append(element);
      await Promise.resolve();
      expect(element.value).toBe('detached');
      element.value = 'second';
      expect(element.shadowRoot?.querySelector('.cm-content')?.textContent).toBe('second');
    });

    it('should apply a value assigned before the element is upgraded', async () => {
      // Simulate the own property left by an assignment before `customElements.define()`.
      const upgraded = createElement();
      Object.defineProperty(upgraded, 'value', {
        value: 'early',
        configurable: true,
        writable: true,
        enumerable: true
      });
      document.body.append(upgraded);
      await Promise.resolve();
      expect(Object.hasOwn(upgraded, 'value')).toBe(false);
      expect(upgraded.value).toBe('early');
    });
  });

  describe('Exposed instance API', () => {
    it('should forward the composable return value onto the element instance', async () => {
      const element = createElement();
      document.body.append(element);
      await Promise.resolve();

      const exposed = element as unknown as CodeMirrorExposed;
      expect(exposed.view).toBeInstanceOf(EditorView);
      expect(typeof exposed.getRange).toBe('function');
      expect(typeof exposed.lint).toBe('function');
    });

    it('should read and update the document through exposed methods', async () => {
      const element = createElement();
      element.modelValue = 'hello world';
      document.body.append(element);
      await Promise.resolve();

      const exposed = element as unknown as CodeMirrorExposed;
      expect(exposed.getRange(0, 5)).toBe('hello');

      exposed.replaceRange('bye', 0, 5);
      expect(exposed.view?.state.doc.toString()).toBe('bye world');
    });
  });

  describe('Events', () => {
    it('should dispatch a native "ready" CustomEvent after mount', async () => {
      const element = createElement();
      const ready: Promise<CustomEvent<unknown[]>> = new Promise(resolve => {
        element.addEventListener(
          'ready',
          event => {
            resolve(event as CustomEvent<unknown[]>);
          },
          {
            once: true
          }
        );
      });
      document.body.append(element);

      const event = await ready;
      expect(event.detail[0]).toHaveProperty('view');
      expect(event.detail[0]).toHaveProperty('state');
      expect(event.detail[0]).toHaveProperty('container');
    });

    it('should dispatch a native "update:model-value" CustomEvent on text change', async () => {
      const element = createElement();
      element.modelValue = 'initial';
      document.body.append(element);
      await Promise.resolve();

      const updated: Promise<CustomEvent<unknown[]>> = new Promise(resolve => {
        element.addEventListener(
          'update:model-value',
          event => {
            resolve(event as CustomEvent<unknown[]>);
          },
          {
            once: true
          }
        );
      });

      const exposed = element as unknown as CodeMirrorExposed;
      exposed.view?.dispatch({
        changes: {
          from: 0,
          to: exposed.view.state.doc.length,
          insert: 'changed'
        }
      });

      const event = await updated;
      expect(event.detail[0]).toBe('changed');
    });

    it('should dispatch a native "destroy" CustomEvent when removed from the DOM', async () => {
      const element = createElement();
      document.body.append(element);
      await Promise.resolve();

      const destroyed: Promise<void> = new Promise(resolve => {
        element.addEventListener(
          'destroy',
          () => {
            resolve();
          },
          {
            once: true
          }
        );
      });

      element.remove();

      await expect(destroyed).resolves.toBeUndefined();
    });
  });
});
