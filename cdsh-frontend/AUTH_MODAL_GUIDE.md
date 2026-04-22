# AuthModal Component Guide

## Overview

The `AuthModal` component is a reusable, professional login/signup modal that allows guests to authenticate without leaving the current page. It's designed for seamless user experience when guests try to perform actions that require authentication (applying for opportunities, registering for events, etc.).

## Features

- **Tabbed Interface**: Switch between Login and Signup tabs
- **Form Validation**: Real-time validation with error messages
- **Password Visibility Toggle**: Show/hide password input
- **Auto-Login**: Automatically logs in user after successful signup
- **Navigation**: Redirects to appropriate page after successful authentication
- **Professional UI**: Modern light theme with professional styling
- **Responsive Design**: Works on all screen sizes
- **Error Handling**: User-friendly error messages from backend

## Usage

### Basic Implementation

```tsx
import AuthModal from '@/components/AuthModal';
import { useState } from 'react';

export default function MyComponent() {
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  const handleActionRequiringAuth = () => {
    setIsAuthModalOpen(true);
  };

  return (
    <>
      <button onClick={handleActionRequiringAuth}>
        Apply for Opportunity
      </button>

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        defaultTab="login"
      />
    </>
  );
}
```

### With Success Callback

```tsx
<AuthModal
  isOpen={isAuthModalOpen}
  onClose={() => setIsAuthModalOpen(false)}
  onSuccess={() => {
    // User successfully logged in/signed up
    // Perform any action here (e.g., apply for opportunity)
    applyForOpportunity();
  }}
  defaultTab="login"
/>
```

### With Navigation

```tsx
import { useLocation } from 'wouter';

export default function MyComponent() {
  const [, navigate] = useLocation();
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  return (
    <AuthModal
      isOpen={isAuthModalOpen}
      onClose={() => setIsAuthModalOpen(false)}
      onSuccess={() => {
        navigate('/student/opportunities');
      }}
      defaultTab="signup"
    />
  );
}
```

## Props

| Prop | Type | Required | Default | Description |
|------|------|----------|---------|-------------|
| `isOpen` | boolean | Yes | - | Controls modal visibility |
| `onClose` | function | Yes | - | Callback when modal is closed |
| `onSuccess` | function | No | undefined | Callback after successful login/signup |
| `defaultTab` | 'login' \| 'signup' | No | 'login' | Which tab to show by default |

## Component Behavior

### Login Tab

1. User enters email and password
2. Form validates input
3. On submit, calls backend login API
4. On success:
   - Stores JWT token in localStorage
   - Updates auth context
   - Shows success toast
   - Calls `onSuccess` callback if provided
   - Redirects to student dashboard if no callback
5. On error:
   - Shows error toast
   - Displays error message in form

### Signup Tab

1. User enters full name, email, password, and confirm password
2. Form validates:
   - All fields required
   - Valid email format
   - Password minimum 6 characters
   - Passwords match
3. On submit, calls backend register API
4. On success:
   - Auto-logs in user
   - Stores JWT token
   - Updates auth context
   - Shows success toast
   - Calls `onSuccess` callback if provided
   - Redirects to student dashboard if no callback
5. On error:
   - Shows error toast
   - Displays error message in form

### Tab Switching

- Users can switch between Login and Signup tabs
- Form state is preserved when switching
- Errors are cleared when user starts typing

## Integration Examples

### Opportunities Page

```tsx
// When guest clicks "Apply Now"
const handleApply = () => {
  setIsAuthModalOpen(true);
};

// After successful login
<AuthModal
  isOpen={isAuthModalOpen}
  onClose={() => setIsAuthModalOpen(false)}
  onSuccess={() => {
    navigate('/student/opportunities');
  }}
  defaultTab="login"
/>
```

### Events Page

```tsx
// When guest clicks "Register Now"
const handleRegister = () => {
  setIsAuthModalOpen(true);
};

// After successful login
<AuthModal
  isOpen={isAuthModalOpen}
  onClose={() => setIsAuthModalOpen(false)}
  onSuccess={() => {
    navigate('/student/events');
  }}
  defaultTab="login"
/>
```

## Styling

The component uses Tailwind CSS with the following color scheme:

- **Primary**: Blue (`bg-blue-600`, `hover:bg-blue-700`)
- **Text**: Slate (`text-slate-900`, `text-slate-600`)
- **Borders**: Slate (`border-slate-300`)
- **Errors**: Red (`text-red-600`, `border-red-500`)

All styling is responsive and follows the application's light theme design system.

## API Integration

The component calls these API endpoints:

### Login
```
POST /api/auth/login
Body: { email, password }
Response: { access_token, user }
```

### Register
```
POST /api/auth/register
Body: { email, password, full_name }
Response: { access_token, user }
```

## Error Handling

The component handles various error scenarios:

1. **Network Errors**: Shows generic error message
2. **Validation Errors**: Shows specific field errors
3. **Backend Errors**: Displays backend error message
4. **Invalid Credentials**: Shows "Invalid email or password"
5. **Email Already Exists**: Shows "Email already registered"

## Accessibility

- Keyboard navigation supported
- Tab order is logical
- Focus indicators visible
- Error messages associated with fields
- Password toggle button is accessible

## Performance

- Modal content only renders when `isOpen` is true
- Form state is local to component
- No unnecessary re-renders
- Efficient event handling

## Best Practices

1. **Always provide `onClose` handler** to manage modal state
2. **Use `onSuccess` callback** for post-authentication actions
3. **Set appropriate `defaultTab`** based on context (new users → signup, returning users → login)
4. **Handle navigation** in `onSuccess` callback, not in component
5. **Don't call API directly** after modal closes - let component handle it
6. **Test on mobile** to ensure responsive behavior

## Troubleshooting

### Modal doesn't close after login
- Ensure `onClose` callback is properly updating state
- Check browser console for errors

### Form validation not working
- Verify all required fields are filled
- Check email format
- Ensure passwords match on signup

### Token not being stored
- Check localStorage in browser DevTools
- Verify backend returns `access_token` in response
- Check auth context is properly initialized

### Redirect not working
- Ensure `onSuccess` callback includes navigation
- Check that route exists in App.tsx
- Verify user role is correct (should be 'student')

## Future Enhancements

- Email verification for signup
- Social login (Google, GitHub)
- Password reset functionality
- Two-factor authentication
- Remember me option
- Biometric login support
