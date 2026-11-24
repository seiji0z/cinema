import { useEffect } from "react";

/**
 * Sets the document title and restores the previous title on unmount.
 * @param {string} title
 */
export function useDocumentTitle(title) {
  useEffect(() => {
    const prevTitle = document.title;
    document.title = title ? `${title} | SM Cinema` : "SM Cinema";
    return () => {
      document.title = prevTitle;
    };
  }, [title]);
}

export default useDocumentTitle;
