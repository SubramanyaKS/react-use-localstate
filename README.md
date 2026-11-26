# react-use-localstate

[![npm version](https://img.shields.io/npm/v/react-use-localstate.svg)](https://www.npmjs.com/package/react-use-localstate)
[![npm downloads](https://img.shields.io/npm/dm/react-use-localstate.svg)](https://www.npmjs.com/package/react-use-localstate)
[![CI](https://github.com/SubramanyaKS/react-use-localstate/actions/workflows/ci.yml/badge.svg)](https://github.com/SubramanyaKS/react-use-localstate/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![TypeScript](https://img.shields.io/badge/TypeScript-Ready-blue.svg)](https://www.typescriptlang.org/)


A lightweight, type-safe custom React hook that seamlessly synchronizes React state with `localStorage`. It behaves like React's native `useState`, while persisting data across page refreshes and keeping components and browser tabs in sync.

## Features

* ⚡ **Zero Dependencies:** Ultra-lightweight and fast.
* 🔄 **Native-Like API:** Drop-in replacement for `useState` with a built-in `clearValue` helper.
* 🔁 **Same-Tab & Cross-Tab Sync:** Automatically stays in sync across components in the same tab and across open browser tabs.
* 🎯 **Stable Callbacks:** `setValue` and `clearValue` are memoized with `useCallback` to avoid unnecessary re-renders.
* 🔒 **Type Safe:** Written in TypeScript with full generics support (React 18 & 19).
* 🧼 **SSR Friendly:** Safe for use in Next.js or Remix environments (won't crash on server-side rendering).
* 🗃️ **Functional Updates:** Supports functional state updates like `setValue(prev => !prev)`.

## 📦 Installation

```bash
npm install react-use-localstate
# or
yarn add react-use-localstate
# or
pnpm add react-use-localstate
```

## 🚀 Quick Start

```jsx
import { useLocalState } from 'react-use-localstate';

export default function Counter() {
  const [count, setCount, clearCount] = useLocalState('count', 0);

  return (
    <div>
      <p>Count: {count}</p>
      <button onClick={() => setCount(count + 1)}>Increment</button>
      <button onClick={() => setCount(0)}>Reset</button>
      <button onClick={clearCount}>Clear from Storage</button>
    </div>
  );
}
```

The `count` state will persist across page refreshes!

## 📖 Usage

### Basic String State

```jsx
const [name, setName] = useLocalState('userName', 'Guest');

return (
  <input
    value={name}
    onChange={(e) => setName(e.target.value)}
    placeholder="Enter your name"
  />
);
```

### Complex Objects

```jsx
const [user, setUser] = useLocalState('user', {
  id: 1,
  name: 'John',
  preferences: { theme: 'dark' }
});

// Update entire object
setUser({ ...user, name: 'Jane' });

// Or use functional updates
setUser(prev => ({ ...prev, name: 'Jane' }));
```

### Arrays

```jsx
const [todos, setTodos] = useLocalState('todos', []);

const addTodo = (text) => {
  setTodos([...todos, { id: Date.now(), text }]);
};

const removeTodo = (id) => {
  setTodos(todos.filter(todo => todo.id !== id));
};
```

### Lazy Initialization

```jsx
// Use a function for expensive initial computations
const [data, setData] = useLocalState('data', () => {
  return fetchExpensiveData(); // Only called on first mount
});
```

### Form State Management

```jsx
const [form, setForm] = useLocalState('form', {
  email: '',
  password: '',
  rememberMe: false
});

const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  const { name, value, type, checked } = e.target;
  setForm(prev => ({
    ...prev,
    [name]: type === 'checkbox' ? checked : value
  }));
};
```

### Same-Tab & Cross-Tab Sync

Multiple components using the same key stay automatically synchronized — both within the same tab and across open browser tabs:

```tsx
function ThemeToggle() {
  const [theme, setTheme] = useLocalState<'light' | 'dark'>('theme', 'light');
  return (
    <button onClick={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}>
      Toggle ({theme})
    </button>
  );
}

function Header() {
  // Automatically updates whenever ThemeToggle or another tab changes 'theme'
  const [theme] = useLocalState<'light' | 'dark'>('theme', 'light');
  return <header data-theme={theme}>My App</header>;
}
```

## 📚 API Documentation

### useLocalState

A custom React hook that synchronizes state with `localStorage`.

**Signature:**

```typescript
function useLocalState<T>(
  key: string,
  initialValue: T | (() => T)
): [T, Dispatch<SetStateAction<T>>, () => void]
```

**Parameters:**

- `key` (string, required): The localStorage key to persist the value under.
- `initialValue` (T | function, required): The initial state value. Can be a direct value or a function that returns the initial value (lazy initialization).

**Returns:**

A tuple containing:
- `value` (`T`): The current state value from `localStorage` (or `initialValue` if not found).
- `setValue` (`Dispatch<SetStateAction<T>>`): Memoized setter that updates React state, persists to `localStorage`, and notifies same-tab listeners.
- `clearValue` (`() => void`): Memoized helper that removes the key from `localStorage`, resets state to `initialValue`, and notifies same-tab listeners.

**Type Safety:**

The hook is fully generic and TypeScript will infer the type based on the initial value:

```typescript
const [count, setCount] = useLocalState('count', 0); // T is number
const [name, setName] = useLocalState('name', 'John'); // T is string
const [items, setItems] = useLocalState('items', [] as Item[]); // T is Item[]
```

**Error Handling:**

The hook gracefully handles localStorage errors:
- If localStorage is not available, it silently falls back to the initial value.
- Parse errors are logged to console but won't crash your app.
- SSR-safe: Returns the initial value during server-side rendering.

## 🌐 Browser Support

Works in all modern browsers that support:
- `localStorage` API
- ES6+ JavaScript
- React 18+

Gracefully degrades in environments without `localStorage` (SSR, older browsers).

## ⚠️ Important Notes

- **Storage Limit:** localStorage has a ~5-10MB limit per domain
- **Sensitive Data:** Don't store passwords or tokens in localStorage. Use `httpOnly` cookies for authentication.
- **Performance:** Avoid storing very large objects as it will impact localStorage performance
- **Synchronization:** Automatically syncs state across components in the same tab and across open browser tabs via the `storage` event

## 🤝 Contributing

We welcome contributions! If you'd like to contribute to react-use-localstate, please follow our [Contribution Guidelines](https://github.com/SubramanyaKS/react-use-localstate/blob/main/CONTRIBUTING.md).

### Development Setup

```bash
# Install dependencies
npm install

# Run tests
npm test

# Run tests in watch mode
npm run test:watch

# Build the library
npm run build
```

## Author
[Subramanya KS](https://github.com/SubramanyaKS)

## License

This project is licensed under the MIT License - see the [LICENSE](./LICENSE) file for details.

