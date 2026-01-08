import { Theme } from 'config/theme';
import { lighten } from 'polished';
import styled from 'styled-components';

export const DownloadableArea = styled.div`
  border-radius: ${Theme.SecondaryRadius};
  width: 100%;
  background: #fff;
  display: none;

  @media print {
    width: 100%;
    display: block;

    @page {
      margin: 1.5cm 1cm;
    }

    margin: 50px auto;
  }
`;

export const Header = styled.div`
  width: 100%;
  padding: 10px 0;
`;

export const ReportTable = styled.table<{ verticalAlign?: string }>`
  border-collapse: collapse;
  border-spacing: 0 0;
  width: 100%;

  & > thead {
    border-top-width: 1px;
    & > tr {
      background-color: #ffffff;
      & > th {
        border: 1px solid ${lighten(0.2, Theme.PrimaryGrey)};
        font-weight: 600;
        font-size: 12px;
        color: #000000;
        text-align: left;
        padding: 4px 8px;
      }
    }
  }

  & > tbody {
    & > tr {
      background-color: #ffffff;
      & > td {
        border: 1px solid ${lighten(0.2, Theme.PrimaryGrey)};
        font-weight: 200;
        font-size: 12px;
        color: #000000;
        vertical-align: ${(props) => (props.verticalAlign ? props.verticalAlign : 'middle')};
        padding: 4px 8px;
      }
    }
  }
`;
