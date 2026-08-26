export default {
    taxpayer: {
        firstName: "Alex",
        lastName: "Johnson",
        ssn: "123-45-6789",
        wages: 68500.0,
        interestIncome: 1200.0,
        dividendIncome: 800.0,
        adjustments: {
            studentLoanInterest: 2500.0,
            selfEmploymentTax: 1000.0,
        },
        standardDeduction: 15750.0,
    },
    computed: {
        totalIncome: 70500.0,
        agi: 67000.0,
        taxableIncome: 51250.0,
    },
};
