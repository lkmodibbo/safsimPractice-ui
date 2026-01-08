import styled from 'styled-components';

export const Invoice = styled.div`
  width: 100%;
  height: 100%;
  max-height: 100%;
  margin: 0 auto;
  padding: 10px;
  box-sizing: border-box;
  background-color: #fff;
  border-radius: 5px;
  border: 1px solid #d1d1d1;

  & .header {
    background-color: #fff;
    padding: 0.3rem;
    font-size: 0.8rem;
    font-weight: 600;
    border-radius: 5px 5px 0 0;
  }

  & .body {
    flex-grow: 1;
    background-color: #fff;
    padding: 0.5rem;
    font-size: 0.75rem;
    line-height: 1.1;
    overflow: hidden;
  }

  & .invoice_item_wrapper {
    margin: 10px auto;
    width: 85%;
    padding: 20px 0;

    @media (max-width: 480px) {
      padding: 10px 0;
      width: 95%;
    }
  }

  table {
    width: 100%;
    border-collapse: collapse;
    font-size: 0.75rem;
    margin: 0;
    word-wrap: break-word;
  }

  th,
  td {
    padding: 1px;
    text-align: left;
    border-bottom: 1px solid #ddd;
  }

  th {
    text-transform: uppercase;
    font-size: 10px;
    font-weight: 600;
  }
  th:last-child {
    text-align: right;
  }
  @media print {
    @page {
      size: 100mm auto portrait;
      margin: 10px;
      orientation: portrait;
    }

    & {
      width: 100mm !important;
      height: auto !important;
      transform: scale(0.95);
      transform-origin: top left;
      overflow: hidden;
    }
  }
`;
