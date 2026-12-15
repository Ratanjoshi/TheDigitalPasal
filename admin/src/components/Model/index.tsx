import React, { ReactNode } from "react";
import Modal from "@/components/Modal";

interface ModelProps {
  title?: string | ReactNode;
  children: ReactNode;
  isOpen: boolean;
  onClose: () => void;
}

const Model: React.FC<ModelProps> = ({ title, children, isOpen, onClose }) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} size="medium">
      {children}
    </Modal>
  );
};

export default Model;
