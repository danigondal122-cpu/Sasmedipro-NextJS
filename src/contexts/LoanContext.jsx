import React, { createContext, useContext, useState } from "react";
import { LoanModel } from "../models/LoanModel";
import { useApiServices } from "../hooks/useApiServices";
import { useNavigate } from "react-router-dom";
import { ApiMethods } from "../services/api_methods";
import { LoanRepaymentModel } from "../models/LoanModel";

const LoanContext = createContext();

export const LoanProvider = ({ children }) => {
  const [loans, setLoans] = useState([]);
  const [selectedLoan, setSelectedLoan] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [meta, setMeta] = useState({ current_page: 1, per_page: 10, total: 0, last_page: 1 });

  const navigate = useNavigate();
  const { getApi, postApi, putApi, deleteApi, patchApi } = useApiServices();

  const fetchLoans = async ({ search = "", page = 1 } = {}) => {
    setLoading(true);
    setError("");
    try {
      const response = await getApi(ApiMethods.getLoans, { search, page }, { isToken: true }, navigate);
      if (!response.isSuccess) throw new Error(response.message || "Failed to fetch loans");
      setLoans(response.data.map(l => LoanModel.fromJson(l)));
      if (response.meta) setMeta(response.meta);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const createLoan = async (loan) => {
    setLoading(true);
    setError("");
    try {
      const response = await postApi(ApiMethods.createLoan, loan.toJson(), { isToken: true });
      if (!response.isSuccess) throw new Error(response.message || "Loan creation failed");
      const newLoan = LoanModel.fromJson(response.data);
      setLoans(prev => [newLoan, ...prev]);
      return newLoan;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const updateLoan = async (id, loan) => {
    setLoading(true);
    setError("");
    try {
      const response = await putApi(`${ApiMethods.updateLoan(id)}`, loan.toJson(), { isToken: true });
      if (!response.isSuccess) throw new Error(response.message || "Loan update failed");
      const updatedLoan = LoanModel.fromJson(response.data);
      setLoans(prev => prev.map(l => (l.id === id ? updatedLoan : l)));
      return updatedLoan;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const deleteLoan = async (id) => {
    setLoading(true);
    setError("");
    try {
      const response = await deleteApi(`${ApiMethods.deleteLoan(id)}`, {}, { isToken: true });
      if (!response.isSuccess) throw new Error(response.message || "Loan deletion failed");
      setLoans(prev => prev.filter(l => l.id !== id));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

 const addRepayment = async (loanId, repayment) => {
  setLoading(true);
  setError("");

  try {

    const response = await postApi(
      ApiMethods.addRepayment(loanId),
      repayment.toJson(),
      { isToken: true }
    );

    

    if (!response.isSuccess) {
      throw new Error(response.message || "Repayment failed");
    }

 

    const loan = loans.find(l => l.id === Number(loanId));

    if (!loan) {
      throw new Error("Loan not found");
    }

    const repaymentModel = LoanRepaymentModel.fromJson(response.data);

    loan.addRepayment(repaymentModel);

    setLoans(prev =>
      prev.map(l => (l.id === Number(loanId) ? loan : l))
    );

    return loan;

  } catch (err) {
    setError(err.message);
    throw err;
  } finally {
    setLoading(false);
  }
};


  const bulkDeleteLoans = async (ids) => {
  setLoading(true);
  try {
    const response = await deleteApi(
      `${ApiMethods.bulkDeleteLoans}`,
      { ids },
      { isToken: true }
    );

    if (!response.isSuccess) {
      throw new Error(response.message);
    }

    setLoans((prev) => prev.filter((s) => !ids.includes(s.id)));
  } finally {
    setLoading(false);
  }
};

const handleDownloadLoansCSV = async () => {
  try {
    setLoading(true);

    let allLoans = [];
    let page = 1;
    let lastPage = 1;

    // 🔁 Fetch ALL pages
    do {
      const response = await getApi(
        ApiMethods.getLoans,
        { page, per_page: 100 },
        { isToken: true },
        navigate
      );

      if (!response.isSuccess) {
        throw new Error(response.message);
      }

      const list = response.data.map((l) => LoanModel.fromJson(l));
      allLoans = [...allLoans, ...list];

      lastPage = response.meta?.last_page || 1;
      page++;

    } while (page <= lastPage);

    if (!allLoans.length) {
      alert("No loans found");
      return;
    }

    // ✅ CSV Headers
    const headers = [
      "Loan No",
      "Lender Name",
      "Borrower Name",
      "Principal Amount",
      "Interest",
      "Total Due",
      "Remaining Balance",
     
      "Status",
      "Date"
    ];

    // ✅ Rows
    const rows = allLoans.map((loan) => [
      loan.loanNo || "",
      loan.lender_name || "",
      loan.borrower_name || "",
      loan.principal || 0,
      loan.interestRate || 0,
      loan.totalDue || 0,
      loan.remainingBalance || 0,
     
      loan.status || "",
      loan.startDate
        ? new Date(loan.startDate).toLocaleDateString()
        : ""
    ]);

    const csvContent =
      [headers, ...rows]
        .map((row) => row.map((val) => `"${val}"`).join(","))
        .join("\n");

    const blob = new Blob([csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = "loans_data.csv";
    link.click();

    URL.revokeObjectURL(url);

  } catch (error) {
    console.error("Loan CSV export failed:", error);
    setError(error.message);
  } finally {
    setLoading(false);
  }
};

  return (
    <LoanContext.Provider value={{
      loans, selectedLoan, loading, error, meta,handleDownloadLoansCSV,
      fetchLoans, createLoan, updateLoan, deleteLoan, addRepayment, bulkDeleteLoans,
      setSelectedLoan, setError
    }}>
      {children}
    </LoanContext.Provider>
  );
};

export const useLoans = () => useContext(LoanContext);