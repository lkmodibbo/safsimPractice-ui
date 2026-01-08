import { Box, Button, Notify } from '@flexisaf/flexibull2';
import { Theme } from 'config/theme';
import { lighten } from 'polished';
import PropTypes from 'prop-types';
import { PureComponent } from 'react';
import ReactCrop from 'react-image-crop';
import 'react-image-crop/dist/ReactCrop.css';
import styled, { css } from 'styled-components';
import { converBase64ToImageFile } from 'utils/utils';
import { getCroppedImg } from './cropImage';

function readFile(file) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.addEventListener('load', () => resolve(reader.result), false);
    reader.readAsDataURL(file);
  });
}

const I = styled.i`
  font-size: 17px;
  cursor: pointer;
  margin-right: 30px;
`;

const FileWrapper = styled.div`
  padding: 15px;
  width: 100%;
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
    width: 0.1px;
    height: 0.1px;
    opacity: 0;
    overflow: hidden;
    position: absolute;
    z-index: -1;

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

      & figure {
        width: 100px;
        height: 100px;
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

const CropWrapper = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  height: 100vh;
  width: 100vw;
  z-index: 1000;
  background: rgba(0, 0, 0, 0.5);

  & .cropcontainer {
    margin: 0 auto;
    width: 40%;
    padding: 30px 30px;
    margin-top: 30px;
    position: relative;

    @media screen and (max-width: 650px) {
      width: 100%;
      margin-top: 50px;
    }
  }
  & .header {
    padding: 13px 20px 14px 20px;
    border-radius: 5px 5px 0 0;
    background: #fff;
    color: #666;
    border-bottom: 1px solid #e9e9e9;
  }

  & .title {
    margin: 0;
    font-size: 14px;
    line-height: 21px;
    font-weight: bold;
  }

  & .cropperBody {
    border: 1px dashed #43617a;
    padding: 1em;
    background: #fff;
  }
  & .cropwrapper {
    width: 100%;
    height: 250px;
    overflow: hidden;
    background-color: #f2f2f2;
    padding-right: 100px;
    padding-left: 100px;
    position: relative;
    top: 0;
    left: 0;
    right: 0;
  }
  & .footer {
    border-top: 1px solid #e9e9e9;
    padding: 10px 20px;
    border-radius: 0 0 5px 5px;
    background: #fff;
  }
  & .filename {
    border-radius: 5px;
    background-color: ${lighten(0.3, Theme.PrimaryGrey)};
    /* border: 1px dashed ${Theme.PrimaryGrey}; */
    padding: 10px;
    margin: 10px auto 30px;
    width: 75%;

    & span {
      display: block;
      font-size: 12px;
    }
    & p {
      font-size: 15px;
      font-weight: 600;
      line-height: 2px;
      color: #373737;
    }
  }
  & .buttons {
    text-align: right;
  }
  & .sliderDiv {
    width: 90%;
    margin: 0 auto;
    margin-bottom: 20px;
  }
  & .slider {
    background: linear-gradient(to right, #e6e6e6 0%, #e6e6e6 100%, #fff 50%, #fff 100%);
    border: solid 1px #e6e6e6;
    border-radius: 8px;
    height: 3px;
    width: 100%;
    outline: none;
    transition: background 450ms ease-in;
    -webkit-appearance: none;
  }
  & .slider::-webkit-slider-thumb {
    -webkit-appearance: none;
    background-color: ${Theme.PrimaryColor};
    width: 20px;
    height: 20px;
    border-radius: 50%;
    cursor: pointer;
    transition: 0.3s ease-in-out;
  }
`;

const Image = styled.img`
  width: 100px;
  height: 100px;
  border-radius: 100%;
  display: -webkit-box;
  display: -webkit-flex;
  display: -ms-flexbox;
  display: flex;
  -webkit-align-items: center;
  -webkit-box-align: center;
  -ms-flex-align: center;
  align-items: center;
  -webkit-box-pack: center;
  -webkit-justify-content: center;
  -ms-flex-pack: center;
  justify-content: center;
  position: relative;
  margin: 0 auto 20px;
`;

class NewImageCropper extends PureComponent {
  constructor(props) {
    super(props);
    this.state = {
      showSelected: null,
      selectedImage: null,
      imageSrc: null,
      crop: {
        unit: '%',
        width: 100,
        aspect: 2 / 2,
      },
      croppedAreaPixels: null,
      imageName: '',
      croppedImageUrl: null,
    };
  }
  componentDidMount() {
    if (this.props.displayImage) {
      this.setState({
        selectedImage: this.props.displayImage,
        showSelected: true,
      });
    } else {
      this.setState({
        showSelected: false,
        selectedImage: null,
      });
    }
  }

  onSelectFile = async (e) => {
    e.stopPropagation();

    const file = e.target.files[0];
    const isLt2M = file.size / 1024 / 1024 < 2.5;
    if (!isLt2M) {
      Notify('Image must be smaller than 2.5MB!', { status: 'error' });
      return;
    }

    const imageDataUrl = await readFile(file);
    this.setState({
      imageSrc: imageDataUrl,
      imageName: file.name,
    });
  };

  onImageLoaded = (image) => {
    this.imageRef = image;
  };

  onCropComplete = (crop) => {
    this.makeClientCrop(crop);
  };

  onCropChange = (crop, percentCrop) => {
    this.setState({ crop });
  };

  async makeClientCrop(crop) {
    if (this.imageRef && crop.width && crop.height) {
      const croppedImageUrl = await getCroppedImg(this.imageRef, crop, this.state.imageName);

      this.setState({
        croppedImageUrl,
      });
    }
  }

  submit = () => {
    this.setState({
      selectedImage: this.state.croppedImageUrl,
      showSelected: true,
      imageSrc: null,
    });
    this.props.onChange(
      converBase64ToImageFile(this.state.croppedImageUrl, this.state.imageName),
      this.state.croppedImageUrl,
    );
  };

  handleCancel = () => {
    this.setState({
      showSelected: null,
      selectedImage: null,
      imageSrc: null,
      crop: {
        unit: '%',
        width: 100,
        aspect: 2 / 2,
      },
      croppedAreaPixels: null,
      imageName: '',
      croppedImageUrl: null,
    });
  };
  render() {
    const { showSelected, selectedImage, imageSrc, imageName } = this.state;

    if (imageSrc) {
      return (
        <CropWrapper>
          <div className="cropcontainer">
            <div className="header">
              <div className="title">Edit Image</div>
            </div>
            <div className="body">
              <div className="cropwrapper">
                <ReactCrop
                  src={this.state.imageSrc}
                  crop={this.state.crop}
                  ruleOfThirds
                  onImageLoaded={this.onImageLoaded}
                  onComplete={this.onCropComplete}
                  onChange={this.onCropChange}
                />
              </div>
            </div>
            <div className="footer">
              <div className="filename">
                <small>File Name:</small>
                <p style={{ fontSize: '12px' }}>{imageName}</p>
              </div>
              <div className="buttons">
                <Button
                  spaceRight
                  pale
                  onClick={this.handleCancel}
                  color="rgba(0, 0, 0, 0)"
                  fontColor={Theme.PrimaryGrey}
                >
                  Cancel
                </Button>
                <Button disabled={!this.state.croppedImageUrl} onClick={this.submit}>
                  Submit
                </Button>
              </div>
            </div>
          </div>
        </CropWrapper>
      );
    }
    return (
      <>
        <FileWrapper {...this.props}>
          {this.props.cancel && this.props.close ? (
            <Box align="right">
              <Button
                color={Theme.PrimaryRed}
                padding="10px 20px"
                fontColor={'#FFF'}
                round
                elevate="low"
                onClick={() => this.props.close()}
              >
                {' '}
                X{' '}
              </Button>
            </Box>
          ) : null}
          <input
            type="file"
            onChange={this.onSelectFile}
            accept="image/png,image/jpeg"
            name={this.props.name ? this.props.name : 'file[]'}
            id={this.props.name ? this.props.name : 'file'}
            className="inputfile"
          />
          <label for={this.props.name ? this.props.name : 'file'}>
            {selectedImage && showSelected ? (
              <Image src={selectedImage} alt="" />
            ) : (
              <figure>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="34.91"
                  height="33.445"
                  viewBox="0 0 34.91 33.445"
                >
                  <path
                    d="M93.43,69.164a2.351,2.351,0,0,0-2.348-2.348H60.867a2.351,2.351,0,0,0-2.348,2.348V71.5a.661.661,0,0,0,1.323,0V69.164a1.027,1.027,0,0,1,1.026-1.026H91.081a1.027,1.027,0,0,1,1.026,1.026V85.618l-2.771-1.744a.661.661,0,0,0-.7,1.119l3.475,2.188V97.914a1.027,1.027,0,0,1-1.026,1.026H85.986V93.8A4.7,4.7,0,0,0,84.171,90.1l-6.892-5.319,4.443-2.538a2.555,2.555,0,0,1,2.634.056l1.659,1.044a.661.661,0,1,0,.7-1.119l-1.659-1.044a3.875,3.875,0,0,0-3.995-.086l-4.921,2.811L70.24,79.35a3.881,3.881,0,0,0-4.249-.326l-6.149,3.394V74.633a.661.661,0,0,0-1.323,0V97.914a2.351,2.351,0,0,0,2.348,2.348H91.081a2.351,2.351,0,0,0,2.348-2.348ZM84.664,98.94h-23.8a1.027,1.027,0,0,1-1.026-1.026V83.93l6.788-3.747a2.559,2.559,0,0,1,2.8.215L83.363,91.149a3.366,3.366,0,0,1,1.3,2.647Z"
                    transform="translate(-58.52 -66.816)"
                  />
                </svg>
              </figure>
            )}

            {this.props.dragText ? <p>Drag and Drop files here</p> : null}
            {this.props.label ? <span>{this.props.label}</span> : null}
            <Box>
              <Button block style={{ margin: '5px 0' }}>
                Browse file
              </Button>
            </Box>
            {this.props.size ? <small>{this.props.size}</small> : null}
          </label>
        </FileWrapper>
      </>
    );
  }
}

NewImageCropper.defaultProps = {
  noBorder: false,
  dragText: false,
};

NewImageCropper.propTypes = {
  noBorder: PropTypes.bool,
  label: PropTypes.string,
  size: PropTypes.string,
  dragText: PropTypes.bool,
};

export default NewImageCropper;
