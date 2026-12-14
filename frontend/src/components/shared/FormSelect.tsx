import { Label } from '../ui/label';

interface FormSelectOption {
  value: string;
  label: string;
}

interface FormSelectProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: FormSelectOption[];
  required?: boolean;
  error?: string;
  disabled?: boolean;
}

export function FormSelect({
  id,
  label,
  value,
  onChange,
  options,
  required = false,
  error,
  disabled = false,
}: FormSelectProps) {
  return (
    <div className="form-select-field space-y-2">
      {/* Field Label */}
      <Label htmlFor={id} className="form-select-label">
        {label} {required && <span className="form-select-required text-red-500">*</span>}
      </Label>

      {/* Select */}
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required={required}
        disabled={disabled}
        className={`form-select w-full px-4 py-2 border rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 ${
          error ? 'border-red-500' : 'border-gray-300'
        } ${disabled ? 'bg-gray-100 cursor-not-allowed' : ''}`}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value} className="form-select-option">
            {option.label}
          </option>
        ))}
      </select>

      {/* Error Message */}
      {error && <p className="form-select-error text-sm text-red-500">{error}</p>}
    </div>
  );
}
