"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, ShoppingBag } from "lucide-react";

export const ADD_TO_CART_EVENT = "simplysite:add-to-cart";

export interface AddToCartDetail {
  productId: string;
  quantity: number;
}

/** Emits a window event that the storefront cart drawer subscribes to. */
export function AddToCartButton({
  productId,
  label,
  className,
}: {
  productId: string;
  label: string;
  className?: string;
}) {
  const [added, setAdded] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  function handleClick() {
    window.dispatchEvent(
      new CustomEvent<AddToCartDetail>(ADD_TO_CART_EVENT, { detail: { productId, quantity: 1 } }),
    );
    setAdded(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setAdded(false), 1600);
  }

  return (
    <button type="button" onClick={handleClick} className={className} aria-live="polite">
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={added ? "added" : "idle"}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.15 }}
          className="inline-flex items-center gap-2"
        >
          {added ? <Check aria-hidden="true" className="size-4" /> : <ShoppingBag aria-hidden="true" className="size-4" />}
          {added ? "Added" : label}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}
