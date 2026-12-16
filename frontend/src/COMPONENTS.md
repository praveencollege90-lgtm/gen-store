# UI Component Library Documentation

## Overview
This is a comprehensive collection of clean, semantic, and reusable React components designed for the Rangar's GenStore e-commerce application. All components follow consistent naming conventions and are optimized for easy conversion and mapping in tools like TeleportHQ.

---

## Component Index

### 1. ProductCard
**Location:** `/components/shared/ProductCard.tsx`

A card component for displaying product information with image, title, price, stock status, and add-to-cart functionality.

**Props:**
- `id: string` - Unique product identifier
- `name: string` - Product name
- `description: string` - Product description
- `price: number` - Product price
- `image: string` - Product image URL
- `category: string` - Product category
- `stock: number` - Available stock quantity
- `originalPrice?: number` - MRP, shown struck through with the discount
- `unit?: string` - Pack size, such as "5 kg"
- `rating?: number`, `ratingCount?: number` - Average stars and number of reviews
- `isAdding?: boolean` - Shows the button as busy
- `onAddToCart?: () => void` - Optional callback when add to cart is clicked

**CSS Classes:**
- `.product-card` - Main card container
- `.product-card-image` - Product image
- `.product-card-title` - Product title
- `.product-card-description` - Product description
- `.product-card-price` - Price display
- `.product-card-button` - Add to cart button
- `.category-badge` - Category badge

**Usage:**
```tsx
<ProductCard
  id="1"
  name="Organic Brown Rice"
  description="Premium quality rice"
  price={12.99}
  image="/images/rice.jpg"
  category="Grocery"
  stock={45}
  onAddToCart={() => handleAddToCart()}
/>
```

---

### 2. CategoryCard
**Location:** `/components/shared/CategoryCard.tsx`

A card component for displaying product categories with icon and product count.

**Props:**
- `name: string` - Category name
- `icon?: LucideIcon` - Optional icon component
- `productCount?: number` - Number of products in category
- `href: string` - Navigation link

**CSS Classes:**
- `.category-card` - Main card container
- `.category-card-icon` - Category icon
- `.category-card-title` - Category name
- `.category-card-count` - Product count text

**Usage:**
```tsx
<CategoryCard
  name="Grocery"
  icon={Package}
  productCount={45}
  href="/products?category=Grocery"
/>
```

---

### 3. Footer
**Location:** `/components/shared/Footer.tsx`

A comprehensive footer component with company info, links, and contact details.

**Props:** None (fully self-contained)

**CSS Classes:**
- `.footer` - Main footer container
- `.footer-logo` - Company logo
- `.footer-section` - Footer column section
- `.footer-social-links` - Social media links container
- `.footer-contact-item` - Contact information item
- `.footer-legal-links` - Legal links (privacy, terms, etc.)

**Usage:**
```tsx
<Footer />
```

---

### 4. AdminSidebar
**Location:** `/components/shared/AdminSidebar.tsx`

A sidebar navigation component for admin dashboards.

**Props:**
- `title: string` - Sidebar title
- `items: SidebarItem[]` - Array of navigation items

**SidebarItem Interface:**
```tsx
{
  id: string;
  label: string;
  icon: LucideIcon;
  onClick: () => void;
  isActive?: boolean;
}
```

**CSS Classes:**
- `.admin-sidebar` - Main sidebar container
- `.admin-sidebar-nav` - Navigation container
- `.admin-sidebar-button` - Navigation button
- `.admin-sidebar-button-active` - Active navigation button
- `.admin-sidebar-icon` - Navigation icon

**Usage:**
```tsx
<AdminSidebar
  title="Admin Panel"
  items={[
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: LayoutDashboard,
      onClick: () => navigate('/admin/dashboard'),
      isActive: true
    }
  ]}
/>
```

---

### 5. DashboardCard
**Location:** `/components/shared/DashboardCard.tsx`

A metric card for displaying key statistics with icon and trend indicator.

**Props:**
- `title: string` - Card title
- `value: string | number` - Main metric value
- `icon: LucideIcon` - Icon component
- `iconColor?: 'blue' | 'green' | 'orange' | 'red' | 'purple'` - Icon color theme
- `trend?: string` - Trend indicator text (e.g., "+12.5%")
- `trendDirection?: 'up' | 'down' | 'neutral'` - Trend direction

**CSS Classes:**
- `.dashboard-card` - Main card container
- `.dashboard-card-icon` - Icon element
- `.dashboard-card-title` - Title text
- `.dashboard-card-value` - Value display
- `.dashboard-card-trend` - Trend indicator

**Usage:**
```tsx
<DashboardCard
  title="Total Sales"
  value="$45,231"
  icon={DollarSign}
  iconColor="green"
  trend="+12.5%"
  trendDirection="up"
/>
```

---

### 6. StatsCard
**Location:** `/components/shared/StatsCard.tsx`

An enhanced statistics card with change percentage and visual indicators.

**Props:**
- `title: string` - Card title
- `value: string | number` - Main metric value
- `icon: LucideIcon` - Icon component
- `iconBgColor?: string` - Icon background color class
- `iconColor?: string` - Icon color class
- `change?: number` - Percentage change
- `changeLabel?: string` - Label for change indicator
- `subtitle?: string` - Optional subtitle

**CSS Classes:**
- `.stats-card` - Main card container
- `.stats-card-icon` - Icon element
- `.stats-card-value` - Value display
- `.stats-card-change` - Change indicator
- `.stats-card-subtitle` - Subtitle text

---

### 7. FormField
**Location:** `/components/shared/FormField.tsx`

A reusable form input field with label, icon, and error handling.

**Props:**
- `id: string` - Input ID
- `label: string` - Field label
- `type?: string` - Input type (default: "text")
- `placeholder?: string` - Placeholder text
- `value: string` - Input value
- `onChange: (value: string) => void` - Change handler
- `required?: boolean` - Required field indicator
- `icon?: LucideIcon` - Optional icon
- `error?: string` - Error message
- `disabled?: boolean` - Disabled state

**CSS Classes:**
- `.form-field` - Field container
- `.form-field-label` - Label element
- `.form-field-input` - Input element
- `.form-field-icon` - Input icon
- `.form-field-error` - Error message

**Usage:**
```tsx
<FormField
  id="email"
  label="Email Address"
  type="email"
  placeholder="you@example.com"
  value={email}
  onChange={setEmail}
  required
  icon={Mail}
/>
```

---

### 8. FormTextarea
**Location:** `/components/shared/FormTextarea.tsx`

A textarea component with label and error handling.

**Props:**
- `id: string` - Textarea ID
- `label: string` - Field label
- `placeholder?: string` - Placeholder text
- `value: string` - Textarea value
- `onChange: (value: string) => void` - Change handler
- `required?: boolean` - Required field indicator
- `rows?: number` - Number of rows (default: 4)
- `error?: string` - Error message
- `disabled?: boolean` - Disabled state

**CSS Classes:**
- `.form-textarea-field` - Field container
- `.form-textarea` - Textarea element
- `.form-textarea-error` - Error message

---

### 9. FormSelect
**Location:** `/components/shared/FormSelect.tsx`

A select dropdown component with label and error handling.

**Props:**
- `id: string` - Select ID
- `label: string` - Field label
- `value: string` - Selected value
- `onChange: (value: string) => void` - Change handler
- `options: FormSelectOption[]` - Array of options
- `required?: boolean` - Required field indicator
- `error?: string` - Error message
- `disabled?: boolean` - Disabled state

**FormSelectOption Interface:**
```tsx
{
  value: string;
  label: string;
}
```

**CSS Classes:**
- `.form-select-field` - Field container
- `.form-select` - Select element
- `.form-select-option` - Option element

---

### 10. DataTable
**Location:** `/components/shared/DataTable.tsx`

A flexible table component for displaying tabular data.

**Props:**
- `columns: DataTableColumn[]` - Column definitions
- `data: any[]` - Data array
- `renderCell: (row: any, column: DataTableColumn) => ReactNode` - Cell renderer
- `emptyMessage?: string` - Message when no data (default: "No data available")

**DataTableColumn Interface:**
```tsx
{
  key: string;
  label: string;
  width?: string;
  align?: 'left' | 'center' | 'right';
}
```

**CSS Classes:**
- `.data-table` - Table element
- `.data-table-header` - Table header
- `.data-table-row` - Table row
- `.data-table-cell` - Table cell

**Usage:**
```tsx
<DataTable
  columns={[
    { key: 'name', label: 'Name' },
    { key: 'price', label: 'Price', align: 'right' }
  ]}
  data={products}
  renderCell={(row, col) => row[col.key]}
/>
```

---

### 11. PageHeader
**Location:** `/components/shared/PageHeader.tsx`

A page header component with title, subtitle, and action button.

**Props:**
- `title: string` - Page title
- `subtitle?: string` - Optional subtitle
- `actionButton?: object` - Optional action button configuration
  - `label: string` - Button label
  - `onClick: () => void` - Click handler
  - `icon?: ReactNode` - Optional icon

**CSS Classes:**
- `.page-header` - Header container
- `.page-header-title` - Title text
- `.page-header-subtitle` - Subtitle text
- `.page-header-action` - Action button

---

### 12. SearchBar
**Location:** `/components/shared/SearchBar.tsx`

A search input component with submit and clear functionality.

**Props:**
- `placeholder?: string` - Placeholder text
- `onSearch: (query: string) => void` - Search handler
- `value?: string` - Controlled value
- `onChange?: (value: string) => void` - Change handler

**CSS Classes:**
- `.search-bar` - Main container
- `.search-bar-input` - Input element
- `.search-bar-icon` - Search icon
- `.search-bar-clear` - Clear button

---

### 13. Badge
**Location:** `/components/shared/Badge.tsx`

A badge component for displaying status or labels.

**Props:**
- `children: ReactNode` - Badge content
- `variant?: 'default' | 'primary' | 'success' | 'warning' | 'danger' | 'info'`
- `size?: 'sm' | 'md' | 'lg'`

**CSS Classes:**
- `.badge` - Main badge element
- `.badge-primary`, `.badge-success`, etc. - Variant classes
- `.badge-sm`, `.badge-md`, `.badge-lg` - Size classes

**Usage:**
```tsx
<Badge variant="success">In Stock</Badge>
<Badge variant="warning" size="sm">Low Stock</Badge>
```

---

### 14. EmptyState
**Location:** `/components/shared/EmptyState.tsx`

A component for displaying empty states with icon, message, and action.

**Props:**
- `icon?: LucideIcon` - Optional icon
- `title: string` - Main title
- `description?: string` - Description text
- `actionButton?: object` - Optional action button
  - `label: string` - Button label
  - `onClick: () => void` - Click handler
- `children?: ReactNode` - Custom content

**CSS Classes:**
- `.empty-state` - Main container
- `.empty-state-icon` - Icon element
- `.empty-state-title` - Title text
- `.empty-state-description` - Description text

---

### 15. LoadingSpinner
**Location:** `/components/shared/LoadingSpinner.tsx`

A loading spinner component with optional text.

**Props:**
- `size?: 'sm' | 'md' | 'lg'` - Spinner size
- `text?: string` - Optional loading text

**CSS Classes:**
- `.loading-spinner` - Spinner element
- `.loading-spinner-text` - Loading text

---

### 16. Breadcrumb
**Location:** `/components/shared/Breadcrumb.tsx`

A breadcrumb navigation component.

**Props:**
- `items: BreadcrumbItem[]` - Breadcrumb items
- `showHome?: boolean` - Show home icon (default: true)

**BreadcrumbItem Interface:**
```tsx
{
  label: string;
  href?: string;
}
```

**CSS Classes:**
- `.breadcrumb` - Main container
- `.breadcrumb-item` - Breadcrumb item
- `.breadcrumb-link` - Link element
- `.breadcrumb-separator` - Separator icon

---

## Component Showcase

Visit `/showcase` in the application to see all components in action with live examples.

## Design System

### Colors
- **Primary:** Blue (#3B82F6)
- **Success:** Green
- **Warning:** Yellow/Orange
- **Danger:** Red
- **Info:** Cyan
- **Gray Scale:** 50-900

### Typography
- Default font family: System fonts (Inter, Poppins preferred)
- Consistent heading hierarchy (h1, h2, h3)
- Body text: 14-16px

### Spacing
- Consistent use of Tailwind spacing scale
- Card padding: 16-24px
- Section spacing: 48-96px

### Shadows
- Cards: hover:shadow-lg
- Soft shadows for elevation

## Best Practices

1. **Naming Conventions:**
   - Use semantic class names (e.g., `product-card`, `form-field`)
   - Component names are PascalCase
   - CSS classes are kebab-case

2. **Accessibility:**
   - All form fields have labels
   - Icons have descriptive classes
   - Interactive elements are keyboard accessible

3. **Responsiveness:**
   - Mobile-first approach
   - Grid layouts adapt to screen size
   - Components are flexible and reusable

4. **Type Safety:**
   - All components are fully typed with TypeScript
   - Props interfaces are exported
   - Strong type checking for callbacks

## Import Guide

Import all components from the shared index:

```tsx
import {
  ProductCard,
  CategoryCard,
  Footer,
  AdminSidebar,
  DashboardCard,
  FormField,
  DataTable,
  Badge,
  // ... etc
} from './components/shared';
```

Or import individually:

```tsx
import { ProductCard } from './components/shared/ProductCard';
```

---

**Last Updated:** December 1, 2025
**Version:** 1.0.0
