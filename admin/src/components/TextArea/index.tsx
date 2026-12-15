import React, { forwardRef, useId } from "react";
import { FieldError } from "react-hook-form";
import "./textarea.css";
import useTranslation from "@/locale/useTranslation";

interface TextAreaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: any | React.ReactNode;
  error?: string | FieldError;
  className?: string;
  leftSection?: React.ReactNode;
  rightSection?: React.ReactNode;
  isRequired?: boolean;
  rows?: number;
}

const TextArea = forwardRef<HTMLTextAreaElement, TextAreaProps>(
  (
    {
      label,
      error,
      className,
      rows,
      leftSection,
      rightSection,
      isRequired,
      id,
      ...rest
    },
    ref,
  ) => {
    const translate = useTranslation();
    const generatedId = useId();
    const textareaId = id ?? rest.name ?? generatedId;

    const labelText =
      typeof label === "string" ? translate(label) : label;

    const field = (
      <div className="textarea-wrapper">
        {leftSection && (
          <div className="textarea-left-section">{leftSection}</div>
        )}
        <textarea
          ref={ref}
          id={textareaId}
          rows={rows || 10}
          className={`textarea-field ${error ? "textarea-error-field" : ""}`}
          {...rest}
        />
        {rightSection && (
          <div className="textarea-right-section">{rightSection}</div>
        )}
      </div>
    );

    return (
      <div className={`textarea-container ${className || ""}`}>
        {label ? (
          <label className="textarea-label-wrap" htmlFor={textareaId}>
            <span className="input-label">
              {labelText}{" "}
              {isRequired && <span className="text-red-500">*</span>}
            </span>
            {field}
          </label>
        ) : (
          field
        )}
        {error && (
          <span className="textarea-error">
            {typeof error === "string" ? error : error.message}
          </span>
        )}
      </div>
    );
  },
);

TextArea.displayName = "TextArea"; // Needed for forwardRef components

export default TextArea;
