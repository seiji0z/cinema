import React, { useState } from "react";
import Input from "./Input.jsx";

export const PasswordInput = React.forwardRef(function PasswordInput(
  { ...props },
  ref
) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <Input
      ref={ref}
      type={showPassword ? "text" : "password"}
      rightSlot={
        <button
          type="button"
          onClick={() => setShowPassword((prev) => !prev)}
          aria-pressed={showPassword}
          aria-label={showPassword ? "Hide password" : "Show password"}
          className="text-xs font-medium text-accent hover:text-fg px-1.5 py-1 rounded-control focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent cursor-pointer"
        >
          {showPassword ? "Hide" : "Show"}
        </button>
      }
      {...props}
    />
  );
});

PasswordInput.displayName = "PasswordInput";
export default PasswordInput;
