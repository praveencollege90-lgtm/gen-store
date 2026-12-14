import { Label } from '../ui/label';
import { Input } from '../ui/input';
import { LucideIcon } from 'lucide-react';

interface FormFieldProps {
  id: string;
  label: string;
  type?: string;
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  icon?: LucideIcon;
  error?: string;
  disabled?: boolean;
}

export function FormField({
  id,
  label,
  type = 'text',
  placeholder,
  value,
  onChange,
  required = false,
  icon: Icon,
  error,
  disabled = false,
}: FormFieldProps) {
  return (
    <div className="form-field space-y-2">
      {/* Field Label */}
      <Label htmlFor={id} className="form-field-label">
        {label} {required && <span className="form-field-required text-red-500">*</span>}
      </Label>

      {/* Input Container */}
      <div className="form-field-input-wrapper relative">
        {Icon && (
          <Icon className="form-field-icon absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
        )}
        <Input
          id={id}
          type={type}
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          required={required}
          disabled={disabled}
          className={`form-field-input ${Icon ? 'pl-10' : ''} ${error ? 'border-red-500' : ''}`}
        />
      </div>

      {/* Error Message */}
      {error && <p className="form-field-error text-sm text-red-500">{error}</p>}
    </div>
  );
}
