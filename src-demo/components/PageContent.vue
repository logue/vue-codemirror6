<script lang="ts" setup vapor>
  import { vue } from '@codemirror/lang-vue';
  import { type Ref, ref } from 'vue';
  import { isEmbedded } from '../composables/useEmbed';
  import CodeMirror from 'vue-codemirror6';

  import KeyMapDemo from './demo/KeyMapDemo.vue';
  import KeyMapDemoSrc from './demo/KeyMapDemo.vue?source';
  import LinterAndCrossBindingDemo from './demo/LinterAndCrossBindingDemo.vue';
  import LinterAndCrossBindingDemoSrc from './demo/LinterAndCrossBindingDemo.vue?source';
  import MarkdownDemo from './demo/MarkdownDemo.vue';
  import MarkdownDemoSrc from './demo/MarkdownDemo.vue?source';
  import ReadonlyAndDisabledDemo from './demo/ReadonlyAndDisabledDemo.vue';
  import ReadonlyAndDisabledDemoSrc from './demo/ReadonlyAndDisabledDemo.vue?source';
  import SlotDemo from './demo/SlotDemo.vue';
  import SlotDemoSrc from './demo/SlotDemo.vue?source';
  import ThemeDemo from './demo/ThemeDemo.vue';
  import ThemeDemoSrc from './demo/ThemeDemo.vue?source';

  defineProps<{
    dark: boolean;
  }>();

  /** Tab identifiers, in display order. */
  type TabId = 'markdown' | 'slot' | 'linter' | 'readonly' | 'keymap' | 'theme';

  const tabs: { id: TabId; label: string }[] = [
    { id: 'markdown', label: 'Markdown' },
    { id: 'slot', label: 'Slot' },
    { id: 'linter', label: 'Linter & Binding' },
    { id: 'readonly', label: 'Readonly & Disabled' },
    { id: 'keymap', label: 'Key Map' },
    { id: 'theme', label: 'Theme' }
  ];

  const isTabId = (value: string | null): value is TabId => tabs.some(tab => tab.id === value);

  /** Currently selected tab (`?tab=<id>` selects the initial tab) */
  const initialTab = new URLSearchParams(globalThis.location.search).get('tab');
  const selected: Ref<TabId> = ref(isTabId(initialTab) ? initialTab : 'markdown');

  const onTabSelected = (event: CustomEvent<{ item: HTMLElement & { value: string } }>): void => {
    selected.value = event.detail.item.value as TabId;
  };

  /** SFC sources shown next to each demo */
  const sources: Record<TabId, string> = {
    markdown: MarkdownDemoSrc.trim(),
    slot: SlotDemoSrc.trim(),
    linter: LinterAndCrossBindingDemoSrc.trim(),
    readonly: ReadonlyAndDisabledDemoSrc.trim(),
    keymap: KeyMapDemoSrc.trim(),
    theme: ThemeDemoSrc.trim()
  };
</script>

<template>
  <div class="demo-tabs">
    <cds-tabs :value="selected" @cds-tabs-selected="onTabSelected">
      <cds-tab
        v-for="tab in tabs"
        :id="`tab-${tab.id}`"
        :key="tab.id"
        :value="tab.id"
        :aria-controls="`panel-${tab.id}`"
      >
        {{ tab.label }}
      </cds-tab>
    </cds-tabs>
  </div>

  <!-- Panels are rendered with v-if so that only the active editor is mounted and the iframe height follows the active tab. -->
  <section
    v-if="selected === 'markdown'"
    id="panel-markdown"
    class="demo-panel"
    role="tabpanel"
    aria-labelledby="tab-markdown"
  >
    <cds-grid with-row-gap :full-width="isEmbedded">
      <cds-column sm="4" md="8" lg="16">
        <h2>Markdown Editor</h2>
        <p>
          This is an example of simply pouring text into CodeMirror using
          <code>v-model</code>
          .
          <code>basic</code>
          is an alias for loading
          <cds-link href="https://codemirror.net/6/docs/ref/#basic-setup" target="_blank">
            basic-setup
          </cds-link>
          . Use
          <code>wrap</code>
          when you want to use columns (enable text wrapping).
        </p>
      </cds-column>
      <cds-column sm="4" md="8" lg="16">
        <markdown-demo :dark="dark" />
      </cds-column>
      <cds-column sm="4" md="8" lg="16">
        <cds-inline-notification
          title="Markdown rendering"
          hide-close-button
          kind="info"
          low-contrast
        >
          <span slot="subtitle">
            Markdown is converted to HTML with
            <cds-link href="https://github.com/logue/vue-markdown-wasm" target="_blank">
              vue-markdown-wasm
            </cds-link>
            (
            <cds-link href="https://logue.dev/vue-markdown-wasm" target="_blank"
              >full demo</cds-link
            >
            ).
          </span>
        </cds-inline-notification>
      </cds-column>
      <cds-column sm="4" md="8" lg="16">
        <h3>Source</h3>
        <code-mirror
          :model-value="sources.markdown"
          basic
          readonly
          wrap
          :dark="dark"
          :language="vue()"
        />
      </cds-column>
    </cds-grid>
  </section>

  <section
    v-else-if="selected === 'slot'"
    id="panel-slot"
    class="demo-panel"
    role="tabpanel"
    aria-labelledby="tab-slot"
  >
    <cds-grid with-row-gap :full-width="isEmbedded">
      <cds-column sm="4" md="8" lg="16">
        <h2>Slot Method</h2>
        <p>
          The text is put directly inside the
          <code>&lt;code-mirror&gt;</code>
          tag to make it the initial string. On the Vue side, it is evaluated as a DOM node and only
          the text node is used as the value.
        </p>
        <p>
          It's just for simple syntax highlighting. Do not use it with
          <code>v-model</code>
          .
        </p>
      </cds-column>
      <cds-column sm="4" md="8" lg="8">
        <h3>Demo</h3>
        <slot-demo :dark="dark" />
      </cds-column>
      <cds-column sm="4" md="8" lg="8">
        <h3>Source</h3>
        <code-mirror
          :model-value="sources.slot"
          basic
          readonly
          wrap
          :dark="dark"
          :language="vue()"
        />
      </cds-column>
    </cds-grid>
  </section>

  <section
    v-else-if="selected === 'linter'"
    id="panel-linter"
    class="demo-panel"
    role="tabpanel"
    aria-labelledby="tab-linter"
  >
    <cds-grid with-row-gap :full-width="isEmbedded">
      <cds-column sm="4" md="8" lg="16">
        <h2>Linter and Cross Binding</h2>
        <p>
          A JavaScript editor with a linter powered by
          <cds-link href="https://github.com/UziTech/eslint-linter-browserify" target="_blank">
            eslint-linter-browserify
          </cds-link>
          . With the
          <code>gutter</code>
          prop, 🔴 is displayed on lines with errors.
        </p>
        <p>
          <code>@update</code>
          receives the
          <cds-link href="https://codemirror.net/6/docs/ref/#view.ViewUpdate" target="_blank">
            ViewUpdate
          </cds-link>
          object on every change, and
          <cds-link href="https://codemirror.net/docs/ref/#lint.diagnosticCount" target="_blank">
            diagnosticCount
          </cds-link>
          shows the number of problems found. Editing either the editor or the text area updates the
          other.
        </p>
      </cds-column>
      <cds-column sm="4" md="8" lg="16">
        <linter-and-cross-binding-demo :dark="dark" />
      </cds-column>
      <cds-column sm="4" md="8" lg="16">
        <h3>Source</h3>
        <code-mirror
          :model-value="sources.linter"
          basic
          readonly
          wrap
          :dark="dark"
          :language="vue()"
        />
      </cds-column>
    </cds-grid>
  </section>

  <section
    v-else-if="selected === 'readonly'"
    id="panel-readonly"
    class="demo-panel"
    role="tabpanel"
    aria-labelledby="tab-readonly"
  >
    <cds-grid with-row-gap :full-width="isEmbedded">
      <cds-column sm="4" md="8" lg="16">
        <h2>
          Toggle
          <code>readonly</code>
          and
          <code>disabled</code>
        </h2>
        <p>
          <cds-link
            href="https://codemirror.net/docs/ref/#state.EditorState%5EreadOnly"
            target="_blank"
          >
            <code>readonly</code>
          </cds-link>
          specifies whether the document can be changed. It is similar to
          <code>disabled</code>
          (the inverse of
          <cds-link
            href="https://codemirror.net/docs/ref/#view.EditorView%5Eeditable"
            target="_blank"
          >
            <code>editable</code>
          </cds-link>
          ), except that the editor stays focusable. Add the
          <code>disabled</code>
          prop if you want to use it as a simple syntax highlighter.
        </p>
      </cds-column>
      <cds-column sm="4" md="8" lg="8">
        <h3>Demo</h3>
        <readonly-and-disabled-demo :dark="dark" />
      </cds-column>
      <cds-column sm="4" md="8" lg="8">
        <h3>Source</h3>
        <code-mirror
          :model-value="sources.readonly"
          basic
          readonly
          wrap
          :dark="dark"
          :language="vue()"
        />
      </cds-column>
    </cds-grid>
  </section>

  <section
    v-else-if="selected === 'keymap'"
    id="panel-keymap"
    class="demo-panel"
    role="tabpanel"
    aria-labelledby="tab-keymap"
  >
    <cds-grid with-row-gap :full-width="isEmbedded">
      <cds-column sm="4" md="8" lg="16">
        <h2>Key Map</h2>
        <p>
          Define your own key bindings with the
          <code>keymap</code>
          prop, an array of
          <cds-link href="https://codemirror.net/docs/ref/#view.KeyBinding" target="_blank">
            KeyBinding
          </cds-link>
          objects. The
          <code>run</code>
          function is called when the key matches; if it returns
          <code>true</code>
          , the default behavior is not executed.
        </p>
      </cds-column>
      <cds-column sm="4" md="8" lg="8">
        <h3>Demo</h3>
        <p>
          Press
          <kbd>Shift+Ctrl+Enter</kbd>
          in the editor and check the console log.
        </p>
        <key-map-demo :dark="dark" />
      </cds-column>
      <cds-column sm="4" md="8" lg="8">
        <h3>Source</h3>
        <code-mirror
          :model-value="sources.keymap"
          basic
          readonly
          wrap
          :dark="dark"
          :language="vue()"
        />
      </cds-column>
    </cds-grid>
  </section>

  <section
    v-else-if="selected === 'theme'"
    id="panel-theme"
    class="demo-panel"
    role="tabpanel"
    aria-labelledby="tab-theme"
  >
    <cds-grid with-row-gap :full-width="isEmbedded">
      <cds-column sm="4" md="8" lg="16">
        <h2>Theme</h2>
        <p>
          Ready-made themes are CodeMirror extensions, so pass them through the
          <code>extensions</code>
          prop. This example uses
          <cds-link href="https://github.com/logue/fullerene-codemirror" target="_blank">
            @c60/codemirror-theme
          </cds-link>
          , a theme based on the Carbon Design System, and switches between
          <code>carbonLight</code>
          and
          <code>carbonDark</code>
          to follow the page.
        </p>
      </cds-column>
      <cds-column sm="4" md="8" lg="8">
        <h3>Demo</h3>
        <theme-demo :dark="dark" />
      </cds-column>
      <cds-column sm="4" md="8" lg="8">
        <h3>Source</h3>
        <code-mirror
          :model-value="sources.theme"
          basic
          readonly
          wrap
          :dark="dark"
          :language="vue()"
        />
      </cds-column>
    </cds-grid>
  </section>
</template>
