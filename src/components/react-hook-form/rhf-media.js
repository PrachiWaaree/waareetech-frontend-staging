"use client";

import { Controller, useFormContext } from "react-hook-form";
import { useState, useEffect } from "react";
import { POST_REQUEST } from "@/utilities";
import { API_ENDPOINTS } from "@/config";
import "@/components/react-hook-form/upload-media.css";

export const RHFMedia = ({
    name,
    className = "",
    mediaType = "single",
    placeholder = "Choose file",
    onChange: customOnChange,
    ...other
}) => {
    const { control } = useFormContext();
    const [isUploading, setIsUploading] = useState(false);
    const [uploadError, setUploadError] = useState("");
    const [previewFiles, setPreviewFiles] = useState([]);

    const isMultiple = mediaType === "multipal";

    useEffect(() => {
        if (!control?._formValues) return;
        const value = control._formValues[name];

        if (!value) {
            setPreviewFiles([]);
            return;
        }

        if (isMultiple) {
            const paths = value.split(",").map((p) => p.trim());
            setPreviewFiles(paths.map((p) => ({ path: p, name: p })));
        } else {
            setPreviewFiles([{ path: value, name: value }]);
        }
    }, [control?._formValues?.[name]]);

    const uploadFiles = async (files) => {
        const formData = new FormData();

        if (isMultiple) {
            Array.from(files).forEach((file) => {
                formData.append("files[]", file);
            });
        } else {
            formData.append("file", files[0]);
        }

        formData.append("type", mediaType);

        try {
            const response = await POST_REQUEST(
                API_ENDPOINTS["media"],
                formData,
                {},
                { "Content-Type": "multipart/form-data" }
            );
            return response;
        } catch (error) {
            return {
                status: false,
                error: error.message || "Network error during upload",
            };
        }
    };

    const handleFileChange = async (event, field) => {
        const files = event.target.files;

        if (!files || files.length === 0) {
            field.onChange("");
            setPreviewFiles([]);
            if (customOnChange) customOnChange(event);
            return;
        }

        setIsUploading(true);
        setUploadError("");

        try {
            const response = await uploadFiles(files);

            if (response?.status === true) {
                if (isMultiple) {
                    const paths = response.file_paths || [];
                    field.onChange(paths.join(","));
                    setPreviewFiles(
                        paths.map((p, i) => ({
                            path: p,
                            name: files[i]?.name || p,
                        }))
                    );
                } else {
                    const path = response.file_path;
                    field.onChange(path);
                    setPreviewFiles([{ path, name: files[0]?.name || path }]);
                }
            } else {
                setUploadError(response?.message || "Upload failed");
                field.onChange("");
                setPreviewFiles([]);
            }
        } catch (error) {
            setUploadError("Unexpected error during upload");
            field.onChange("");
            setPreviewFiles([]);
        } finally {
            setIsUploading(false);
        }

        if (customOnChange) customOnChange(event);
    };

    const getAcceptAttribute = () => {
        switch (mediaType) {
            case "image":
                return "image/*";
            case "video":
                return "video/*";
            case "audio":
                return "audio/*";
            case "document":
                return ".pdf,.doc,.docx,.txt";
            default:
                return "*/*";
        }
    };

    const renderPreview = () => {
        if (!previewFiles || previewFiles.length === 0) return null;

        return (
            <div className="file-preview">
                {previewFiles.map((fileData, index) => (
                    <div key={index} className="preview-item">
                        {fileData.path.match(/\.(jpg|jpeg|png|gif|webp)$/i) ? (
                            <img
                                src={fileData.path}
                                alt={`Preview ${index + 1}`}
                                className="preview-image"
                                style={{
                                    width: "60px",
                                    height: "60px",
                                    objectFit: "cover",
                                }}
                            />
                        ) : (
                            <div className="file-icon">📄</div>
                        )}

                        <div className="file-info">
                            <span className="file-name">
                                {fileData.name || fileData.path}
                            </span>
                            <span className="file-status">✓ Uploaded</span>
                        </div>
                    </div>
                ))}
            </div>
        );
    };

    const getDisplayText = (value) => {
        if (isUploading) return "Uploading...";
        if (value && value !== "") {
            if (isMultiple) {
                const count = value.split(",").filter(Boolean).length;
                return `${count} file(s) uploaded`;
            } else {
                return "File uploaded";
            }
        }
        return placeholder;
    };

    return (
        <Controller
            name={name}
            control={control}
            render={({ field, fieldState: { error } }) => (
                <div className="input-stack">
                    <div className={`file-upload-wrapper ${className}`}>
                        <input
                            type="file"
                            id={`file-${name}`}
                            className={`file-input ${error ? "error" : ""}`}
                            accept={getAcceptAttribute()}
                            multiple={isMultiple}
                            onChange={(event) => handleFileChange(event, field)}
                            style={{ display: "none" }}
                            disabled={isUploading}
                            {...other}
                        />
                        <label
                            htmlFor={`file-${name}`}
                            className={`file-label form-field ${
                                error ? "error" : ""
                            } ${isUploading ? "uploading" : ""}`}
                        >
                            <span className="file-label-text">
                                {getDisplayText(field.value)}
                            </span>
                            <span className="file-button">
                                {isUploading ? "Uploading..." : "Browse"}
                            </span>
                        </label>

                        {!isUploading && renderPreview()}

                        {isUploading && (
                            <div className="upload-progress">
                                <div className="progress-bar">
                                    <div className="progress-fill"></div>
                                </div>
                                <span className="progress-text">
                                    Uploading files...
                                </span>
                            </div>
                        )}
                    </div>

                    {uploadError && (
                        <div className="error-message upload-error">
                            {uploadError}
                        </div>
                    )}

                    {error?.message && (
                        <div className="error-message">{error.message}</div>
                    )}
                </div>
            )}
        />
    );
};
