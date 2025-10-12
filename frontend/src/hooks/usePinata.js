import { useState } from "react";
import axios from "axios";

const API_URL = "http://localhost:3001";

export const usePinata = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [ipfsHash, setIpfsHash] = useState(null);
  const [metadataHash, setMetadataHash] = useState(null);

  const uploadToPinata = async (file, metadata) => {
    setLoading(true);
    setError(null);

    try {
      // Create FormData
      const formData = new FormData();
      formData.append("file", file);
      formData.append("title", metadata.title);
      formData.append("description", metadata.description);
      formData.append("creator", metadata.creator || "");
      formData.append("licenseType", metadata.licenseType || "0");

      // Upload to backend
      const response = await axios.post(`${API_URL}/api/upload`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      if (response.data.success) {
        setIpfsHash(response.data.data.ipfsHash);
        setMetadataHash(response.data.data.metadataHash);
        return response.data.data;
      } else {
        throw new Error(response.data.error || "Upload failed");
      }
    } catch (err) {
      const errorMessage =
        err.response?.data?.error || err.message || "Failed to upload to IPFS";
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return {
    uploadToPinata,
    loading,
    error,
    ipfsHash,
    metadataHash,
  };
};
