import { Icon } from "@iconify/react";
import { AnimatePresence, motion } from "framer-motion";
import { useRef, useState } from "react";
import T from "../../../i18n/T";

export const ImageUploadComponent = ({
  onImageUpload,
  onImagePreview,
  maxFileSize = 5 * 1024 * 1024,
  accept = "image/*",
  uploadText = "Click Here To Upload Event Image",
  progressBarColor = "green-bg",
}) => {
  const [fileName, setFileName] = useState("");
  const [progress, setProgress] = useState(0);
  const [fileSize, setFileSize] = useState(0);
  const [error, setError] = useState("");
  const fileInputRef = useRef(null);

  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    // Validate file size
    if (file.size > maxFileSize) {
      setError(`File size exceeds ${formatFileSize(maxFileSize)} limit`);
      return;
    }

    setError("");
    setFileName(file.name);
    setFileSize(file.size);

    // Simulate upload progress
    let currentProgress = 0;
    const interval = setInterval(() => {
      currentProgress += 10;
      setProgress(currentProgress);

      if (currentProgress >= 100) {
        clearInterval(interval);
        onImageUpload?.(file);
      }
    }, 200);

    // Generate preview URL
    const reader = new FileReader();
    reader.onload = (e) => {
      onImagePreview?.(e.target.result);
    };
    reader.readAsDataURL(file);
  };

  const handleClick = () => {
    fileInputRef.current.click();
  };

  const handleCancel = () => {
    setFileName("");
    setProgress(0);
    setFileSize(0);
    setError("");
    fileInputRef.current.value = "";
    onImagePreview?.(null); // Clear preview
  };

  const formatFileSize = (bytes) => {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1048576) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / 1048576).toFixed(1) + " MB";
  };

  return (
    <div className="image-input-container">
      <label htmlFor="eventImage" className="font-size-sm">
        <T>Event Image (optional)</T>
      </label>
      <div className="custom-image-input-container" onClick={handleClick}>
        <div className="d-flex flex-column justify-content-center align-items-center gap-2 w-100  rounded">
          <Icon icon="mage:image-plus" style={{ fontSize: "2rem" }} />
          <span className="font-size-sm">{uploadText}</span>
          <input
            type="file"
            id="eventImage"
            ref={fileInputRef}
            accept={accept}
            className="d-none"
            onChange={handleFileChange}
          />
        </div>
      </div>
      {error && (
        <motion.div
          className="text-danger font-size-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
        >
          {error}
        </motion.div>
      )}
      <AnimatePresence>
        {fileName && !error && (
          <motion.div
            className="d-flex flex-row align-items-center"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.3 }}
          >
            <div className="d-flex flex-column w-100">
              <span className="font-size-sm fw-medium text-capitalize">
                {fileName}
              </span>
              <div className="progress">
                <motion.div
                  className={`progress-bar ${progressBarColor}`}
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.2, ease: "easeOut" }}
                ></motion.div>
              </div>
              <div className="d-flex flex-row align-items-center justify-content-between">
                <span className="font-size-sm text-success"><T>Looks Good</T></span>
                <motion.div
                  className="d-flex flex-row align-items-center gap-1 font-size-sm"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.1, duration: 0.3 }}
                >
                  <span>{formatFileSize(fileSize)}</span>
                  <Icon icon="ph:line-vertical" />
                  <span>{progress}%</span>
                </motion.div>
              </div>
            </div>
            <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
              <button
                style={{
                  border: "none",
                  background: "transparent",
                  fontSize: "0.8rem",
                  textAlign: "center",
                  outline: "none",
                }}
                onClick={handleCancel}
              >
                <Icon
                  icon="material-symbols-light:cancel-outline"
                  className="fs-6"
                />
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
