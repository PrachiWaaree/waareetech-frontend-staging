import next from 'eslint-config-next/core-web-vitals'

export default [
  ...next,
  {
    rules: {
      '@next/next/no-img-element': 'off',
      'jsx-a11y/role-supports-aria-props': 'off',
      'react-hooks/set-state-in-effect': 'off',
      'react-hooks/exhaustive-deps': 'off',
      'react-hooks/rules-of-hooks': 'off',
      'react-hooks/refs': 'off',
      'react-hooks/static-components': 'off',
      'jsx-a11y/alt-text': 'off',
      'react-hooks/incompatible-library': 'off',
      '@next/next/no-html-link-for-pages': 'off',
      'react/jsx-key': 'off',
    },
  },
]
