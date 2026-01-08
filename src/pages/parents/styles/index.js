import { Theme } from 'config/theme';
import { darken, transparentize } from 'polished';
import PropTypes from 'prop-types';
import styled, { css } from 'styled-components';

export const CandidateBubble = styled.div`
  display: inline-grid;
  grid-template-columns: ${(props) => (props.size * 4) / 6}px auto;
  align-items: center;
  grid-gap: ${(props) => props.size / 4}px;
  background: ${(props) => transparentize(0.9, darken(0.2, props.color))};
  border: 1px solid ${(props) => props.theme.PrimaryFade};
  padding: ${(props) => props.size / 6}px ${(props) => props.size / 2}px
    ${(props) => props.size / 6}px ${(props) => props.size / 6}px;
  height: ${(props) => props.size}px;
  border-radius: ${(props) => props.size / 2}px;
  cursor: pointer;
  transition: ${(props) => props.theme.PrimaryTransition};
  margin: 0 10px;
  &:first-child {
    margin-left: 0;
  }
  &:last-child {
    margin-right: 0;
  }

  @media print {
    display: none;
  }

  &:before {
    content: '';
    border-radius: 50%;
    height: ${(props) => ((props.size - 2) * 4) / 6}px;
    width: ${(props) => ((props.size - 2) * 4) / 6}px;
    display: block;
    background-image: url(${(props) => props.src});
    background-position: center;
    background-size: contain;
    background-color: #fff;
  }
  &:after {
    display: block;
    content: '${(props) => props.label}';
  }
  ${(props) =>
    props.active &&
    css`
      border: 1px solid ${(props) => props.color};
      background: #fff;
      ${(props) => props.theme.Elevate.high}
    `}
`;

CandidateBubble.defaultProps = {
  size: 50,
  color: Theme.PrimaryColor,
};

CandidateBubble.propTypes = {
  src: PropTypes.string,
  label: PropTypes.string,
  size: PropTypes.number,
  color: PropTypes.string,
  active: PropTypes.bool,
};

export const ResultPaper = styled.div`
  background: #fff;
  border-radius: 10px;
  ${(props) => props.theme.Elevate.fader};
  overflow: hidden;
  margin-top: 10px;

  @media print {
    box-shadow: none;
    border-radius: none;
  }
  & .school-info {
    display: grid;
    grid-template-columns: auto max-content;
    align-items: flex-end;
    & .school-info-left img {
      max-height: 80px;
      display: block;
      margin-bottom: 10px;
    }
    & .school-info-right {
      text-align: right;
    }
  }
  & .paper {
    background: #fffaf4;
    padding: 30px;
    border-top: 1px dashed rgba(0, 0, 0, 0.1);
    @media screen and (max-width: 480px) {
      padding: 15px;
    }
    @media print {
      background: none;
    }

    & .paper-details {
      display: grid;
      grid-template-columns: 1fr 1fr 1fr 1fr 1fr;
      padding-bottom: 30px;
      @media screen and (max-width: 480px) {
        padding: 15px;
      }
    }
  }

  & .paper-alt {
    background: #f2f2f2;
    padding: 30px;
    border-top: 1px dashed rgba(0, 0, 0, 0.1);
    @media screen and (max-width: 480px) {
      padding: 15px;
    }
    @media print {
      background: none;
    }

    & .paper-alt-details {
      display: grid;
      grid-template-columns: 1fr 1fr 1fr 1fr 1fr;
      padding-bottom: 30px;
      @media screen and (max-width: 480px) {
        padding: 15px;
      }
    }
  }
`;

export const StyledFragment = styled.div`
  @media print {
    display: none;
  }
`;
