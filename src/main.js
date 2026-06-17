import QRCodeStyling from 'qr-code-styling';
import { jsPDF } from 'jspdf';
import './style.css';

// SVG Logos for Presets (Base64/Data URL encoded with Escaped Characters)
// Hex codes are URL-encoded: #0B3A6E -> %230B3A6E, #C9A227 -> %23C9A227
const LOGO_PRESETS = {
  globe: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100"><circle cx="50" cy="50" r="46" fill="%230B3A6E" stroke="%23C9A227" stroke-width="4"/><ellipse cx="50" cy="50" rx="20" ry="46" fill="none" stroke="%23C9A227" stroke-width="4"/><line x1="4" y1="50" x2="96" y2="50" stroke="%23C9A227" stroke-width="4"/></svg>`,
  star: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100"><circle cx="50" cy="50" r="46" fill="%230B3A6E" stroke="%23C9A227" stroke-width="4"/><polygon points="50,20 60,40 82,40 64,55 70,78 50,65 30,78 36,55 18,40 40,40" fill="%23C9A227"/></svg>`,
  bag: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100"><circle cx="50" cy="50" r="46" fill="%230B3A6E" stroke="%23C9A227" stroke-width="4"/><rect x="30" y="40" width="40" height="35" rx="5" fill="none" stroke="%23C9A227" stroke-width="4"/><path d="M40 40 V30 A10 10 0 0 1 60 30 V40" fill="none" stroke="%23C9A227" stroke-width="4"/></svg>`
};

// Global App State
let appState = {
  url: '',
  dotsType: 'rounded',
  cornersSquareType: 'extra-rounded',
  cornersDotType: 'dot',
  colorMode: 'solid', // 'solid' or 'gradient'
  dotsColor: '#0B3A6E',
  bgColor: '#ffffff',
  transparentBg: false,
  gradientColor1: '#0B3A6E',
  gradientColor2: '#C9A227',
  gradientType: 'linear',
  gradientRotation: 45,
  customCorners: true,
  cornersSquareColor: '#C9A227',
  cornersDotColor: '#0B3A6E',
  logoSource: 'preset', // 'preset', 'custom', 'none'
  presetLogo: 'globe',
  customLogoData: null,
  customLogoName: '',
  logoSize: 30,
  logoMargin: 10,
  qrSize: 500,
  errorCorrection: 'H'
};

// Theme Presets Configuration
const PRESETS = {
  classic: {
    dotsType: 'rounded',
    cornersSquareType: 'extra-rounded',
    cornersDotType: 'dot',
    colorMode: 'solid',
    dotsColor: '#0B3A6E',
    bgColor: '#ffffff',
    transparentBg: false,
    customCorners: true,
    cornersSquareColor: '#C9A227',
    cornersDotColor: '#0B3A6E',
    logoSource: 'preset',
    presetLogo: 'globe',
    logoSize: 30,
    logoMargin: 10,
    errorCorrection: 'H'
  },
  gold: {
    dotsType: 'classy',
    cornersSquareType: 'dot',
    cornersDotType: 'dot',
    colorMode: 'gradient',
    bgColor: '#0F1C36',
    transparentBg: false,
    gradientColor1: '#0B3A6E',
    gradientColor2: '#C9A227',
    gradientType: 'linear',
    gradientRotation: 45,
    customCorners: true,
    cornersSquareColor: '#C9A227',
    cornersDotColor: '#C9A227',
    logoSource: 'preset',
    presetLogo: 'star',
    logoSize: 30,
    logoMargin: 10,
    errorCorrection: 'H'
  },
  minimal: {
    dotsType: 'square',
    cornersSquareType: 'square',
    cornersDotType: 'square',
    colorMode: 'solid',
    dotsColor: '#000000',
    bgColor: '#ffffff',
    transparentBg: false,
    customCorners: false,
    logoSource: 'none',
    logoSize: 30,
    logoMargin: 10,
    errorCorrection: 'M'
  },
  modern: {
    dotsType: 'extra-rounded',
    cornersSquareType: 'extra-rounded',
    cornersDotType: 'dot',
    colorMode: 'gradient',
    bgColor: '#ffffff',
    transparentBg: false,
    gradientColor1: '#1F5FA8',
    gradientColor2: '#9B51E0',
    gradientType: 'linear',
    gradientRotation: 135,
    customCorners: true,
    cornersSquareColor: '#1F5FA8',
    cornersDotColor: '#9B51E0',
    logoSource: 'preset',
    presetLogo: 'bag',
    logoSize: 32,
    logoMargin: 12,
    errorCorrection: 'H'
  }
};

// Initialize QRCodeStyling Instance
let qrCode = null;

// DOM Elements cache
const DOM = {
  urlInput: document.getElementById('url-input'),
  dotsType: document.getElementById('dots-type'),
  cornersSquareType: document.getElementById('corners-square-type'),
  cornersDotType: document.getElementById('corners-dot-type'),
  
  colorModeBtns: document.querySelectorAll('.color-mode-selector .mode-btn'),
  solidContainer: document.getElementById('solid-colors-container'),
  gradientContainer: document.getElementById('gradient-colors-container'),
  bgColorWrapper: document.getElementById('bg-color-wrapper'),
  
  dotsColor: document.getElementById('dots-color'),
  bgColor: document.getElementById('bg-color'),
  transparentBg: document.getElementById('transparent-bg'),
  gradientColor1: document.getElementById('gradient-color-1'),
  gradientColor2: document.getElementById('gradient-color-2'),
  gradientType: document.getElementById('gradient-type'),
  gradientRotation: document.getElementById('gradient-rotation'),
  rotationVal: document.getElementById('rotation-val'),
  
  customCorners: document.getElementById('custom-corners'),
  cornersColorsContainer: document.getElementById('corners-colors-container'),
  cornersSquareColor: document.getElementById('corners-square-color'),
  cornersDotColor: document.getElementById('corners-dot-color'),
  
  logoSourceBtns: document.querySelectorAll('.logo-source-selector .logo-source-btn'),
  presetLogoContainer: document.getElementById('preset-logo-container'),
  presetLogoSelect: document.getElementById('preset-logo-select'),
  customLogoContainer: document.getElementById('custom-logo-container'),
  logoFile: document.getElementById('logo-file'),
  logoPreviewWrapper: document.getElementById('logo-preview-wrapper'),
  logoFilename: document.getElementById('logo-filename'),
  removeLogoBtn: document.getElementById('remove-logo-btn'),
  
  logoSlidersContainer: document.getElementById('logo-sliders-container'),
  logoSize: document.getElementById('logo-size'),
  logoSizeVal: document.getElementById('logo-size-val'),
  logoMargin: document.getElementById('logo-margin'),
  logoMarginVal: document.getElementById('logo-margin-val'),
  
  presetBtns: document.querySelectorAll('.preset-btn'),
  qrSize: document.getElementById('qr-size'),
  errorCorrection: document.getElementById('error-correction'),
  qrCanvas: document.getElementById('qr-canvas'),
  
  downloadSvgBtn: document.getElementById('download-svg-btn'),
  downloadPngBtn: document.getElementById('download-png-btn'),
  downloadPdfBtn: document.getElementById('download-pdf-btn'),
  printBtn: document.getElementById('print-btn')
};

// Generate options object for qr-code-styling
function buildQrOptions(isForDownload = false) {
  // Determine final resolution
  const finalSize = isForDownload ? parseInt(appState.qrSize) : 280;

  // Format final URL (prepend https:// if missing)
  let finalUrl = appState.url.trim();
  if (finalUrl && !finalUrl.startsWith('http://') && !finalUrl.startsWith('https://')) {
    finalUrl = 'https://' + finalUrl;
  }

  // Setup dots options
  const dotsOptions = {
    type: appState.dotsType
  };

  if (appState.colorMode === 'solid') {
    dotsOptions.color = appState.dotsColor;
  } else {
    dotsOptions.gradient = {
      type: appState.gradientType,
      rotation: (appState.gradientRotation * Math.PI) / 180,
      colorStops: [
        { offset: 0, color: appState.gradientColor1 },
        { offset: 1, color: appState.gradientColor2 }
      ]
    };
  }

  // Setup corner options
  const cornersSquareOptions = {};
  const cornersDotOptions = {};

  if (appState.customCorners) {
    cornersSquareOptions.type = appState.cornersSquareType;
    cornersSquareOptions.color = appState.cornersSquareColor;
    
    cornersDotOptions.type = appState.cornersDotType;
    cornersDotOptions.color = appState.cornersDotColor;
  } else {
    // If not customized, inherit dot styles and colors
    cornersSquareOptions.type = appState.cornersSquareType;
    cornersDotOptions.type = appState.cornersDotType;
    
    if (appState.colorMode === 'solid') {
      cornersSquareOptions.color = appState.dotsColor;
      cornersDotOptions.color = appState.dotsColor;
    } else {
      // For gradient, use start color for corners
      cornersSquareOptions.color = appState.gradientColor1;
      cornersDotOptions.color = appState.gradientColor1;
    }
  }

  // Background Options
  const backgroundOptions = {
    color: appState.transparentBg ? 'transparent' : appState.bgColor
  };

  // Logo setup
  let logoImg = null;
  if (appState.logoSource === 'preset') {
    logoImg = LOGO_PRESETS[appState.presetLogo];
  } else if (appState.logoSource === 'custom') {
    logoImg = appState.customLogoData;
  }

  const options = {
    width: finalSize,
    height: finalSize,
    data: finalUrl || 'https://ejemplo.com',
    margin: 10,
    qrOptions: {
      typeNumber: 0, // Auto
      mode: 'Byte',
      errorCorrectionLevel: appState.errorCorrection
    },
    dotsOptions,
    cornersSquareOptions,
    cornersDotOptions,
    backgroundOptions,
    imageOptions: {
      crossOrigin: 'anonymous',
      hideBackgroundDots: true,
      imageSize: appState.logoSize / 100,
      margin: parseInt(appState.logoMargin)
    },
    image: logoImg || ''
  };

  return options;
}

// Render or Update QR Code
function renderQrCode() {
  const options = buildQrOptions(false);
  
  if (!qrCode) {
    qrCode = new QRCodeStyling(options);
    DOM.qrCanvas.innerHTML = '';
    qrCode.append(DOM.qrCanvas);
  } else {
    qrCode.update(options);
  }
}

// Sync DOM controls to current State
function syncDOMFromState() {
  // Inputs
  DOM.urlInput.value = appState.url;
  DOM.dotsType.value = appState.dotsType;
  DOM.cornersSquareType.value = appState.cornersSquareType;
  DOM.cornersDotType.value = appState.cornersDotType;
  
  // Colors
  DOM.dotsColor.value = appState.dotsColor;
  DOM.dotsColor.nextElementSibling.innerText = appState.dotsColor;
  
  DOM.bgColor.value = appState.bgColor;
  DOM.bgColor.nextElementSibling.innerText = appState.bgColor;
  
  DOM.transparentBg.checked = appState.transparentBg;
  if (appState.transparentBg) {
    DOM.bgColorWrapper.classList.add('hidden');
  } else {
    DOM.bgColorWrapper.classList.remove('hidden');
  }

  DOM.gradientColor1.value = appState.gradientColor1;
  DOM.gradientColor1.nextElementSibling.innerText = appState.gradientColor1;
  DOM.gradientColor2.value = appState.gradientColor2;
  DOM.gradientColor2.nextElementSibling.innerText = appState.gradientColor2;
  
  DOM.gradientType.value = appState.gradientType;
  DOM.gradientRotation.value = appState.gradientRotation;
  DOM.rotationVal.innerText = appState.gradientRotation;

  // Toggle solid/gradient panels
  DOM.colorModeBtns.forEach(btn => {
    btn.classList.toggle('active', btn.dataset.mode === appState.colorMode);
  });
  if (appState.colorMode === 'solid') {
    DOM.solidContainer.classList.remove('hidden');
    DOM.gradientContainer.classList.add('hidden');
  } else {
    DOM.solidContainer.classList.add('hidden');
    DOM.gradientContainer.classList.remove('hidden');
  }

  // Corners
  DOM.customCorners.checked = appState.customCorners;
  if (appState.customCorners) {
    DOM.cornersColorsContainer.classList.remove('hidden');
  } else {
    DOM.cornersColorsContainer.classList.add('hidden');
  }
  DOM.cornersSquareColor.value = appState.cornersSquareColor;
  DOM.cornersSquareColor.nextElementSibling.innerText = appState.cornersSquareColor;
  DOM.cornersDotColor.value = appState.cornersDotColor;
  DOM.cornersDotColor.nextElementSibling.innerText = appState.cornersDotColor;

  // Logos
  DOM.logoSourceBtns.forEach(btn => {
    btn.classList.toggle('active', btn.dataset.source === appState.logoSource);
  });

  DOM.presetLogoContainer.classList.toggle('hidden', appState.logoSource !== 'preset');
  DOM.customLogoContainer.classList.toggle('hidden', appState.logoSource !== 'custom');
  DOM.logoSlidersContainer.classList.toggle('hidden', appState.logoSource === 'none');
  
  DOM.presetLogoSelect.value = appState.presetLogo;
  
  if (appState.customLogoData) {
    DOM.logoPreviewWrapper.classList.remove('hidden');
    DOM.logoFilename.innerText = appState.customLogoName;
  } else {
    DOM.logoPreviewWrapper.classList.add('hidden');
  }

  DOM.logoSize.value = appState.logoSize;
  DOM.logoSizeVal.innerText = appState.logoSize;
  DOM.logoMargin.value = appState.logoMargin;
  DOM.logoMarginVal.innerText = appState.logoMargin;

  // Global settings
  DOM.errorCorrection.value = appState.errorCorrection;
}

// Bind Event Listeners
function initEventListeners() {
  // Input fields changes
  DOM.urlInput.addEventListener('input', (e) => {
    appState.url = e.target.value;
    renderQrCode();
  });

  DOM.dotsType.addEventListener('change', (e) => {
    appState.dotsType = e.target.value;
    renderQrCode();
  });

  DOM.cornersSquareType.addEventListener('change', (e) => {
    appState.cornersSquareType = e.target.value;
    renderQrCode();
  });

  DOM.cornersDotType.addEventListener('change', (e) => {
    appState.cornersDotType = e.target.value;
    renderQrCode();
  });

  // Color Pickers
  const bindColorPicker = (elem, stateKey) => {
    elem.addEventListener('input', (e) => {
      appState[stateKey] = e.target.value;
      elem.nextElementSibling.innerText = e.target.value;
      renderQrCode();
    });
  };

  bindColorPicker(DOM.dotsColor, 'dotsColor');
  bindColorPicker(DOM.bgColor, 'bgColor');
  bindColorPicker(DOM.gradientColor1, 'gradientColor1');
  bindColorPicker(DOM.gradientColor2, 'gradientColor2');
  bindColorPicker(DOM.cornersSquareColor, 'cornersSquareColor');
  bindColorPicker(DOM.cornersDotColor, 'cornersDotColor');

  // Solid vs Gradient toggle
  DOM.colorModeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      appState.colorMode = btn.dataset.mode;
      syncDOMFromState();
      renderQrCode();
    });
  });

  // Background Transparency
  DOM.transparentBg.addEventListener('change', (e) => {
    appState.transparentBg = e.target.checked;
    syncDOMFromState();
    renderQrCode();
  });

  // Gradient parameters
  DOM.gradientType.addEventListener('change', (e) => {
    appState.gradientType = e.target.value;
    renderQrCode();
  });

  DOM.gradientRotation.addEventListener('input', (e) => {
    appState.gradientRotation = parseInt(e.target.value);
    DOM.rotationVal.innerText = e.target.value;
    renderQrCode();
  });

  // Corner personalization checkbox
  DOM.customCorners.addEventListener('change', (e) => {
    appState.customCorners = e.target.checked;
    syncDOMFromState();
    renderQrCode();
  });

  // Logo source selection
  DOM.logoSourceBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      appState.logoSource = btn.dataset.source;
      syncDOMFromState();
      renderQrCode();
    });
  });

  DOM.presetLogoSelect.addEventListener('change', (e) => {
    appState.presetLogo = e.target.value;
    renderQrCode();
  });

  // File Upload Logic
  DOM.logoFile.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      appState.customLogoData = event.target.result;
      appState.customLogoName = file.name;
      syncDOMFromState();
      renderQrCode();
    };
    reader.readAsDataURL(file);
  });

  DOM.removeLogoBtn.addEventListener('click', () => {
    appState.customLogoData = null;
    appState.customLogoName = '';
    DOM.logoFile.value = '';
    syncDOMFromState();
    renderQrCode();
  });

  // Logo Sliders
  DOM.logoSize.addEventListener('input', (e) => {
    appState.logoSize = parseInt(e.target.value);
    DOM.logoSizeVal.innerText = e.target.value;
    renderQrCode();
  });

  DOM.logoMargin.addEventListener('input', (e) => {
    appState.logoMargin = parseInt(e.target.value);
    DOM.logoMarginVal.innerText = e.target.value;
    renderQrCode();
  });

  // Resolution and error correction settings
  DOM.qrSize.addEventListener('change', (e) => {
    appState.qrSize = parseInt(e.target.value);
  });

  DOM.errorCorrection.addEventListener('change', (e) => {
    appState.errorCorrection = e.target.value;
    renderQrCode();
  });

  // Theme presets activation
  DOM.presetBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const presetKey = btn.dataset.preset;
      const presetConfig = PRESETS[presetKey];
      
      if (presetConfig) {
        // Merge preset values into active state
        appState = { ...appState, ...presetConfig };
        
        DOM.presetBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        
        syncDOMFromState();
        renderQrCode();
      }
    });
  });

  // Export Buttons Trigger
  DOM.downloadSvgBtn.addEventListener('click', () => {
    downloadQR('svg');
  });

  DOM.downloadPngBtn.addEventListener('click', () => {
    downloadQR('png');
  });

  DOM.downloadPdfBtn.addEventListener('click', () => {
    downloadPdf();
  });

  DOM.printBtn.addEventListener('click', () => {
    window.print();
  });
}

// Download Handler using High-Res instance
function downloadQR(format) {
  // Set export button visual loading
  const originalHtml = format === 'svg' ? DOM.downloadSvgBtn.innerHTML : DOM.downloadPngBtn.innerHTML;
  const activeBtn = format === 'svg' ? DOM.downloadSvgBtn : DOM.downloadPngBtn;
  
  activeBtn.innerHTML = 'Generando archivo...';
  activeBtn.disabled = true;

  setTimeout(() => {
    // Generate high resolution options
    const downloadOptions = buildQrOptions(true);
    const exportQr = new QRCodeStyling(downloadOptions);
    
    // Clean filename
    let domainName = appState.url.trim() || 'codigo_qr';
    domainName = domainName.replace(/^(https?:\/\/)?(www\.)?/, '').split('/')[0].split('.')[0];
    const filename = `qr_${domainName}_${appState.qrSize}x${appState.qrSize}`;

    exportQr.download({
      name: filename,
      extension: format
    }).then(() => {
      activeBtn.innerHTML = originalHtml;
      activeBtn.disabled = false;
    }).catch((err) => {
      console.error(err);
      activeBtn.innerHTML = originalHtml;
      activeBtn.disabled = false;
      alert('Error al exportar. Por favor intente de nuevo.');
    });
  }, 100);
}

// Download Handler for PDF
function downloadPdf() {
  const originalHtml = DOM.downloadPdfBtn.innerHTML;
  DOM.downloadPdfBtn.innerHTML = 'Generando PDF...';
  DOM.downloadPdfBtn.disabled = true;

  setTimeout(async () => {
    try {
      const downloadOptions = buildQrOptions(true);
      const exportQr = new QRCodeStyling(downloadOptions);
      
      const rawData = await exportQr.getRawData('png');
      const reader = new FileReader();
      reader.readAsDataURL(rawData);
      
      reader.onloadend = () => {
        const base64data = reader.result;
        
        const doc = new jsPDF({
          orientation: 'portrait',
          unit: 'mm',
          format: 'a4'
        });
        
        const pdfWidth = doc.internal.pageSize.getWidth();
        const qrSizeMm = 100;
        const xPos = (pdfWidth - qrSizeMm) / 2;
        const yPos = 40;
        
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(22);
        doc.setTextColor(11, 58, 110);
        doc.text('Tu Código QR', pdfWidth / 2, 20, { align: 'center' });
        
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(12);
        doc.setTextColor(100, 100, 100);
        doc.text('Escanea este código para acceder al enlace:', pdfWidth / 2, 30, { align: 'center' });
        
        doc.addImage(base64data, 'PNG', xPos, yPos, qrSizeMm, qrSizeMm);
        
        let targetUrl = appState.url.trim() || 'ejemplo.com';
        if (!targetUrl.startsWith('http')) targetUrl = 'https://' + targetUrl;
        doc.setFontSize(10);
        doc.setTextColor(0, 0, 0);
        doc.text(targetUrl, pdfWidth / 2, yPos + qrSizeMm + 10, { align: 'center' });

        let domainName = appState.url.trim() || 'codigo_qr';
        domainName = domainName.replace('https://', '').replace('http://', '').replace('www.', '').split('/')[0].split('.')[0];
        doc.save(`qr_${domainName}.pdf`);
        
        DOM.downloadPdfBtn.innerHTML = originalHtml;
        DOM.downloadPdfBtn.disabled = false;
      };
    } catch (err) {
      console.error(err);
      DOM.downloadPdfBtn.innerHTML = originalHtml;
      DOM.downloadPdfBtn.disabled = false;
      alert('Error al generar el PDF.');
    }
  }, 100);
}

// Initialize Application
function initApp() {
  syncDOMFromState();
  initEventListeners();
  renderQrCode();
}

// Run on Load
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp);
} else {
  initApp();
}
