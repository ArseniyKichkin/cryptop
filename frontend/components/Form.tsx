import * as React from "react";

interface FormProps {
  children: React.ReactNode;
}

export default function Form({ children }: FormProps) {
  return (
    <div id="enclosing-div">
      <div id="users-form">
        {children}
      </div>
    </div>
  );
}
