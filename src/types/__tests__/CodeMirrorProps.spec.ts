import { describe, expect, it } from 'rstack/test';

import { javascript } from '@codemirror/lang-javascript';
import { json } from '@codemirror/lang-json';
import { language } from '@codemirror/language';
import { mount } from '@vue/test-utils';
import { nextTick } from 'vue';

import type { EditorView } from '@codemirror/view';

import CodeMirror from '@/index';

describe('codeMirrorProps', () => {
  it('should accept modelValue prop', () => {
    const testValue = 'const x = 42;';
    const wrapper = mount(CodeMirror, {
      props: {
        modelValue: testValue
      }
    });

    expect(wrapper.props('modelValue')).toBe(testValue);
  });

  it('should accept basic setup prop', () => {
    const wrapper = mount(CodeMirror, {
      props: {
        modelValue: 'test',
        basic: true
      }
    });

    expect(wrapper.props('basic')).toBe(true);
  });

  it('should accept minimal setup prop', () => {
    const wrapper = mount(CodeMirror, {
      props: {
        modelValue: 'test',
        minimal: true
      }
    });

    expect(wrapper.props('minimal')).toBe(true);
  });

  it('should accept dark mode prop', () => {
    const wrapper = mount(CodeMirror, {
      props: {
        modelValue: 'test',
        dark: true
      }
    });

    expect(wrapper.props('dark')).toBe(true);
  });

  it('should accept readonly prop', () => {
    const wrapper = mount(CodeMirror, {
      props: {
        modelValue: 'test',
        readonly: true
      }
    });

    expect(wrapper.props('readonly')).toBe(true);
  });

  it('should accept disabled prop', () => {
    const wrapper = mount(CodeMirror, {
      props: {
        modelValue: 'test',
        disabled: true
      }
    });

    expect(wrapper.props('disabled')).toBe(true);
  });

  it('should accept wrap prop', () => {
    const wrapper = mount(CodeMirror, {
      props: {
        modelValue: 'test',
        wrap: true
      }
    });

    expect(wrapper.props('wrap')).toBe(true);
  });

  it('should accept tab prop', () => {
    const wrapper = mount(CodeMirror, {
      props: {
        modelValue: 'test',
        tab: true
      }
    });

    expect(wrapper.props('tab')).toBe(true);
  });

  it('should accept placeholder prop', () => {
    const placeholderText = 'Enter code here...';
    const wrapper = mount(CodeMirror, {
      props: {
        modelValue: '',
        placeholder: placeholderText
      }
    });

    expect(wrapper.props('placeholder')).toBe(placeholderText);
  });

  it.each([
    ['language', () => ({ language: javascript() }), 'javascript'],
    ['deprecated lang', () => ({ lang: javascript() }), 'javascript'],
    ['language over lang', () => ({ language: json(), lang: javascript() }), 'json']
  ])('should apply %s prop to the editor', async (_label, languageProps, expected) => {
    const wrapper = mount(CodeMirror, {
      props: { modelValue: '1', ...languageProps() }
    });
    await nextTick();

    const { view } = wrapper.vm as unknown as { view: EditorView };
    expect(view.state.facet(language)?.name).toBe(expected);
    wrapper.unmount();
  });

  it('should accept deprecated lang prop', () => {
    const lang = javascript();
    const wrapper = mount(CodeMirror, {
      props: {
        modelValue: 'const x = 1;',
        lang
      }
    });

    // Just verify the prop is set, don't compare object identity
    expect(wrapper.props('lang')).toBeDefined();
    expect(wrapper.props('lang')).toHaveProperty('language');
  }, 10_000);

  it('should accept preserveScrollPosition prop', () => {
    const wrapper = mount(CodeMirror, {
      props: {
        modelValue: 'test',
        preserveScrollPosition: true
      }
    });

    expect(wrapper.props('preserveScrollPosition')).toBe(true);
  });

  it('should handle empty modelValue', () => {
    const wrapper = mount(CodeMirror, {
      props: {
        modelValue: ''
      }
    });

    expect(wrapper.props('modelValue')).toBe('');
  });

  it('should handle special characters', () => {
    const specialContent = '日本語\n한글\n中文\n😀🎉';
    const wrapper = mount(CodeMirror, {
      props: {
        modelValue: specialContent
      }
    });

    expect(wrapper.props('modelValue')).toBe(specialContent);
  });

  it('should handle line separators', () => {
    const wrapper = mount(CodeMirror, {
      props: {
        modelValue: 'line1\nline2',
        lineSeparator: '\n'
      }
    });

    expect(wrapper.props('lineSeparator')).toBe('\n');
  });
});
