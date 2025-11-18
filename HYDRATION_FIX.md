# 🔧 Hydration Error Fix

## ❌ Errors Fixed

### 1. Hydration Mismatch Error
```
A tree hydrated but some attributes of the server rendered HTML 
didn't match the client properties.
```

**Cause:** Theme class được apply từ client-side (localStorage) nhưng server render không có.

**Solution:**
```tsx
// src/app/layout.tsx
<html lang="en" suppressHydrationWarning>
  <body className={`${outfit.className} dark:bg-gray-900`} suppressHydrationWarning>
```

### 2. Cannot read properties of undefined
```
Cannot read properties of undefined (reading 'toLocaleString')
```

**Cause:** `customer.totalSpent` có thể undefined từ API.

**Solution:**
```tsx
// src/components/customers/CustomerTable.tsx
{(customer.totalSpent || 0).toLocaleString("vi-VN")} ₫
```

---

## 🎯 What is Hydration?

Hydration là quá trình React "attach" event handlers vào HTML đã được render từ server.

**Flow:**
1. Server render HTML → Send to browser
2. Browser hiển thị HTML (fast!)
3. React JavaScript load
4. React "hydrate" - attach events
5. Page interactive

**Problem:**
Nếu HTML từ server khác với HTML mà React render trên client → Hydration mismatch!

---

## 🔍 Common Causes

### 1. Client-only Data
```tsx
// ❌ Bad
const Component = () => {
  const [time] = useState(Date.now()); // Different on server vs client
  return <div>{time}</div>;
};

// ✅ Good
const Component = () => {
  const [time, setTime] = useState<number | null>(null);
  
  useEffect(() => {
    setTime(Date.now()); // Only set on client
  }, []);
  
  return <div>{time || 'Loading...'}</div>;
};
```

### 2. localStorage/sessionStorage
```tsx
// ❌ Bad
const theme = localStorage.getItem('theme'); // Not available on server

// ✅ Good
const [theme, setTheme] = useState('light');

useEffect(() => {
  const saved = localStorage.getItem('theme');
  if (saved) setTheme(saved);
}, []);
```

### 3. window/document
```tsx
// ❌ Bad
const width = window.innerWidth; // Not available on server

// ✅ Good
const [width, setWidth] = useState(0);

useEffect(() => {
  setWidth(window.innerWidth);
}, []);
```

### 4. Random Values
```tsx
// ❌ Bad
const id = Math.random(); // Different on server vs client

// ✅ Good
const [id, setId] = useState<number | null>(null);

useEffect(() => {
  setId(Math.random());
}, []);
```

---

## ✅ Solutions

### 1. suppressHydrationWarning
Use when you know the mismatch is intentional:

```tsx
<html suppressHydrationWarning>
  <body suppressHydrationWarning>
```

**When to use:**
- Theme switching (dark mode)
- Locale-specific content
- Time-based content

### 2. useEffect for Client-only Code
```tsx
const [mounted, setMounted] = useState(false);

useEffect(() => {
  setMounted(true);
}, []);

if (!mounted) return null; // or loading state

return <div>Client-only content</div>;
```

### 3. Dynamic Import with ssr: false
```tsx
import dynamic from 'next/dynamic';

const ClientComponent = dynamic(
  () => import('./ClientComponent'),
  { ssr: false }
);
```

### 4. Check typeof window
```tsx
const isClient = typeof window !== 'undefined';

const value = isClient ? localStorage.getItem('key') : null;
```

---

## 🛠️ Our Implementation

### ThemeProvider (Already Correct)
```tsx
// src/context/ThemeContext.tsx
const [theme, setTheme] = useState<Theme>("light");
const [isInitialized, setIsInitialized] = useState(false);

useEffect(() => {
  // Only run on client
  const savedTheme = localStorage.getItem("theme") as Theme | null;
  setTheme(savedTheme || "light");
  setIsInitialized(true);
}, []);
```

### Layout (Fixed)
```tsx
// src/app/layout.tsx
<html lang="en" suppressHydrationWarning>
  <body suppressHydrationWarning>
```

### CustomerTable (Fixed)
```tsx
// Handle undefined values
{(customer.totalSpent || 0).toLocaleString("vi-VN")} ₫
```

---

## 🧪 Testing

### Check for Hydration Errors:
1. Open browser DevTools Console
2. Look for warnings starting with "Hydration"
3. Should see no warnings now ✅

### Test Dark Mode:
1. Toggle dark mode
2. Refresh page
3. Theme should persist
4. No hydration warnings

### Test Customer Table:
1. Load customers page
2. Should display without errors
3. totalSpent shows "0 ₫" if undefined

---

## 📝 Best Practices

### 1. Always Initialize State
```tsx
// ✅ Good
const [data, setData] = useState<Data | null>(null);

// ❌ Bad
const [data, setData] = useState<Data>(); // undefined
```

### 2. Use Optional Chaining
```tsx
// ✅ Good
{customer?.totalSpent?.toLocaleString() || '0'}

// ❌ Bad
{customer.totalSpent.toLocaleString()} // Can crash
```

### 3. Provide Fallbacks
```tsx
// ✅ Good
{(value || 0).toLocaleString()}

// ❌ Bad
{value.toLocaleString()} // Crashes if value is undefined
```

### 4. Client-only Components
```tsx
// For components that MUST run on client only
'use client';

import { useEffect, useState } from 'react';

export default function ClientOnly({ children }) {
  const [mounted, setMounted] = useState(false);
  
  useEffect(() => {
    setMounted(true);
  }, []);
  
  if (!mounted) return null;
  
  return <>{children}</>;
}
```

---

## 🔍 Debugging Tips

### 1. Enable Strict Mode
```tsx
// next.config.ts
const nextConfig = {
  reactStrictMode: true,
};
```

### 2. Check Server vs Client Render
```tsx
console.log('Rendering on:', typeof window === 'undefined' ? 'Server' : 'Client');
```

### 3. Use React DevTools
- Install React DevTools extension
- Check component tree
- Look for mismatches

### 4. Disable JavaScript
- Disable JS in browser
- Check if page renders correctly
- This is what server sends

---

## ✅ Checklist

- [x] Added `suppressHydrationWarning` to html/body
- [x] Fixed undefined `totalSpent` with fallback
- [x] ThemeProvider uses `useEffect` for client-only code
- [x] No hydration warnings in console
- [x] Dark mode works correctly
- [x] Customer table displays without errors

---

## 📚 Resources

- [Next.js Hydration Docs](https://nextjs.org/docs/messages/react-hydration-error)
- [React Hydration](https://react.dev/reference/react-dom/client/hydrateRoot)
- [suppressHydrationWarning](https://react.dev/reference/react-dom/client/hydrateRoot#suppressing-unavoidable-hydration-mismatch-errors)

---

**✅ All hydration errors fixed!**

The application should now run without hydration warnings.
