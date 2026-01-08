import { useEffect, useRef } from 'react';

function parseHtmlString(htmlString) {
  const parser = new DOMParser();
  const doc = parser.parseFromString(htmlString, 'text/html');
  return Array.from(doc.body.childNodes);
}

const HtmlRenderer = ({ htmlContent }: { htmlContent: string }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const parsedElements = parseHtmlString(htmlContent);

    containerRef.current?.childNodes.forEach((child) => {
      containerRef.current?.removeChild(child);
    });

    parsedElements.forEach((element) => {
      containerRef?.current?.appendChild(element.cloneNode(true));
    });
  }, [htmlContent]);

  return <div ref={containerRef} />;
};

export default HtmlRenderer;
