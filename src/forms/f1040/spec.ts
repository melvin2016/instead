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
        },
        {
            id: "lastName",
            page: 2,
            x: 296,
            y: 687,
            width: 115,
            height: 15,
            dataSource: "$.taxpayer.lastName",
        },
        {
            id: "income",
            page: 2,
            x: 510,
            y: 330,
            width: 68,
            height: 10,
            dataSource: "$.computed.totalIncome",
        },
    ],
} satisfies TaxForm;
