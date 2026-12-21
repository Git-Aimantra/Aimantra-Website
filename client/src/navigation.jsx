"use client";

import { forwardRef, useCallback } from "react";
import {
  useLocation as useRRLocation,
  useNavigate as useRRNavigate,
  Link as RRLink,
} from "react-router-dom";

export function useLocation() {
  const loc = useRRLocation();
  return {
    pathname: loc.pathname,
    hash: loc.hash,
    search: loc.search,
    state: loc.state,
    key: loc.key,
  };
}

export function useNavigate() {
  const navigate = useRRNavigate();
  return useCallback(
    (to, options) => {
      if (typeof to === "number") {
        navigate(to);
        return;
      }
      const href =
        typeof to === "string"
          ? to
          : `${to?.pathname || "/"}${to?.search || ""}${to?.hash || ""}`;
      navigate(href, { replace: options?.replace });
    },
    [navigate]
  );
}

function destination(to, href) {
  if (href) return href;
  if (typeof to === "string") return to;
  if (to && typeof to === "object") {
    return `${to.pathname || "/"}${to.search || ""}${to.hash || ""}`;
  }
  return "/";
}

export const Link = forwardRef(function Link({ to, href, replace, ...rest }, ref) {
  const dest = destination(to, href);
  if (/^(https?:|mailto:|tel:)/i.test(dest)) {
    return <a ref={ref} href={dest} {...rest} />;
  }
  return <RRLink ref={ref} to={dest} replace={replace} {...rest} />;
});
