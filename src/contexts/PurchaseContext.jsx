import React, { createContext, useContext, useState } from "react";

import { ApiMethods } from "../services/api_methods";
import { PurchaseModel } from "../models/PurchaseModel";
import { useNavigate } from "react-router-dom";
import { useApiServices } from "../hooks/useApiServices";

const PurchaseContext = createContext();

export const PurchaseProvider = ({ children }) => {
  const [purchases, setPurchases] = useState([]);
  const [selectedPurchase, setSelectedPurchase] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const {getApi,putApi,patchApi,deleteApi,postApi} =useApiServices()

  const [meta, setMeta] = useState({
    current_page: 1,
    per_page: 10,
    total: 0,
    last_page: 1,
  });

  // 🔹 Fetch purchases
  const fetchPurchases = async ({ search = "", page = 1 } = {}) => {
    setLoading(true);
    setError("");

    try {
      const response = await getApi(
        ApiMethods.getPurchases,
        { search, page, per_page: 10 },
        { isToken: true },
        navigate
      );

      if (!response.isSuccess) {
        throw new Error(response.message || "Failed to fetch purchases");
      }

      const list = response.data.map((p) => PurchaseModel.fromJson(p));
      setPurchases(list);

      if (response.meta) setMeta(response.meta);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // 🔹 Create purchase
  const createPurchase = async (purchaseData) => {
    setLoading(true);
    setError("");

    try {
      const purchaseModel = new PurchaseModel({
        product_name: purchaseData.productName,
        price: Number(purchaseData.price),
        amount: Number(purchaseData.amount),
        shipping: Number(purchaseData.shipping),
      });

      const response = await postApi(
        ApiMethods.createPurchase,
        purchaseModel.toJson(),
        { isToken: true }
      );

      if (!response.isSuccess) {
        throw new Error(response.message || "Create failed");
      }

      const newPurchase = PurchaseModel.fromJson(response.data);
      setPurchases((prev) => [newPurchase, ...prev]);

      return newPurchase;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };



  const updatePurchase = async (id, purchaseModel) => {
  setLoading(true);
  setError("");

  try {
    const response = await putApi(
      `${ApiMethods.updatePurchase}/${id}`,
      purchaseModel.toJson(),
      { isToken: true }
    );

    if (!response.isSuccess) {
      throw new Error(response.message || "Update failed");
    }

    const updated = PurchaseModel.fromJson(response.data);

    setPurchases((prev) =>
      prev.map((p) => (p.id === parseInt(id) ? updated : p))
    );

    return updated;
  } catch (err) {
    setError(err.message);
    throw err;
  } finally {
    setLoading(false);
  }
};

  // 🔹 Delete
  const deletePurchase = async (id) => {
    setLoading(true);
    setError("");

    try {
      const response = await deleteApi(
        `${ApiMethods.deletePurchase}/${id}`,
        {},
        { isToken: true }
      );

      if (!response.isSuccess) {
        throw new Error(response.message || "Delete failed");
      }

      setPurchases((prev) => prev.filter((p) => p.id !== id));
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };


  const handleDownloadCSV = async () => {
  try {
    setLoading(true);

    let allPurchases = [];
    let page = 1;
    let lastPage = 1;

    // 🔁 Fetch ALL pages
    do {
      const response = await getApi(
        ApiMethods.getPurchases,
        { page, per_page: 100 }, // increase limit
        { isToken: true },
        navigate
      );

      if (!response.isSuccess) {
        throw new Error(response.message);
      }

      const list = response.data.map((p) => PurchaseModel.fromJson(p));
      allPurchases = [...allPurchases, ...list];

      lastPage = response.meta?.last_page || 1;
      page++;

    } while (page <= lastPage);

    if (!allPurchases.length) {
      alert("No purchases to export");
      return;
    }

    // ✅ Headers
    const headers = [
      "Purchase No",
      "Product",
      "Price",
      "Quantity",
      "Shipping",
      "Total",
      "Date"
    ];

    // ✅ Rows
    const rows = allPurchases.map((p) => [
      p.purchase_no,
      p.productName,
      p.price,
      p.amount,
      p.shipping,
      p.total,
      new Date(p.createdAt).toLocaleDateString()
    ]);

    // ✅ Convert to CSV
    const csvContent =
      [headers, ...rows]
        .map((row) => row.map((val) => `"${val}"`).join(","))
        .join("\n");

    // ✅ Download
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = "purchases_data.csv";
    link.click();

  } catch (error) {
    console.error("CSV download failed:", error);
  } finally {
    setLoading(false);
  }
};

  return (
    <PurchaseContext.Provider
      value={{
        purchases,
        selectedPurchase,
        loading,
        error,
        meta,
        fetchPurchases,
        createPurchase,
        updatePurchase,
        deletePurchase,
        handleDownloadCSV,
        setSelectedPurchase,
        setError,
      }}
    >
      {children}
    </PurchaseContext.Provider>
  );
};

export const usePurchases = () => useContext(PurchaseContext);