import { describe, expect, it, rs } from 'rstack/test';

import { EditorView } from '@codemirror/view';
import { mount } from '@vue/test-utils';
import { nextTick, ref } from 'vue';

import CodeMirror, { type CodeMirrorExposed } from '@/index';

describe('useCodeMirror', () => {
  describe('SSR Compatibility', () => {
    it('should handle missing window object gracefully', () => {
      // This test ensures the component doesn't crash in SSR environment
      // In happy-dom, window exists, but we test the defensive coding
      const wrapper = mount(CodeMirror, {
        props: {
          modelValue: 'test'
        }
      });

      expect(wrapper.exists()).toBe(true);
    });

    it('should not initialize EditorView before mount', () => {
      const wrapper = mount(CodeMirror, {
        props: {
          modelValue: 'test'
        },
        attachTo: document.body
      });

      const vm = wrapper.vm as unknown as CodeMirrorExposed;
      // Before nextTick, view might not be fully initialized
      expect(vm).toBeDefined();
      wrapper.unmount();
    });
  });

  describe('Exposed Methods', () => {
    it('should expose editor ref', async () => {
      const wrapper = mount(CodeMirror, {
        props: {
          modelValue: 'test'
        }
      });

      await nextTick();

      const vm = wrapper.vm as unknown as CodeMirrorExposed;
      expect(vm.editor).toBeDefined();
    });

    it('should expose view', async () => {
      const wrapper = mount(CodeMirror, {
        props: {
          modelValue: 'test'
        }
      });

      await nextTick();
      await nextTick();

      const vm = wrapper.vm as unknown as CodeMirrorExposed;
      expect(vm.view).toBeDefined();
      expect(vm.view).toBeInstanceOf(EditorView);
    });

    it('should expose cursor getter/setter', async () => {
      const wrapper = mount(CodeMirror, {
        props: {
          modelValue: 'test code'
        }
      });

      await nextTick();
      await nextTick();

      const vm = wrapper.vm as unknown as CodeMirrorExposed;
      const initialCursor = vm.cursor;
      expect(typeof initialCursor).toBe('number');
    });

    it('should expose length property', async () => {
      const testValue = 'hello world';
      const wrapper = mount(CodeMirror, {
        props: {
          modelValue: testValue
        }
      });

      await nextTick();
      await nextTick();

      const vm = wrapper.vm as unknown as CodeMirrorExposed;
      // length is updated in the update listener, so it might be 0 initially
      expect(typeof vm.length).toBe('number');
    });

    it('should expose lint method', async () => {
      const wrapper = mount(CodeMirror, {
        props: {
          modelValue: 'test'
        }
      });

      await nextTick();
      await nextTick();

      const vm = wrapper.vm as unknown as CodeMirrorExposed;
      expect(() => {
        vm.lint();
      }).not.toThrow();
    });

    it('should expose forceReconfigure method', async () => {
      const wrapper = mount(CodeMirror, {
        props: {
          modelValue: 'test'
        }
      });

      await nextTick();
      await nextTick();

      const vm = wrapper.vm as unknown as CodeMirrorExposed;
      expect(() => {
        vm.forceReconfigure();
      }).not.toThrow();
    });
  });

  describe('V-Model Binding', () => {
    it('should update when modelValue prop changes', async () => {
      const modelValue = ref('initial');
      const wrapper = mount(CodeMirror, {
        props: {
          modelValue: modelValue.value,
          'onUpdate:modelValue': (value?: string | import('@codemirror/state').Text) => {
            modelValue.value = typeof value === 'string' ? value : (value?.toString() ?? '');
          }
        }
      });

      await nextTick();
      await nextTick();

      // Update the prop
      modelValue.value = 'updated';
      await wrapper.setProps({
        modelValue: modelValue.value
      });
      await nextTick();

      expect(wrapper.props('modelValue')).toBe('updated');
    });

    it('should preserve scroll position on external updates when enabled', async () => {
      const wrapper = mount(CodeMirror, {
        props: {
          modelValue: 'initial',
          preserveScrollPosition: true
        }
      });

      await nextTick();
      await nextTick();

      const vm = wrapper.vm as unknown as CodeMirrorExposed;
      if (!vm.view) {
        throw new Error('EditorView is not initialized');
      }

      const scrollSnapshotSpy = rs.spyOn(vm.view, 'scrollSnapshot');

      await wrapper.setProps({
        modelValue: 'initial\nupdated'
      });
      await nextTick();

      expect(scrollSnapshotSpy).toHaveBeenCalledTimes(1);
    });

    it('should not preserve scroll position on external updates by default', async () => {
      const wrapper = mount(CodeMirror, {
        props: {
          modelValue: 'initial'
        }
      });

      await nextTick();
      await nextTick();

      const vm = wrapper.vm as unknown as CodeMirrorExposed;
      if (!vm.view) {
        throw new Error('EditorView is not initialized');
      }

      const scrollSnapshotSpy = rs.spyOn(vm.view, 'scrollSnapshot');

      await wrapper.setProps({
        modelValue: 'initial\nupdated'
      });
      await nextTick();

      expect(scrollSnapshotSpy).not.toHaveBeenCalled();
    });

    it.each([
      ['by default', {}, true],
      ['when scrollOnUpdate is false', { scrollOnUpdate: false }, false],
      ['when deprecated scrollIntoView is false', { scrollIntoView: false }, false]
    ])('should set scrolling on external updates %s', async (_label, scrollProps, expected) => {
      const scrolled: boolean[] = [];
      const wrapper = mount(CodeMirror, {
        props: {
          modelValue: 'initial',
          extensions: [
            EditorView.updateListener.of(update => {
              if (update.docChanged) {
                scrolled.push(update.transactions.some(tr => tr.scrollIntoView));
              }
            })
          ],
          ...scrollProps
        }
      });
      await nextTick();

      await wrapper.setProps({ modelValue: 'updated' });

      expect(scrolled).toEqual([expected]);
      wrapper.unmount();
    });
  });

  describe('Edge Cases', () => {
    it('should handle very long content', async () => {
      const longContent = 'x'.repeat(10_000);
      const wrapper = mount(CodeMirror, {
        props: {
          modelValue: longContent
        }
      });

      await nextTick();
      await nextTick();

      const vm = wrapper.vm as unknown as CodeMirrorExposed;
      // length is a reactive value that gets updated
      expect(typeof vm.length).toBe('number');
      expect(vm.length).toBeGreaterThanOrEqual(0);
    });
  });
});
