import axios from "axios";
import { useState } from "react";

export default function Form({ data }) {
  const [formData, setFormData] = useState({
    invoiceNumber: data?.invoiceNumber || "",
    invoiceDate: data?.invoiceDate || "",
    customerName: data?.customerName || "",
    totalAmount: data?.totalAmount || "",
  });

  const [errors, setErrors] = useState({});
  const [savedKey, setSavedKey] = useState(null);

  const validate = () => {
    let newErrors = {};

    if (!formData.invoiceNumber.trim()) {
      newErrors.invoiceNumber = "Invoice Number is required";
    }

    if (!formData.invoiceDate) {
      newErrors.invoiceDate = "Invoice Date is required";
    }

    if (!formData.customerName.trim()) {
      newErrors.customerName = "Customer Name is required";
    }

    if (!formData.totalAmount) {
      newErrors.totalAmount = "Total Amount is required";
    } else if (isNaN(formData.totalAmount) || formData.totalAmount <= 0) {
      newErrors.totalAmount = "Enter a valid amount greater than 0";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validate()) return;

    try {
      const res = await axios.post(
        `${import.meta.env.VITE_API_URL}/save`,
        formData
      );

      if (res.status === 201 || res.status === 200) {
        if (res.status === 201) {
          alert("Invoice saved successfully!");
        }
        if (res.status === 200) {
          alert("Invoice data already exists!");
        }

        setFormData({
          invoiceNumber: "",
          invoiceDate: "",
          customerName: "",
          totalAmount: "",
        });
        setSavedKey(res.data.key);
      } else {
        alert("Failed to save invoice");
      }
    } catch (error) {
      console.error("Error:", error);
      alert("Failed to save invoice. Please check the console for details.");
    }
  };

  const fetchSummary = async () => {
    try {
      const res = await axios.post(`${import.meta.env.VITE_API_URL}/summary`, {
        key: savedKey,
      });
      console.log("Summary:", res.data);
      alert(`Summary: ${res.data.summary}`);
    } catch (err) {
      console.error("Error fetching summary:", err);
      alert("Error occured! Please Try Again!");
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-md mx-auto bg-white text-black p-6 rounded-2xl shadow-md space-y-4"
    >
      <h2 className="text-2xl font-bold mb-4">Upload Invoice</h2>

      <div>
        <label className="block mb-1 font-medium">Invoice Number</label>
        <input
          type="text"
          name="invoiceNumber"
          value={formData.invoiceNumber}
          onChange={handleChange}
          className="w-full p-2 rounded-lg bg-gray-100 border border-gray-300 focus:ring-2 focus:ring-black"
        />
        {errors.invoiceNumber && (
          <p className="text-red-500 text-sm mt-1">{errors.invoiceNumber}</p>
        )}
      </div>

      <div>
        <label className="block mb-1 font-medium">Invoice Date</label>
        <input
          type="date"
          name="invoiceDate"
          value={formData.invoiceDate}
          onChange={handleChange}
          className="w-full p-2 rounded-lg bg-gray-100 border border-gray-300 focus:ring-2 focus:ring-black"
        />
        {errors.invoiceDate && (
          <p className="text-red-500 text-sm mt-1">{errors.invoiceDate}</p>
        )}
      </div>

      <div>
        <label className="block mb-1 font-medium">Customer Name</label>
        <input
          type="text"
          name="customerName"
          value={formData.customerName}
          onChange={handleChange}
          className="w-full p-2 rounded-lg bg-gray-100 border border-gray-300 focus:ring-2 focus:ring-black"
        />
        {errors.customerName && (
          <p className="text-red-500 text-sm mt-1">{errors.customerName}</p>
        )}
      </div>

      <div>
        <label className="block mb-1 font-medium">Total Amount</label>
        <input
          type="number"
          name="totalAmount"
          value={formData.totalAmount}
          onChange={handleChange}
          className="w-full p-2 rounded-lg bg-gray-100 border border-gray-300 focus:ring-2 focus:ring-black"
        />
        {errors.totalAmount && (
          <p className="text-red-500 text-sm mt-1">{errors.totalAmount}</p>
        )}
      </div>

      <button
        type="submit"
        className="w-full bg-black hover:bg-gray-800 text-white p-2 rounded-lg font-semibold"
      >
        Save Invoice
      </button>

      {/* Render Summary button only after successful save */}
      {savedKey && (
        <button
          type="button"
          onClick={fetchSummary}
          className="w-full bg-black hover:bg-gray-800 text-white p-2 rounded-lg font-semibold"
        >
          Get Summary
        </button>
      )}
    </form>
  );
}
