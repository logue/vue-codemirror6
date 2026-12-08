import { describe, expect, it, rs } from 'rstack/test';

import { mount } from '@vue/test-utils';
import { nextTick } from 'vue';

import CodeMirror, { type CodeMirrorExposed } from '@/index';

describe('codeMirrorEmits', () => {
  it('should emit ready event after mount', async () => {
    const wrapper = mount(CodeMirror, {
      props: {
        modelValue: 'test'
      }
    });

    await nextTick();
    await nextTick(); // Wait for onMounted

    const readyEvents = wrapper.emitted('ready');
    expect(readyEvents).toBeTruthy();
    expect(readyEvents?.length).toBeGreaterThan(0);
    const firstEvent = readyEvents?.[0]?.[0];
    expect(firstEvent).toHaveProperty('view');
    expect(firstEvent).toHaveProperty('state');
    expect(firstEvent).toHaveProperty('container');
  });

  it('should emit update:modelValue on text change', async () => {
    const wrapper = mount(CodeMirror, {
      props: {
        modelValue: 'initial'
      }
    });

    await nextTick();
    await nextTick();

    // Simulate text change through exposed view
    const vm = wrapper.vm as unknown as CodeMirrorExposed;
    expect(vm.view).toBeDefined();
    vm.view?.dispatch({
      changes: {
        from: 0,
        to: vm.view.state.doc.length,
        insert: 'updated'
      }
    });

    await nextTick();

    const updateEvents = wrapper.emitted('update:modelValue');
    expect(updateEvents).toBeTruthy();
  });

  it('should emit destroy event on unmount', async () => {
    // @vue/test-utils >= 2.6 clears `wrapper.emitted()` history on unmount,
    // so observe the event through a listener prop instead.
    const onDestroy = rs.fn();
    const wrapper = mount(CodeMirror, {
      props: {
        modelValue: 'test',
        onDestroy
      }
    });

    await nextTick();
    await nextTick();

    wrapper.unmount();

    expect(onDestroy).toHaveBeenCalledTimes(1);
  });

  it('should emit update:modelValue when content changes', async () => {
    const wrapper = mount(CodeMirror, {
      props: {
        modelValue: 'initial'
      }
    });

    await nextTick();
    await nextTick();

    const vm = wrapper.vm as unknown as CodeMirrorExposed;
    expect(vm.view).toBeDefined();
    vm.view?.dispatch({
      changes: {
        from: 0,
        to: vm.view.state.doc.length,
        insert: 'changed'
      }
    });

    await nextTick();

    const updateEvents = wrapper.emitted('update:modelValue');
    expect(updateEvents).toBeTruthy();
    expect(updateEvents?.at(-1)?.[0]).toBe('changed');
  });
});
