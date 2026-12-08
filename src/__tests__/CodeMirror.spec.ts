import { describe, expect, it } from 'rstack/test';

import { mount } from '@vue/test-utils';

import CodeMirror from '../index';

describe('CodeMirror Component', () => {
  describe('Basic Rendering', () => {
    it('should render the component', () => {
      const wrapper = mount(CodeMirror, {
        props: {
          modelValue: 'test code'
        }
      });

      expect(wrapper.exists()).toBe(true);
      expect(wrapper.classes()).toContain('vue-codemirror');
    });

    it('should use custom tag when specified', () => {
      const wrapper = mount(CodeMirror, {
        props: {
          modelValue: 'test',
          tag: 'section'
        }
      });

      expect((wrapper.element as HTMLElement).tagName.toLowerCase()).toBe('section');
    });

    it('should apply custom class', () => {
      const wrapper = mount(CodeMirror, {
        props: {
          modelValue: 'test'
        },
        attrs: {
          class: 'custom-class'
        }
      });

      expect(wrapper.classes()).toContain('vue-codemirror');
      expect(wrapper.classes()).toContain('custom-class');
    });
  });

  describe('Slots', () => {
    it('should render slot content', () => {
      const wrapper = mount(CodeMirror, {
        props: {
          modelValue: ''
        },
        slots: {
          default: '<pre>Slot Content</pre>'
        }
      });

      expect(wrapper.html()).toContain('Slot Content');
    });

    it('should hide slot content with aria-hidden', () => {
      const wrapper = mount(CodeMirror, {
        props: {
          modelValue: ''
        },
        slots: {
          default: '<pre>Hidden Content</pre>'
        }
      });

      const aside = wrapper.find('aside');
      expect(aside.exists()).toBe(true);
      expect(aside.attributes('aria-hidden')).toBe('true');
    });
  });
});
