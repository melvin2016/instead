import jsonpath from "jsonpath";
import { PDFDocument, type PDFFont, rgb, StandardFonts } from "pdf-lib";
import { type Annotation, type TaxForm, TaxFormSchema } from "./constants/taxform.schema.ts";


const FONT_MAP: Record<NonNullable<Annotation["fontFamily"]>, StandardFonts> = {
    Helvetica: StandardFonts.Helvetica,
    Courier: StandardFonts.Courier,
    TimesRoman: StandardFonts.TimesRoman,
};

const DEFAULT_FONT_SIZE = 10;
const DEFAULT_COLOR = rgb(0, 0, 0);

type Data = unknown;
type ValidSpec = TaxForm;
type Errors = string[];

class Renderer {
    #data: Data | null = null;
    #validSpec: ValidSpec | null = null;
    #errors: Errors = [];
    #formMap: Map<string, string> = new Map();
    #pdfDocument: PDFDocument | null = null;
    constructor(data: Data, spec: unknown) {
        this.#data = data;
        if (!this.#isSpecValid(spec)) {
            this.#showErrors();
            return;
        }

        if (!this.#isJsonPathsValid()) {
            this.#showErrors();
            return;
        }
    }

    #showErrors() {
        this.#errors?.forEach((item) => {
            console.log(`\n${item}\n`);
        });
    }

    #collectErrors(errors: string[]) {
        this.#errors?.push(...errors);
    }

    #isSpecValid(spec: unknown): boolean {
        const data = TaxFormSchema.safeParse(spec);
        if (!data.success) {
            console.error("--- Errors while parsing spec ---");
            this.#collectErrors(
                data.error.issues.map((i) => `At Path: ${i.path}, Error: ${i.message}`),
            );
            return data.success;
        }
        this.#validSpec = data.data;
        return data.success;
    }

    #isJsonPathsValid() {
        const errors = [];
        if (!this.#validSpec) {
            console.error("--- No valid spec ---");
            return false;
        }

        for (const item of this.#validSpec.annotations) {
            const data = jsonpath.query(this.#data, item.dataSource);
            if (data.length) {
                this.#formMap?.set(item.dataSource, data[0]);
            } else {
                errors.push(`No data for ${item.dataSource}`);
            }
        }

        if (errors.length) {
            this.#collectErrors(errors);
            return false;
        }

        return true;
    }

    /**
     * Calculates the x-coordinate for drawing text based on the annotation's alignment.
     *
     * - `"left"` (default): returns the annotation's x as-is.
     * - `"center"`: offsets x so the text is horizontally centered within the annotation box.
     * - `"right"`: offsets x so the text is right-aligned against the box's right edge.
     */
    #getAlignedX(text: string, font: PDFFont, item: Annotation, fontSize: number): number {
        if (item.alignment === "center" || item.alignment === "right") {
            const textWidth = font.widthOfTextAtSize(text, fontSize);
            return item.alignment === "center"
                ? item.x + (item.width - textWidth) / 2
                : item.x + item.width - textWidth;
        }
        return item.x;
    }

    isValid() {
        return this.#errors.length === 0
    }

    get errors() {
        return this.#errors
    }

    async setPdf(pdfBytes: Uint8Array) {
        this.#pdfDocument = await PDFDocument.load(pdfBytes);
    }

    async render() {
        if (this.#errors.length) {
            return;
        }

        for (const item of this.#validSpec?.annotations ?? []) {
            const data = this.#formMap?.get(item.dataSource);
            const page = this.#pdfDocument?.getPage(item.page - 1);


            // formatting
            const fontSize = item.fontSize ?? DEFAULT_FONT_SIZE;
            if (!this.#pdfDocument) return;
            const font = await this.#pdfDocument.embedFont(FONT_MAP[item.fontFamily ?? "Helvetica"]);
            const color = item.color ? rgb(item.color.r, item.color.g, item.color.b) : DEFAULT_COLOR;


            // draw the text
            const text = String(data ?? "");
            page?.drawText(text, {
                x: this.#getAlignedX(text, font, item, fontSize),
                y: item.y,
                size: fontSize,
                font,
                color,
            });
        }

        const savedBytes = await this.#pdfDocument?.save();
        return savedBytes;
    }
}

export { Renderer };
