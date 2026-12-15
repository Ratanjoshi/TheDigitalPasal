import React, { useEffect, useState } from "react";
import { Controller, useWatch } from "react-hook-form";

interface MultiInputProps {
  name: string;
  label: string;
  control: any; // react-hook-form control
  placeholder?: string;
  className?: string;
  error?: string | null;
}

const MultiInput: React.FC<MultiInputProps> = ({
  name,
  label,
  control,
  placeholder = "Add item",
  className,
  error,
}) => {
  const [inputValue, setInputValue] = useState(""); // State for the input field
  const value = useWatch({ control, name }); // Watch the form value for changes
  const [tags, setTags] = useState<string[]>(value || []); // Initialize tags from form value

  useEffect(() => {
    // Update tags state when form value changes
    setTags(value || []);
  }, [value]);

  const handleAddTag = () => {
    if (inputValue && !tags.includes(inputValue)) {
      const newTags = [...tags, inputValue];
      setTags(newTags);
      setInputValue(""); // Clear the input field after adding
    }
  };

  const handleRemoveTag = (index: number) => {
    const newTags = tags.filter((_, i) => i !== index);
    setTags(newTags);
  };

  return (
    <div className={className}>
      <Controller
        name={name}
        control={control}
        defaultValue={tags}
        render={({ field: { onChange, onBlur } }) => (
          <div className="flex flex-col gap-2">
            <label className="input-label-wrap">
              <span className="input-label">{label}</span>
              <div className="flex flex-wrap gap-2 mb-2">
                {tags.map((tag, index) => (
                  <span
                    key={index}
                    className="bg-blue-500 text-white rounded px-2 py-1 flex items-center"
                  >
                    {tag}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        handleRemoveTag(index);
                        onChange(tags.filter((_, i) => i !== index));
                      }}
                      className="ml-2 text-red-600"
                    >
                      &times;
                    </button>
                  </span>
                ))}
              </div>
              <input
                placeholder={placeholder}
                className="border rounded p-2 bg-white"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddTag();
                    onChange([...tags, inputValue]);
                  }
                }}
                onBlur={() => {
                  onBlur();
                  onChange(tags);
                }}
              />
            </label>
            {error && (
              <span className="text-[0.75rem] text-red-400">{error}</span>
            )}
          </div>
        )}
      />
    </div>
  );
};

export default MultiInput;
