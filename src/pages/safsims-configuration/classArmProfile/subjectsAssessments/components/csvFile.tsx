import { Theme } from 'config/theme';

import styled, { css } from 'styled-components';

const FileWrapper = styled.div`
  position: relative;
  padding: 15px;
  width: 100%;
  height: 100%;
  display: block;
  text-align: center;
  border-radius: ${Theme.SecondaryRadius};
  border: 1px dashed ${Theme.PrimaryGrey};
  ${(props) =>
    props.noBorder &&
    css`
      border: none;
    `}
  margin-bottom: 20px;

  & .inputfile {
    width: 100%;
    height: calc(100% - 20px);
    opacity: 0;
    overflow: hidden;
    position: absolute;
    z-index: 1;
    border: none;
    box-shadow: none;
    outline: transparent;
    cursor: pointer;

    &:focus {
      outline: none;
      border: none;
      box-shadow: none;
      outline: transparent;
    }

    &:active {
      border: none;
      box-shadow: none;
      outline: transparent;
    }

    & + label {
      max-width: 80%;
      font-size: 0.8rem;
      font-weight: 400;
      text-overflow: ellipsis;
      white-space: nowrap;
      cursor: pointer;
      display: inline-block;
      overflow: hidden;
      padding: 0.625rem 1.25rem;
      outline: transparent;

      &:focus,
      &:active {
        outline: none;
        border: none;
        box-shadow: none;
      }

      & figure {
        width: 80px;
        height: 80px;
        border: 1px dashed ${Theme.PrimaryGrey};
        border-radius: 100%;
        display: flex;
        align-items: center;
        justify-content: center;
        position: relative;
        padding: 20px;
        margin: 0 auto 20px;

        &::after,
        ::before {
          width: 0;
          height: 0;
          content: '';
          position: absolute;
          top: 0;
          right: 0;
        }

        & svg {
          width: 2em;
          height: 2em;
          vertical-align: middle;
          fill: ${Theme.PrimaryGrey};
          margin-top: -0.25em;
          /* 4px */
          margin-right: 0.25em;
          /* 4px */
        }
      }

      & p {
        font-weight: 600;
        font-size: 14px;
      }
    }

    &:focus {
      & + label {
        outline: 1px dotted #000;
        outline: -webkit-focus-ring-color auto 5px;
      }
    }
  }
`;

export const CsvFile = ({ onChange }: { onChange: (e: any) => void }) => {
  return (
    <FileWrapper>
      <input
        type="file"
        onChange={(e) => onChange(e)}
        name="file[]"
        id="file"
        className="inputfile"
        accept="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        data-multiple-caption="files selected"
        multiple={true}
      />
      <label htmlFor="file">
        <figure>
          <svg
            width="20"
            height="22"
            viewBox="0 0 20 22"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M1.5 12V11.1963C1.5 8.22892 1.5 6.74523 1.96894 5.56024C2.72281 3.65521 4.31714 2.15255 6.33836 1.44201C7.59563 1.00003 9.16981 1.00003 12.3182 1.00003C14.1173 1.00003 15.0168 1.00003 15.7352 1.25259C16.8902 1.65861 17.8012 2.51728 18.232 3.60587C18.5 4.283 18.5 5.13082 18.5 6.82646V11.0142V12"
              stroke="#141B34"
              stroke-width="1.5"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
            <path
              d="M1.5 11C1.5 9.15905 2.99238 7.66667 4.83333 7.66667C5.49912 7.66667 6.28404 7.78333 6.93137 7.60988C7.50652 7.45576 7.95576 7.00652 8.10988 6.43136C8.28333 5.78404 8.16667 4.99912 8.16667 4.33333C8.16667 2.49238 9.65905 1 11.5 1"
              stroke="#141B34"
              stroke-width="1.5"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
            <path
              d="M5.5 16.2196C5.44458 15.0292 4.62155 15 3.50505 15C1.78514 15 1.5 15.406 1.5 17V19C1.5 20.594 1.78514 21 3.50505 21C4.62154 21 5.44458 20.9708 5.5 19.7804M18.5 15L16.7229 19.6947C16.3935 20.5649 16.2288 21 15.968 21C15.7071 21 15.5424 20.5649 15.213 19.6947L13.4359 15M10.876 15H9.69506C9.22315 15 8.98719 15 8.80106 15.0761C8.16721 15.3354 8.17584 15.9448 8.17584 16.5C8.17584 17.0553 8.16721 17.6647 8.80106 17.9239C8.98719 18 9.22315 18 9.69506 18C10.167 18 10.4029 18 10.5891 18.0761C11.2229 18.3354 11.2143 18.9447 11.2143 19.5C11.2143 20.0553 11.2229 20.6647 10.5891 20.9239C10.4029 21 10.167 21 9.69506 21H8.40887"
              stroke="#141B34"
              stroke-width="1.5"
              stroke-linecap="round"
            />
          </svg>
        </figure>
        <p>Drag and Drop files here</p>
        <div
          style={{ display: 'flex', gap: '5px', justifyContent: 'center', alignItems: 'center' }}
        >
          <h3 style={{ color: Theme.PrimaryBlue }}>Browse File</h3>
          <span>from you computer</span>
        </div>
      </label>
    </FileWrapper>
  );
};
