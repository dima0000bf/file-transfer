- prefer ?.() where possible
- for useImperativeHandle dont use forwardRef, just prop field 'handlerRef'
- do not write CSS selectors like `.parent element`, use nested syntax
- try keep following order in react components
  - simple get from hooks aka `const theme = useTheme()`
  - definitions aka useState, useRef, etc
  - simple calculations with and without useMemo
  - effects
  - functions
  - its ok to change the order, if dependency requires it
- use VoidFunction instead of () => void

# Structure

- fe/util - for util functions and hooks
