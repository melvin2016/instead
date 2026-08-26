import fs from "node:fs/promises";
import f1040Data from "./forms/f1040/data.ts";
import f1040Spec from "./forms/f1040/spec.ts";
import { Renderer } from "./libs/TaxFormRenderer/index.ts";

const renderForm1040 = async () => {
    const formPath = "./forms/f1040/form.pdf";
    const formOutputPath = "./forms/f1040/form_output.pdf";

    const taxFormRenderer = new Renderer(f1040Data, f1040Spec);
    // cehck for any errors
    if (!taxFormRenderer.isValid()) {
        console.log("Few errors: ", taxFormRenderer.errors)
    }


    const form1040 = await fs.readFile(new URL(formPath, import.meta.url)); // read tax form
    await taxFormRenderer.setPdf(form1040); // sets the pdf bytes
    const renderedBytes = await taxFormRenderer.render();

    // save the rendered pdf
    if (!renderedBytes) {
        console.log("Nothing redererd! ");
        return
    }

    console.log("Render complete! ");
    await fs.writeFile(new URL(formOutputPath, import.meta.url), renderedBytes);
    return
};

await renderForm1040();
