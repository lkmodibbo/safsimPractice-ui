import { useRef } from 'react';
import { useReactToPrint } from 'react-to-print';

const usePdfDownload = (documentTitle?: string) => {
  const componentRef = useRef(null);

  const downloadPdf = useReactToPrint({
    content: () => componentRef.current,
    documentTitle: documentTitle || 'Transcript',
  });

  return {
    componentRef,
    downloadPdf,
  };
};

export default usePdfDownload;
