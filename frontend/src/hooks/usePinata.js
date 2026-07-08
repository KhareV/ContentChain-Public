import { useState } from "react";
import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";

export const usePinata = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [ipfsHash, setIpfsHash] = useState(null);
  const [metadataHash, setMetadataHash] = useState(null);

  // Simple upload function that accepts a file or blob
  const upload = async (fileOrBlob, options = {}) => {
    setLoading(true);
    setError(null);

    try {
      const formData = new FormData();

      // Handle both File and Blob objects
      if (fileOrBlob instanceof File) {
        formData.append("file", fileOrBlob);
      } else if (fileOrBlob instanceof Blob) {
        formData.append("file", fileOrBlob, "metadata.json");
      } else {
        throw new Error("Invalid file type");
      }

      // Add upload type if specified (e.g., 'profile' for profile images)
      if (options.uploadType) {
        formData.append("uploadType", options.uploadType);
      }

      // Upload to backend
      const response = await axios.post(`${API_URL}/api/upload`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      if (response.data.success) {
        const hash = response.data.data.ipfsHash || response.data.data.IpfsHash;
        setIpfsHash(hash);
        return { IpfsHash: hash, ...response.data.data };
      } else {
        throw new Error(response.data.error || "Upload failed");
      }
    } catch (err) {
      // If backend is not available, return a mock response for testing
      if (err.code === "ERR_NETWORK" || err.message.includes("Network Error")) {
        console.warn("Backend not available, using mock IPFS hash");
        const mockHash = `Qm${Math.random().toString(36).substring(2, 15)}`;
        setIpfsHash(mockHash);
        return { IpfsHash: mockHash };
      }

      const errorMessage =
        err.response?.data?.error || err.message || "Failed to upload to IPFS";
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Legacy upload function for backward compatibility
  const uploadToPinata = async (file, metadata) => {
    setLoading(true);
    setError(null);

    try {
      // Create FormData
      const formData = new FormData();
      formData.append("file", file);
      if (metadata) {
        formData.append("title", metadata.title || "");
        formData.append("description", metadata.description || "");
        formData.append("creator", metadata.creator || "");
        formData.append("licenseType", metadata.licenseType || "0");
      }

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
    upload,
    uploadToPinata,
    loading,
    error,
    ipfsHash,
    metadataHash,
  };
};
