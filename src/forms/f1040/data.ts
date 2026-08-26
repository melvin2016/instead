export default {
    "taxpayer": {
        "firstName": "Alex",
        "lastName": "Johnson",
        "ssn": "123-45-6789",
        "wages": 68500.00,
        "interestIncome": 1200.00,
        "dividendIncome": 800.00,
        "adjustments": {
            "studentLoanInterest": 2500.00,
            "selfEmploymentTax": 1000.00
        },
        "standardDeduction": 15750.00
    },
    "computed": {
        "totalIncome": 70500.00,
        "agi": 67000.00,
        "taxableIncome": 51250.00
    }
}