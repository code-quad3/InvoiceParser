# InvoiceParser

An application where users can upload invoices, edit them, and generate AI-powered summaries.

---

## **Tech Stack**
- **Frontend:** React, TailwindCSS  
- **Backend:** Node.js, Express  
- **APIs:** 
  - [Cohere](https://cohere.ai) for generating summaries
  - [Mindee](https://mindee.com) for invoice processing  
- **ORM:** Mongoose  
- **Database:** MongoDB (Atlas)

---

## **Endpoints**

### **POST `/upload`**
- **Description:**  
  Users upload an invoice file.  
  The file is processed using **Mindee API**, and a mapped JSON response is returned.

---

### **POST `/save`**
- **Description:**  
  Receives the edited form fields from the user.  
  Updates the **Invoice Schema** with the provided fields.  
  Returns a unique key (`_id`) for future fetching.

---

### **POST `/summary`**
- **Description:**  
  Accepts a unique key (`_id`).  
  Fetches the MongoDB entry by key.  
  Creates a prompt with invoice fields and sends it to **Cohere API** to generate a summary.  
  Returns the AI-generated summary.

---

## **Setup & Installation**

### **Backend**
```bash
cd backend
npm install
node server.js
```


### **frontend**
```bash
cd frontend
npm install
npm run dev
```




