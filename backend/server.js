const express = require("express");
const fs = require("fs");
const path = require("path");
const cors = require("cors");
const mindee = require("mindee");
const db = require("./db");
require("dotenv").config();
const Invoice = require("./model/Invoice");
const app = express();
const mongoose = require("mongoose");
const { CohereClientV2 } = require('cohere-ai');

const cohere = new CohereClientV2({
  token: process.env.COHERE_API_KEY,
});





// Set up CORS
app.use(cors());

app.use(express.json());

// Directory to store temporary file chunks
const uploadDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir);
}

// Global variable to hold a client instance.
const mindeeClient = new mindee.ClientV2({
  apiKey: process.env.MINDEE_API_KEY,
});

// Set inference parameters for the Mindee API.
const inferenceParams = {
  modelId: process.env.MODEL_ID,
  rag: false,
};

/**
 * Extracts invoice data from a file using the Mindee API's polling method.
 * @param {string} filePath - The path to the file to process.
 * @returns {Promise<object>} A promise that resolves with the extracted invoice data.
 */
async function extractInvoiceData(filePath) {
  try {
    // Create input source for the file
    const inputSource = new mindee.PathInput({ inputPath: filePath });

    // Enqueue and get the inference result (await the Promise!)
    const response = await mindeeClient.enqueueAndGetInference(
      inputSource,
      inferenceParams
    );

    // Access the parsed document

    const doc = response.inference.result.fields;

    // Build JSON response
    const invoiceData = {
      invoiceNumber: doc.get("invoice_number")?.value || null,
      invoiceDate: doc.get("date")?.value || null,
      customerName: doc.get("customer_name")?.value || null,
      totalAmount: doc.get("total_amount")?.value || null,
    };

    return invoiceData;
  } catch (err) {
    console.error("Error extracting invoice:", err.message);
    return { error: err.message };
  }
}

/**
 * Endpoint for handling file uploads in chunks.
 * Once the last chunk is received, it triggers Mindee processing.
 */
app.post("/upload", (req, res) => {
  const fileName = req.headers["x-file-name"];
  const isLast = req.headers["x-last-chunk"] === "true";
  const filePath = path.join(uploadDir, fileName);

  const writeStream = fs.createWriteStream(filePath, { flags: "a" });

  req.pipe(writeStream);

  writeStream.on("finish", async () => {
    if (isLast) {
      console.log(`Upload complete for ${fileName}. Now processing...`);
      try {
        // Process the complete file with Mindee.
        const invoiceData = await extractInvoiceData(filePath);

        // Send a success response with the extracted data.
        res.json({
          message: "File uploaded and processed successfully!",
          data: invoiceData,
        });

        // Clean up the temporary file to save disk space.
        fs.unlink(filePath, (err) => {
          if (err) console.error("Error deleting temporary file:", err);
          else console.log(`Temporary file ${fileName} deleted.`);
        });
      } catch (err) {
        console.error("Processing failed:", err);
        res.status(500).json({
          error: "Processing failed",
          details: err.message,
        });
      }
    } else {
      // Respond to acknowledge a chunk was received.
      res.json({ message: "Chunk received." });
    }
  });

  writeStream.on("error", (err) => {
    console.error("Upload failed:", err);
    res.status(500).json({
      error: "Upload failed",
      details: err.message,
    });
  });
});

app.post("/save", async (req, res) => {
  try {
    const { invoiceNumber, invoiceDate, customerName, totalAmount } = req.body;

    // Check if an invoice with the same number already exists
    const existingInvoice = await Invoice.findOne({
      invoiceNumber: invoiceNumber,
    });

    if (existingInvoice) {
      // If a duplicate is found, use its _id and send a success message
      const invoiceId = existingInvoice._id;
      return res.status(200).json({
        // Using status 200 (OK) to indicate no new resource was created
        message: "Invoice already exists. Using existing document.",
        key: {
          _id: invoiceId,
        },
      });
    }

    // If no duplicate is found, create and save a new invoice
    const invoice = new Invoice({
      invoiceNumber,
      invoiceDate,
      customerName,
      totalAmount,
    });

    const savedInvoice = await invoice.save();
    const invoiceId = savedInvoice._id;

    // Send the JSON response with the new document's _id
    res.status(201).json({
      message: "Invoice saved successfully",
      key: {
        _id: invoiceId,
      },
    });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ message: "Error saving invoice", error: error.message });
  }
});

app.post("/summary", async (req, res) => {
  try {
    const { key } = req.body;

    if (!key || !key._id) {
      return res.status(400).json({ error: "Missing or invalid key._id in request body." });
    }

    // Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(key._id)) {
      return res.status(400).json({ error: "Invalid ObjectId format." });
    }

    const objectId = new mongoose.Types.ObjectId(key._id);

    const invoice = await Invoice.findById(objectId);
    if (!invoice) {
      return res.status(404).json({ error: "Invoice not found." });
    }

    // Create AI prompt
    const prompt = `
Generate a concise, professional one-sentence summary of this invoice:
- Invoice Number: ${invoice.invoiceNumber}
- Date: ${invoice.invoiceDate}
- Customer: ${invoice.customerName}
- Total Amount: ${invoice.totalAmount}

The summary must mention all key details in one clear sentence.`;

    // Call Cohere AI
    const result = await cohere.chat({
      model: "command-a-03-2025",
      messages: [{ role: "user", content: prompt }],
    });

    // Extract AI response content safely
    const aiResponse = result?.message?.content?.[0]?.text || "No summary generated.";

    res.json({
      success: true,
      summary: aiResponse,
    });
  } catch (error) {
    console.error("Error generating invoice summary:", error);
    res.status(500).json({ error: "Internal server error.", details: error.message });
  }
});

const port = process.env.PORT;
app.listen(port, () => console.log(`Server running on port ${port}`));
