# Instead — Tax Form Annotation Spec & Renderer

A data structure and rendering engine for annotating fields on U.S. tax form PDFs. Define field positions, formatting, and data bindings in a spec — the renderer resolves values from any deeply nested dataset and prints them onto the PDF.

## Quick Start

```bash
yarn install
node src/index.ts
```

This renders `src/forms/f1040/form.pdf` → `src/forms/f1040/form_output.pdf` using the sample data and spec.

---

## Annotation Spec Format

Each tax form is described by a JSON object with two top-level keys:

```json
{
  "form": {
    "id": "form-1040-2025",
    "taxYear": 2025
  },
  "annotations": [...]
}
```

### `form`

| Field     | Type    | Description                        |
|-----------|---------|------------------------------------|
| `id`      | string  | Unique identifier for the form     |
| `taxYear` | integer | Tax year this spec applies to      |

### `annotations`

An array of field descriptors. Each annotation maps a box on the PDF to a value in a dataset.

| Field        | Type    | Required | Default       | Description                                                       |
|--------------|---------|----------|---------------|-------------------------------------------------------------------|
| `id`         | string  | ✅       |               | Unique identifier for the field                                   |
| `page`       | integer | ✅       |               | 1-indexed page number on the PDF                                  |
| `x`          | number  | ✅       |               | X-coordinate of the field's left edge (PDF points from bottom-left) |
| `y`          | number  | ✅       |               | Y-coordinate of the field's bottom edge                           |
| `width`      | number  | ✅       |               | Width of the bounding box (used for alignment calculations)       |
| `height`     | number  | ✅       |               | Height of the bounding box                                        |
| `dataSource` | string  | ✅       |               | JSONPath expression pointing to the value in the data object      |
| `fontSize`   | number  | ❌       | `16`          | Font size in PDF points                                           |
| `fontFamily` | enum    | ❌       | `"Helvetica"` | One of: `"Helvetica"`, `"Courier"`, `"TimesRoman"`                |
| `color`      | object  | ❌       | `{r:0,g:0,b:1}` | RGB color with values between 0–1                               |
| `alignment`  | enum    | ❌       | `"left"`      | Text alignment within the box: `"left"`, `"center"`, `"right"`    |

### Example Annotation

```json
{
  "id": "firstName",
  "page": 2,
  "x": 145,
  "y": 689,
  "width": 88,
  "height": 14,
  "dataSource": "$.taxpayer.firstName",
  "fontSize": 10,
  "fontFamily": "Helvetica"
}
```

---

## Data Source (JSONPath)

The `dataSource` field uses [JSONPath](https://en.wikipedia.org/wiki/JSONPath) syntax to reference values from an arbitrarily nested data object:

| Expression                    | Resolves to         |
|-------------------------------|---------------------|
| `$.taxpayer.firstName`        | `"Alex"`            |
| `$.taxpayer.adjustments.studentLoanInterest` | `2500.00` |
| `$.computed.totalIncome`      | `70500.00`          |

This decouples the annotation spec from any specific data shape — the same spec works with any dataset that satisfies the JSONPath expressions.

---

## How Positioning Works

Coordinates use the PDF coordinate system:
- **Origin**: bottom-left corner of the page
- **Units**: PDF points (1 point = 1/72 inch)
- `x`, `y` define where text rendering begins
- `width` is used for alignment math (centering/right-aligning within the box)
- `height` defines the bounding box for visual reference

---

## How Formatting Applies

The renderer uses formatting fields to control how text is drawn:

1. **Font**: Looked up from `fontFamily` via a static map to PDF standard fonts
2. **Size**: `fontSize` sets the point size (defaults to 16)
3. **Color**: RGB triplet applied to the drawn text
4. **Alignment**: The renderer calculates the actual x-coordinate:
   - `"left"` — draw at `x`
   - `"center"` — offset so text is centered: `x + (width - textWidth) / 2`
   - `"right"` — offset so text ends at the right edge: `x + width - textWidth`

---

## Validation

The spec is validated at runtime using [Zod v4](https://zod.dev/). Invalid specs produce structured error messages indicating exactly which field failed and why:

```
At Path: annotations.0.width, Error: Number must be greater than 0
```

JSONPath expressions are also validated against the provided data — if a path resolves to nothing, the renderer reports which paths are missing before attempting to draw.

---

## Architecture

```
src/
├── index.ts                         # Entry point — loads PDF, runs renderer
├── forms/
│   └── f1040/
│       ├── spec.ts                  # Annotation spec for Form 1040
│       ├── data.ts                  # Sample taxpayer data
│       ├── form.pdf                 # Blank IRS Form 1040
│       └── form_output.pdf          # Rendered output
└── libs/
    └── TaxFormRenderer/
        ├── index.ts                 # Renderer class
        └── constants/
            └── taxform.schema.ts    # Zod schema + TypeScript types
```

---

## How to Annotate a New Form

1. **Create a spec** with the `form` metadata and an `annotations` array
2. **For each field** on the PDF, measure the bounding box coordinates (use a PDF viewer's coordinate inspector or trial-and-error)
3. **Set the `dataSource`** to a JSONPath expression matching your data structure
4. **Add formatting** (fontSize, fontFamily, alignment) as needed
5. **Validate** by passing the spec to the `Renderer` — it will report any schema violations or unresolvable paths

---

## Decisions Made

- **JSONPath over dot-notation**: Supports deeply nested and complex data access patterns (arrays, wildcards, filters) without inventing a custom syntax.
- **Zod for validation**: Provides runtime type safety with zero-cost TypeScript type inference — the schema IS the type definition.
- **PDF standard fonts only**: Avoids font embedding complexity while supporting the three most common form fonts. Custom font support can be added later.
- **Formatting as optional fields**: Keeps the spec minimal for simple cases while allowing full control when needed.

---

## Future Enhancements

- **Checkbox / boolean fields**: A `type` field (`"text"`, `"checkbox"`, `"date"`, `"currency"`) that changes rendering behavior (draw a checkmark vs. text)
- **Computed fields**: Expressions like `"dataSource": "= $.taxpayer.wages + $.taxpayer.interestIncome"` that calculate values on the fly
- **Conditional visibility**: Show/hide annotations based on other field values (e.g., only show Schedule C fields if self-employed)
- **Custom font embedding**: Allow TTF/OTF fonts for exact IRS form matching
- **Multi-form references**: Cross-form data flow (W-2 → 1040 line 1a)
- **Field-level validation**: Format masks (SSN: `###-##-####`), max length, numeric bounds
- **Overflow handling**: Auto-shrink font size if text exceeds the bounding box width

---

## Tech Stack

| Dependency | Purpose                          |
|------------|----------------------------------|
| TypeScript | Type safety                      |
| Zod v4     | Schema validation + type inference |
| jsonpath   | Deep data access via expressions |
| pdf-lib    | PDF reading, writing, text drawing |
