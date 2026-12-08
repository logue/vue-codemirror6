import { describe, expect, it } from 'rstack/test';

import { EditorSelection, EditorState } from '@codemirror/state';
import { EditorView } from '@codemirror/view';
import { mount } from '@vue/test-utils';
import { nextTick, shallowRef } from 'vue';

import { useCodeMirror5Compat } from '@/composables/useCodeMirror5Compat';
import CodeMirror, { type CodeMirrorExposed } from '@/index';

describe('useCodeMirror5Compat', () => {
  it('should safely handle view operations when view is undefined', () => {
    const wrapper = mount(CodeMirror, {
      props: {
        modelValue: 'test'
      }
    });

    const vm = wrapper.vm as unknown as CodeMirrorExposed;

    // These should not throw even if view is undefined
    expect(() => vm.getRange()).not.toThrow();
    expect(() => vm.getLine(0)).not.toThrow();
    expect(() => vm.lineCount()).not.toThrow();
    expect(() => vm.getCursor()).not.toThrow();
    expect(() => vm.listSelections()).not.toThrow();
    expect(() => vm.getSelection()).not.toThrow();
    expect(() => vm.getSelections()).not.toThrow();
    expect(() => vm.somethingSelected()).not.toThrow();

    wrapper.unmount();
  });

  it('should expose getRange method', async () => {
    const wrapper = mount(CodeMirror, {
      props: {
        modelValue: 'hello world'
      }
    });

    await nextTick();
    await nextTick();

    const vm = wrapper.vm as unknown as CodeMirrorExposed;
    expect(vm.view).toBeDefined();
    const range = vm.getRange(0, 5);
    expect(range).toBe('hello');
  });

  it('should expose lineCount method', async () => {
    const wrapper = mount(CodeMirror, {
      props: {
        modelValue: 'line1\nline2\nline3'
      }
    });

    await nextTick();
    await nextTick();

    const vm = wrapper.vm as unknown as CodeMirrorExposed;
    expect(vm.view).toBeDefined();
    const count = vm.lineCount();
    expect(count).toBeGreaterThan(0);
  });

  it('should expose getLine method', async () => {
    const wrapper = mount(CodeMirror, {
      props: {
        modelValue: 'first line\nsecond line'
      }
    });

    await nextTick();
    await nextTick();

    const vm = wrapper.vm as unknown as CodeMirrorExposed;
    expect(vm.view).toBeDefined();
    const line = vm.getLine(0);
    expect(line).toBe('first line');
  });

  describe('with an editor view', () => {
    /** Create the functions bound to a standalone view. */
    const setup = (text: string) => {
      const view = new EditorView({
        state: EditorState.create({
          doc: text,
          extensions: EditorState.allowMultipleSelections.of(true)
        })
      });
      return { view, api: useCodeMirror5Compat(shallowRef(view)) };
    };

    it('should replace a range and the selection', () => {
      const { view, api } = setup('hello world');
      api.replaceRange('bye', 0, 5);
      expect(view.state.doc.toString()).toBe('bye world');

      api.setSelection(4, 9);
      api.replaceSelection('all');
      expect(view.state.doc.toString()).toBe('bye all');
      view.destroy();
    });

    it('should set the cursor and a single selection', () => {
      const { view, api } = setup('hello world');
      api.setCursor(3);
      expect(api.getCursor()).toBe(3);
      expect(api.somethingSelected()).toBe(false);

      api.setSelection(0, 5);
      expect(api.getSelection()).toBe('hello');
      expect(api.somethingSelected()).toBe(true);
      view.destroy();
    });

    it('should handle multiple selections', () => {
      const { view, api } = setup('hello world');
      api.setSelections([EditorSelection.range(0, 5), EditorSelection.range(6, 11)], 1);
      expect(api.listSelections()).toHaveLength(2);
      expect(api.getSelections()).toEqual(['hello', 'world']);
      expect(api.getSelection()).toBe('world');
      view.destroy();
    });

    it('should extend the latest selection', () => {
      const { view, api } = setup('hello world');
      api.setCursor(2);
      api.extendSelectionsBy(range => range.head + 1);
      expect(api.getSelection()).toBe('l');

      api.setCursor(6);
      api.extendSelectionsBy(range => range.head + 5);
      expect(api.getSelection()).toBe('world');
      view.destroy();
    });
  });

  it('should return empty results and ignore changes without a view', () => {
    const api = useCodeMirror5Compat(shallowRef(undefined));
    expect(api.getRange()).toBeUndefined();
    expect(api.getLine(0)).toBeUndefined();
    expect(api.lineCount()).toBe(0);
    expect(api.getCursor()).toBe(0);
    expect(api.listSelections()).toEqual([]);
    expect(api.getSelection()).toBe('');
    expect(api.getSelections()).toEqual([]);
    expect(api.somethingSelected()).toBe(false);
    expect(() => {
      api.replaceRange('a', 0, 0);
      api.replaceSelection('a');
      api.setCursor(0);
      api.setSelection(0);
      api.setSelections([EditorSelection.cursor(0)]);
      api.extendSelectionsBy(range => range.head);
    }).not.toThrow();
  });
});
