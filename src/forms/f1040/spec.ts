import type { TaxForm } from "../../libs/TaxFormRenderer/constants/taxform.schema";

export default {
    form: {
        id: "form-1040-2025",
        taxYear: 2025,
    },
    annotations: [
        {
            id: "firstName",
            page: 2,
            x: 145,
            y: 689,
            width: 88,
            height: 14,
            dataSource: "$.taxpayer.firstName",
            fontSize: 10,
            fontFamily: "Helvetica",
            alignment: "right",
            color: { r: 1, g: 0, b: 0 }
        },
        {
            id: "lastName",
            page: 2,
            x: 296,
            y: 687,
            width: 115,
            height: 15,
            dataSource: "$.taxpayer.lastName",
            fontSize: 10,
            fontFamily: "Courier",
            alignment: "left",
            color: { r: 0, g: 1, b: 0 }
        },
        {
            id: "income",
            page: 2,
            x: 510,
            y: 330,
            width: 68,
            height: 10,
            dataSource: "$.computed.totalIncome",
            fontSize: 9,
            fontFamily: "TimesRoman",
            alignment: "center",
            color: { r: 0.6, g: 0.9, b: 0 }
        },
    ],
} satisfies TaxForm;
