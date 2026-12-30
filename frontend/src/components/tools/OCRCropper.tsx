"use client";

import React from "react";
import Cropper from "react-cropper";
import "cropperjs/dist/cropper.css";

interface OCRCropperProps {
  src: string;
  cropperRef: React.RefObject<HTMLImageElement | null>;
}

export const OCRCropper: React.FC<OCRCropperProps> = ({ src, cropperRef }) => {
  return (
    <Cropper
      key={src}
      src={src}
      style={{ height: "100%", width: "100%" }}
      initialAspectRatio={NaN}
      guides={true}
      ref={cropperRef}
      viewMode={1}
      dragMode="crop"
      autoCropArea={0.8}
      background={false}
      zoomable={true}
    />
  );
};
