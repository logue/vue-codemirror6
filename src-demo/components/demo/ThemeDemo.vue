<script lang="ts" setup vapor>
  import type { Extension } from '@codemirror/state';

  import { carbonDark, carbonLight } from '@c60/codemirror-theme';
  import { javascript } from '@codemirror/lang-javascript';
  import { computed, type Ref, ref } from 'vue';

  import CodeMirror from 'vue-codemirror6';

  // Sync dark mode
  const props = defineProps<{
    dark?: boolean;
  }>();

  /** Demo code */
  const value: Ref<string> = ref(`// Toggle the theme and compare the colors.
import { createApp } from 'vue';

/** Say hello */
class Greeter {
  constructor(name = 'CodeMirror') {
    this.name = name;
  }

  greet(times = 3) {
    for (let i = 0; i < times; i++) {
      console.log(\`Hello, \${this.name}!\`, /^[a-z]+$/i.test(this.name));
    }
    return true;
  }
}

new Greeter().greet();`);

  const language = javascript();

  /** Use the Carbon theme instead of CodeMirror's default one */
  const useCarbon: Ref<boolean> = ref(true);

  /** A theme is a CodeMirror extension. Replacing the array reconfigures the editor. */
  const extensions = computed<Extension[]>(() => {
    if (!useCarbon.value) return [];
    return [props.dark ? carbonDark : carbonLight];
  });
</script>

<template>
  <cds-stack gap="5">
    <cds-toggle
      label-a="@c60/codemirror-theme"
      label-b="Default"
      label-text="Theme"
      :toggled="useCarbon"
      @cds-toggle-changed="useCarbon = $event.detail.checked"
    />
    <code-mirror
      v-model="value"
      basic
      wrap
      :dark="dark"
      :extensions="extensions"
      :language="language"
    />
  </cds-stack>
</template>
