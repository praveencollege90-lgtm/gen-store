import { Label } from '../ui/label';

interface FormTextareaProps {
  id: string;
  label: string;
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  rows?: number;
  error?: string;
  disabled?: boolean;
}

export function FormTextarea({
  id,
  label,
  placeholder,
  value,
  onChange,
  required = false,
  rows = 4,
  error,
  disabled = false,
}: FormTextareaProps) {
  return (
    <div className="form-textarea-field space-y-2">
      {/* Field Label */}
      <Label htmlFor={id} className="form-textarea-label">
        {label} {required && <span className="form-textarea-required text-red-500">*</span>}
      </Label>

      {/* Textarea */}
      <textarea
        id={id}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required={required}
        disabled={disabled}
        rows={rows}
        className={`form-textarea w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
          error ? 'border-red-500' : 'border-gray-300'
        } ${disabled ? 'bg-gray-100 cursor-not-allowed' : ''}`}
      />

      {/* Error Message */}
      {error && <p className="form-textarea-error text-sm text-red-500">{error}</p>}
    </div>
  );
}
