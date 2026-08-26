import jsonpath from "jsonpath";
import { PDFDocument } from "pdf-lib";
import { type TaxForm, TaxFormSchema } from "./constants/taxform.schema.ts";

type Data = unknown;
type ValidSpec = TaxForm;
type Errors = string[];

class Renderer {
    #data: Data | null = null;
    #validSpec: ValidSpec | null = null;
    #errors: Errors = [];
    #formMap: Map<string, string> = new Map();
    #pdfDocumnet: PDFDocument | null = null;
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

    async setPdf(pdfBytes: Uint8Array) {
        this.#pdfDocumnet = await PDFDocument.load(pdfBytes);
    }

    async render() {
        if (this.#errors.length) {
            return;
        }

        for (const item of this.#validSpec?.annotations ?? []) {
            const data = this.#formMap?.get(item.dataSource);
            const page = this.#pdfDocumnet?.getPage(item.page - 1);

            page?.drawText(String(data ?? ""), {
                x: item.x,
                y: item.y,
                size: 16,
            });
        }

        const savedBytes = await this.#pdfDocumnet?.save();
        return savedBytes;
    }
}

export { Renderer };
