import { useState } from "react";
import FileUpload from "./FileUpload";
import Form from "./Form";

function App() {
  const [uploadedData, setUploadedData] = useState(null);

  return (
    <div className="p-4">
      {!uploadedData ? (
        <FileUpload onUploadComplete={setUploadedData} />
      ) : (
        <Form data={uploadedData} />
      )}
    </div>
  );
}

export default App;