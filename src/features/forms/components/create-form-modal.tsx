"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";

interface CreateFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreated?: (form: { id: string; title: string }) => void;
}

/**
 * Legacy modal shim: redirects to the unified 3-step /forms/new flow
 * so there is only a single form-creation path in the app.
 */
export function CreateFormModal({
  isOpen,
  onClose,
}: CreateFormModalProps) {
  const router = useRouter();

  useEffect(() => {
    if (isOpen) {
      onClose();
      router.push("/forms/new");
    }
  }, [isOpen, onClose, router]);

  return null;
}
